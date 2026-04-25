from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Optional

import mongo_client


def write_audit(
    *,
    actor_email: str,
    actor_id: Optional[int],
    module: str,
    action: str,
    target: Optional[str] = None,
    details: Optional[dict[str, Any]] = None,
) -> None:
    """Best-effort audit log. Never interrupts business flow."""
    if not mongo_client.mongo_ready():
        return
    try:
        db = mongo_client.get_mongo()
        doc = {
            "ts_utc": datetime.now(timezone.utc).isoformat(),
            "actor_email": actor_email,
            "actor_id": actor_id,
            "module": module,
            "action": action,
            "target": target,
            "details": details or {},
        }
        db.audit_logs.insert_one(doc)
    except Exception:
        # Silent by design: if audit fails we do not block the operation.
        return
