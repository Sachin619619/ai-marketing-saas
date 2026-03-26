import json
from typing import Any, Dict


def safe_json_loads(data: str | None, default: Any = None) -> Any:
    """Safely load JSON data, returning default on failure."""
    if data is None:
        return default
    try:
        return json.loads(data)
    except (json.JSONDecodeError, TypeError):
        return default


def safe_json_dumps(data: Any, default: str = "{}") -> str:
    """Safely dump data to JSON string."""
    try:
        return json.dumps(data)
    except (TypeError, ValueError):
        return default


def mask_sensitive_data(data: Dict[str, Any], fields: list[str]) -> Dict[str, Any]:
    """Mask sensitive fields in a dictionary."""
    masked = data.copy()
    for field in fields:
        if field in masked:
            masked[field] = "***REDACTED***"
    return masked
