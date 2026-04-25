import os
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
try:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
except OSError as exc:
    # systemd suele correr como www-data: sin este directorio (o sin permiso) uvicorn muere al importar.
    raise RuntimeError(
        f"No se pudo crear o usar {DATA_DIR}: {exc}. "
        "Como root: sudo mkdir -p "
        f"'{DATA_DIR}' && sudo chown -R www-data:www-data '{DATA_DIR}' "
        "(y que .env sea legible: sudo chown www-data:www-data backend/.env)"
    ) from exc

_db_url = os.environ.get("DATABASE_URL", "").strip()
if not _db_url:
    _db_path = DATA_DIR / "helados_gyg.sqlite"
    _db_url = f"sqlite:///{_db_path}"

connect_args = {"check_same_thread": False} if _db_url.startswith("sqlite") else {}
engine = create_engine(_db_url, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()
