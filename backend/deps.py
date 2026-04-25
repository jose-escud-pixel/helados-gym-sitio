import os
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError
from sqlalchemy.orm import Session

from database import SessionLocal
from models import User
import security

bearer = HTTPBearer(auto_error=False)
SUPER_ADMIN_EMAIL = os.environ.get("SUPER_ADMIN_EMAIL", "jose@aranduinformatica.net").strip().lower()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_current_user(
    cred: Optional[HTTPAuthorizationCredentials] = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    if cred is None or (cred.scheme or "").lower() != "bearer":
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="No autorizado")
    token = cred.credentials
    try:
        payload = security.decode_token(token)
    except JWTError:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="Token inválido o expirado")
    uid = payload.get("uid")
    sid = payload.get("sid")
    if uid is None or not sid:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="Token inválido")
    user = db.query(User).filter(User.id == int(uid)).first()
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="Usuario no encontrado")
    if not user.session_id or user.session_id != sid:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="Sesión cerrada o iniciada en otro dispositivo")
    return user


def is_super_admin(user: User) -> bool:
    return (user.email or "").strip().lower() == SUPER_ADMIN_EMAIL


def permissions_dict(user: User) -> dict:
    return user.permissions_dict()


def has_perm(user: User, module: str, action: str) -> bool:
    if user.is_admin or is_super_admin(user):
        return True
    mod = user.permissions_dict().get(module) or {}
    return bool(mod.get(action))
