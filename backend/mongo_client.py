import os
from typing import Optional

from pymongo import MongoClient
from pymongo.database import Database

_client: Optional[MongoClient] = None
_db: Optional[Database] = None


def init_mongo() -> bool:
    """
    Inicializa cliente global. Retorna True si hay URI configurada.

    Importante: leer MONGODB_URI aquí (en arranque), no al importar este módulo:
    en server.py load_dotenv() corre después de ``import mongo_client``.
    """
    global _client, _db
    uri = os.environ.get("MONGODB_URI", "").strip()
    dbname = os.environ.get("MONGODB_DB", "helados_gyg").strip()
    if not uri:
        _client = None
        _db = None
        return False
    _client = MongoClient(uri, serverSelectionTimeoutMS=8000)
    _db = _client[dbname]
    return True


def get_mongo() -> Database:
    if _db is None:
        raise RuntimeError("MongoDB no inicializado: definí MONGODB_URI en backend/.env")
    return _db


def mongo_ready() -> bool:
    return _db is not None
