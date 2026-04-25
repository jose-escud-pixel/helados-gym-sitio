"""
API Helados G&G: autenticación JWT, usuarios y permisos.
Variables: ver backend/.env.example
"""
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.orm import Session

from database import Base, SessionLocal, engine
from models import User
from routers import auth as auth_router
from routers import sistema as sistema_router
from routers import users as users_router
import mongo_client
import security

ROOT = Path(__file__).resolve().parent
load_dotenv(ROOT / ".env")

_default_build = ROOT.parent / "frontend" / "build"
_build_override = os.environ.get("BUILD_PATH", "").strip()
BUILD = Path(_build_override).expanduser().resolve() if _build_override else _default_build

SERVE_STATIC = os.environ.get("SERVE_STATIC", "false").lower() in ("1", "true", "yes")

_cors = os.environ.get(
    "CORS_ORIGINS",
    "https://www.aranduinformatica.net,http://localhost:3000,http://127.0.0.1:3000,http://localhost:8006,http://127.0.0.1:8006",
)
_origins = [o.strip() for o in _cors.split(",") if o.strip()]

app = FastAPI(title="Helados G&G — API")


@app.on_event("startup")
def _startup():
    Base.metadata.create_all(bind=engine)
    _ensure_user_session_column()
    _seed_admin()
    mongo_client.init_mongo()


def _ensure_user_session_column():
    """Compat: agrega users.session_id en SQLite existentes sin migración formal."""
    db: Session = SessionLocal()
    try:
        rows = db.execute(text("PRAGMA table_info(users)")).fetchall()
        cols = {r[1] for r in rows}
        if "session_id" not in cols:
            db.execute(text("ALTER TABLE users ADD COLUMN session_id VARCHAR(64)"))
            db.commit()
    finally:
        db.close()


def _seed_admin():
    email = os.environ.get("ADMIN_EMAIL", "jose@aranduinformatica.net").strip().lower()
    password = os.environ.get("ADMIN_PASSWORD", "12345678")
    db: Session = SessionLocal()
    try:
        if db.query(User).filter(User.email == email).first():
            return
        u = User(
            email=email,
            password_hash=security.hash_password(password),
            full_name="Administrador",
            is_admin=True,
            permissions_json=None,
        )
        db.add(u)
        db.commit()
    finally:
        db.close()


app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(users_router.router)
app.include_router(sistema_router.router)


@app.get("/api/health")
def health():
    return {"status": "healthy", "service": "helados-gyg-sitio"}


@app.get("/api")
def api_root():
    return {"message": "Helados G&G API", "version": "2.0.0"}


if SERVE_STATIC and BUILD.joinpath("index.html").is_file():
    app.mount("/", StaticFiles(directory=str(BUILD), html=True), name="spa")


if __name__ == "__main__":
    import uvicorn

    host = os.environ.get("HOST", "0.0.0.0")
    port = int(os.environ.get("PORT", "8006"))
    uvicorn.run(app, host=host, port=port)
