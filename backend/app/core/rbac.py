"""
Role-Based Access Control (RBAC)
"""
from functools import wraps
from typing import Callable, List, Optional

from fastapi import Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models.user import User


# Permission matrix
PERMISSIONS = {
    "super_admin": [
        "*",  # All permissions
    ],
    "tenant_admin": [
        "tenant:read", "tenant:write",
        "strategy:read", "strategy:write",
        "content:read", "content:write",
        "campaign:read", "campaign:write", "campaign:optimize",
        "leads:read", "leads:write", "leads:delete",
        "analytics:read",
        "billing:read",
        "billing:write",
    ],
    "tenant_member": [
        "tenant:read",
        "strategy:read", "strategy:write",
        "content:read", "content:write",
        "campaign:read", "campaign:write",
        "leads:read", "leads:write",
        "analytics:read",
        "billing:read",
    ],
    "viewer": [
        "tenant:read",
        "strategy:read",
        "content:read",
        "campaign:read",
        "leads:read",
        "analytics:read",
    ],
}


def get_user_permissions(user: User) -> List[str]:
    """Get list of permissions for a user based on their role."""
    if user.is_super_admin:
        return PERMISSIONS["super_admin"]

    # For tenant users, would query roles table
    # For now, default to tenant_admin
    role = getattr(user, "role", "tenant_admin")
    return PERMISSIONS.get(role, PERMISSIONS["viewer"])


def has_permission(user: User, permission: str) -> bool:
    """Check if user has a specific permission."""
    permissions = get_user_permissions(user)

    # Wildcard match for super_admin
    if "*" in permissions:
        return True

    # Exact match
    if permission in permissions:
        return True

    # Prefix match (e.g., "campaign:write" matches "campaign:*")
    resource = permission.split(":")[0] if ":" in permission else permission
    wildcard = f"{resource}:*"
    if wildcard in permissions:
        return True

    return False


def require_permission(permission: str) -> Callable:
    """
    Decorator factory for RBAC permission checks.
    Use as: @require_permission("campaigns:write")

    For use in FastAPI route dependencies.
    """
    async def permission_checker(
        current_user: User = Depends(get_current_user),
    ) -> User:
        if not has_permission(current_user, permission):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Permission denied: {permission}",
            )
        return current_user

    return permission_checker


def require_any_permission(*permissions: str) -> Callable:
    """Require any of the specified permissions."""
    async def permission_checker(
        current_user: User = Depends(get_current_user),
    ) -> User:
        for permission in permissions:
            if has_permission(current_user, permission):
                return current_user

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Permission denied: requires one of {permissions}",
        )
    return permission_checker


def require_all_permissions(*permissions: str) -> Callable:
    """Require all of the specified permissions."""
    async def permission_checker(
        current_user: User = Depends(get_current_user),
    ) -> User:
        for permission in permissions:
            if not has_permission(current_user, permission):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Permission denied: {permission}",
                )
        return current_user

    return permission_checker


def require_super_admin() -> Callable:
    """Require super admin access."""
    async def admin_checker(
        current_user: User = Depends(get_current_user),
    ) -> User:
        if not current_user.is_super_admin:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Super admin access required",
            )
        return current_user

    return admin_checker


def require_tenant_admin() -> Callable:
    """Require tenant admin access."""
    async def admin_checker(
        current_user: User = Depends(get_current_user),
    ) -> User:
        if current_user.is_super_admin:
            return current_user

        role = getattr(current_user, "role", None)
        if role != "tenant_admin":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Tenant admin access required",
            )
        return current_user

    return admin_checker


class PermissionChecker:
    """
    Dependency class for FastAPI to check permissions.
    Usage: Depends(PermissionChecker("campaigns:write"))
    """

    def __init__(self, permission: str):
        self.permission = permission

    async def __call__(self, current_user: User = Depends(get_current_user)) -> User:
        if not has_permission(current_user, self.permission):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Permission denied: {self.permission}",
            )
        return current_user
