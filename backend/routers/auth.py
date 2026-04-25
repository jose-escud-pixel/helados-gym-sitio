from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from deps import get_current_user, get_db, is_super_admin
from permissions import normalize_permissions
from models import User
from schemas import LoginBody, MeOut, TokenResponse
import security

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=TokenResponse)
def login(body: LoginBody, db: Session = Depends(get_db)):
    email = (body.email or "").strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if not user or not security.verify_password(body.password, user.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail="Credenciales inválidas")
    user.session_id = uuid4().hex
    db.commit()
    token = security.create_access_token(subject_email=user.email, user_id=user.id, session_id=user.session_id)
    return TokenResponse(access_token=token)


@router.get("/me", response_model=MeOut)
def me(user: User = Depends(get_current_user)):
    return MeOut(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        is_admin=user.is_admin,
        is_super_admin=is_super_admin(user),
        permissions=normalize_permissions(user.permissions_dict()),
    )
