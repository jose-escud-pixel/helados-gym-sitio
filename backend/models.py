import json
from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, DateTime, Integer, String, Text

from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=True)
    is_admin = Column(Boolean, default=False, nullable=False)
    # JSON: {"usuarios": {"view": true, "edit": false, "delete": false}, ...}
    permissions_json = Column(Text, nullable=True)
    # session_id se rota en cada login para permitir una sola sesión activa por usuario
    session_id = Column(String(64), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    def permissions_dict(self):
        if not self.permissions_json:
            return {}
        try:
            return json.loads(self.permissions_json)
        except json.JSONDecodeError:
            return {}

    def set_permissions(self, data: dict):
        self.permissions_json = json.dumps(data) if data else None
