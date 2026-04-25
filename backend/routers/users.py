from __future__ import annotations

import json
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from audit_log import write_audit
from deps import SUPER_ADMIN_EMAIL, get_current_user, get_db, has_perm, is_super_admin
from models import User
from schemas import UserCreate, UserOut, UserUpdate
from permissions import ACTIONS, MODULES, normalize_permissions
import security

router = APIRouter(prefix="/api/users", tags=["users"])


def user_to_out(u: User) -> UserOut:
    return UserOut(
        id=u.id,
        email=u.email,
        full_name=u.full_name,
        is_admin=u.is_admin,
        is_super_admin=is_super_admin(u),
        permissions=normalize_permissions(u.permissions_dict()),
    )


def _ensure_can_assign_admin(actor: User):
    if not is_super_admin(actor):
        raise HTTPException(
            status.HTTP_403_FORBIDDEN,
            detail="Solo el super admin puede asignar o quitar rol administrador",
        )


@router.get("/", response_model=List[UserOut])
def list_users(db: Session = Depends(get_db), actor: User = Depends(get_current_user)):
    if not has_perm(actor, "usuarios", "view"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Sin permiso para listar usuarios")
    users = db.query(User).order_by(User.id.asc()).all()
    return [user_to_out(u) for u in users]


@router.post("/", response_model=UserOut)
def create_user(
    body: UserCreate,
    db: Session = Depends(get_db),
    actor: User = Depends(get_current_user),
):
    if not has_perm(actor, "usuarios", "create"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Sin permiso para crear usuarios")

    email = (body.email or "").strip().lower()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="El email ya está registrado")

    # Super admin siempre queda admin y con permisos inmutables por regla de negocio.
    creating_super = email == SUPER_ADMIN_EMAIL
    if creating_super and not is_super_admin(actor):
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Solo el super admin puede crear esa cuenta")

    if body.is_admin and not is_super_admin(actor):
        _ensure_can_assign_admin(actor)

    perms = normalize_permissions(body.permissions)
    u = User(
        email=email,
        password_hash=security.hash_password(body.password),
        full_name=(body.full_name or "").strip() or None,
        is_admin=True if creating_super else bool(body.is_admin),
        permissions_json=json.dumps(perms),
    )
    db.add(u)
    db.commit()
    db.refresh(u)

    write_audit(
        actor_email=actor.email,
        actor_id=actor.id,
        module="usuarios",
        action="create",
        target=f"user:{u.id}:{u.email}",
        details={"is_admin": u.is_admin},
    )
    return user_to_out(u)


@router.put("/{user_id}", response_model=UserOut)
def update_user(
    user_id: int,
    body: UserUpdate,
    db: Session = Depends(get_db),
    actor: User = Depends(get_current_user),
):
    if not has_perm(actor, "usuarios", "edit"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Sin permiso para editar usuarios")

    u = db.query(User).filter(User.id == user_id).first()
    if not u:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Usuario no encontrado")

    target_super = is_super_admin(u)

    if body.is_admin is not None:
        if target_super:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="No se puede cambiar el rol del super admin")
        if body.is_admin != u.is_admin:
            _ensure_can_assign_admin(actor)
        u.is_admin = bool(body.is_admin)

    if body.permissions is not None:
        if target_super:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="No se pueden cambiar permisos del super admin")
        u.permissions_json = json.dumps(normalize_permissions(body.permissions))

    if body.email is not None:
        ne = body.email.strip().lower()
        clash = db.query(User).filter(User.email == ne, User.id != user_id).first()
        if clash:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="El email ya está en uso")
        u.email = ne

    if body.full_name is not None:
        u.full_name = body.full_name.strip() or None

    if body.password is not None:
        if len(body.password) < 8:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="La contraseña debe tener al menos 8 caracteres")
        u.password_hash = security.hash_password(body.password)

    db.commit()
    db.refresh(u)

    write_audit(
        actor_email=actor.email,
        actor_id=actor.id,
        module="usuarios",
        action="edit",
        target=f"user:{u.id}:{u.email}",
        details={
            "changed": {
                "email": body.email is not None,
                "full_name": body.full_name is not None,
                "password": body.password is not None,
                "is_admin": body.is_admin is not None,
                "permissions": body.permissions is not None,
            }
        },
    )
    return user_to_out(u)


@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    actor: User = Depends(get_current_user),
):
    if not has_perm(actor, "usuarios", "delete"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Sin permiso para eliminar usuarios")
    if user_id == actor.id:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="No podés eliminar tu propia cuenta")

    u = db.query(User).filter(User.id == user_id).first()
    if not u:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Usuario no encontrado")

    if is_super_admin(u):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="No se puede eliminar el super admin")

    if u.is_admin:
        admins = db.query(User).filter(User.is_admin.is_(True)).count()
        if admins <= 1:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="No se puede eliminar el último administrador")

    target = f"user:{u.id}:{u.email}"
    db.delete(u)
    db.commit()

    write_audit(
        actor_email=actor.email,
        actor_id=actor.id,
        module="usuarios",
        action="delete",
        target=target,
        details={},
    )
    return {"ok": True}
