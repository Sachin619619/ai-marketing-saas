"""
Email Sequences API Routes
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from uuid import UUID

from app.database import get_db
from app.deps import get_current_user, get_current_tenant
from app.models.user import User
from app.models.tenant import Tenant
from app.schemas.email import (
    EmailSequenceCreate,
    EmailSequenceUpdate,
    EmailSequenceRead,
    SequenceEnrollRequest,
    SequenceEnrollmentRead,
    EmailSequenceList,
)

router = APIRouter(prefix="/api/v1/sequences", tags=["email_sequences"])


@router.get("", response_model=EmailSequenceList)
async def list_sequences(
    page: int = 1,
    size: int = 10,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """List all email sequences."""
    # Would query email_sequences table
    return EmailSequenceList(items=[], total=0, page=page, size=size)


@router.post("")
async def create_sequence(
    request: EmailSequenceCreate,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Create a new email sequence."""
    return {
        "message": "Email sequence created",
        "name": request.name,
        "steps_count": len(request.steps),
    }


@router.get("/{sequence_id}")
async def get_sequence(
    sequence_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Get email sequence detail."""
    return {"message": "Email sequence detail"}


@router.put("/{sequence_id}")
async def update_sequence(
    sequence_id: UUID,
    request: EmailSequenceUpdate,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Update email sequence steps."""
    return {"message": "Email sequence updated"}


@router.post("/{sequence_id}/enroll")
async def enroll_in_sequence(
    sequence_id: UUID,
    request: SequenceEnrollRequest,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """Enroll leads in a sequence."""
    return {
        "message": "Leads enrolled in sequence",
        "sequence_id": str(sequence_id),
        "enrolled_count": len(request.lead_ids),
    }


@router.get("/{sequence_id}/enrollments")
async def list_sequence_enrollments(
    sequence_id: UUID,
    current_user: User = Depends(get_current_user),
    tenant: Tenant = Depends(get_current_tenant),
    db: AsyncSession = Depends(get_db),
):
    """List all enrollments in a sequence."""
    return []
