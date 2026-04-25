"""
Lógica de caja / ventas / gastos (equivalente al Flask helados-gyg/app.py), datos en MongoDB.
"""
from __future__ import annotations

import os
from datetime import date, datetime, timezone
from typing import Any, List, Optional
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from audit_log import write_audit
from deps import get_current_user, has_perm
from models import User
import mongo_client as mongo

router = APIRouter(prefix="/api/sistema", tags=["sistema"])

_DEFAULT_TZ = "America/Argentina/Buenos_Aires"


def _app_tz():
    tz_name = (os.environ.get("APP_TIMEZONE", _DEFAULT_TZ) or _DEFAULT_TZ).strip()
    try:
        return ZoneInfo(tz_name)
    except ZoneInfoNotFoundError:
        return ZoneInfo(_DEFAULT_TZ)


def _today_local() -> date:
    return datetime.now(_app_tz()).date()


def _now_utc_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _mongo():
    if not mongo.mongo_ready():
        raise HTTPException(status_code=503, detail="MongoDB no configurado (MONGODB_URI en .env)")
    return mongo.get_mongo()


def _oid(s: str) -> ObjectId:
    try:
        return ObjectId(s)
    except InvalidId as e:
        raise HTTPException(400, "ID inválido") from e


def _serialize(doc: dict) -> dict:
    if not doc:
        return doc
    out = dict(doc)
    if "_id" in out:
        out["id"] = str(out.pop("_id"))
    return out


def _require_perm(user: User, module: str, action: str) -> None:
    if not has_perm(user, module, action):
        raise HTTPException(403, f"Sin permiso: {module}.{action}")


def _require_any_perm(user: User, pairs: list[tuple[str, str]]) -> None:
    if any(has_perm(user, m, a) for m, a in pairs):
        return
    label = " o ".join(f"{m}.{a}" for m, a in pairs)
    raise HTTPException(403, f"Sin permiso: {label}")


def _audit(user: User, module: str, action: str, target: str | None = None, details: dict | None = None):
    write_audit(
        actor_email=user.email,
        actor_id=user.id,
        module=module,
        action=action,
        target=target,
        details=details or {},
    )


# ── Productos ─────────────────────────────────────────────────────────────


class ProductoIn(BaseModel):
    nome: str = Field(min_length=1, max_length=200)
    preco: float = Field(ge=0)


class ProductoPatch(BaseModel):
    nome: Optional[str] = Field(default=None, min_length=1, max_length=200)
    preco: Optional[float] = Field(default=None, ge=0)


@router.get("/productos")
def list_productos(user: User = Depends(get_current_user)):
    _require_any_perm(
        user,
        [
            ("sistema_productos", "view"),
            ("sistema_ventas", "view"),
            ("sistema_ventas", "create"),
        ],
    )
    db = _mongo()
    items = [_serialize(d) for d in db.productos.find().sort("nome", 1)]
    return items


@router.post("/productos", status_code=201)
def create_producto(body: ProductoIn, user: User = Depends(get_current_user)):
    _require_perm(user, "sistema_productos", "create")
    db = _mongo()
    doc = {
        "nome": body.nome.strip(),
        "preco": float(body.preco),
        "created_at": _now_utc_iso(),
    }
    r = db.productos.insert_one(doc)
    doc["_id"] = r.inserted_id
    _audit(user, "sistema_productos", "create", target=f"producto:{doc['nome']}", details={"preco": doc["preco"]})
    return _serialize(doc)


@router.put("/productos/{producto_id}")
def update_producto(producto_id: str, body: ProductoPatch, user: User = Depends(get_current_user)):
    _require_perm(user, "sistema_productos", "edit")
    db = _mongo()
    oid = _oid(producto_id)
    upd: dict[str, Any] = {}
    if body.nome is not None:
        upd["nome"] = body.nome.strip()
    if body.preco is not None:
        upd["preco"] = float(body.preco)
    if not upd:
        raise HTTPException(400, "Nada que actualizar")
    r = db.productos.update_one({"_id": oid}, {"$set": upd})
    if r.matched_count == 0:
        raise HTTPException(404, "Producto no encontrado")
    doc = db.productos.find_one({"_id": oid})
    _audit(user, "sistema_productos", "edit", target=f"producto:{producto_id}", details={"fields": list(upd.keys())})
    return _serialize(doc)


@router.delete("/productos/{producto_id}")
def delete_producto(producto_id: str, user: User = Depends(get_current_user)):
    _require_perm(user, "sistema_productos", "delete")
    db = _mongo()
    r = db.productos.delete_one({"_id": _oid(producto_id)})
    if r.deleted_count == 0:
        raise HTTPException(404, "Producto no encontrado")
    _audit(user, "sistema_productos", "delete", target=f"producto:{producto_id}")
    return {"ok": True}


# ── Tipos de gasto ──────────────────────────────────────────────────────────


class TipoGastoIn(BaseModel):
    nome: str = Field(min_length=1, max_length=200)
    monto_fijo: float = Field(default=0, ge=0)


@router.get("/tipos-gasto")
def list_tipos(user: User = Depends(get_current_user)):
    _require_any_perm(
        user,
        [
            ("sistema_tipos_gasto", "view"),
            ("sistema_gastos", "view"),
            ("sistema_gastos", "create"),
        ],
    )
    db = _mongo()
    return [_serialize(d) for d in db.tipos_gasto.find().sort("nome", 1)]


@router.post("/tipos-gasto", status_code=201)
def create_tipo(body: TipoGastoIn, user: User = Depends(get_current_user)):
    _require_perm(user, "sistema_tipos_gasto", "create")
    db = _mongo()
    doc = {"nome": body.nome.strip(), "monto_fijo": float(body.monto_fijo)}
    r = db.tipos_gasto.insert_one(doc)
    doc["_id"] = r.inserted_id
    _audit(user, "sistema_tipos_gasto", "create", target=f"tipo:{doc['nome']}", details={"monto_fijo": doc["monto_fijo"]})
    return _serialize(doc)


@router.delete("/tipos-gasto/{tipo_id}")
def delete_tipo(tipo_id: str, user: User = Depends(get_current_user)):
    _require_perm(user, "sistema_tipos_gasto", "delete")
    db = _mongo()
    r = db.tipos_gasto.delete_one({"_id": _oid(tipo_id)})
    if r.deleted_count == 0:
        raise HTTPException(404, "Tipo no encontrado")
    _audit(user, "sistema_tipos_gasto", "delete", target=f"tipo:{tipo_id}")
    return {"ok": True}


# ── Ventas ──────────────────────────────────────────────────────────────────


class LineaVenta(BaseModel):
    producto_id: str
    cantidad: int = Field(ge=1)


class VentaBatchIn(BaseModel):
    items: List[LineaVenta] = Field(default_factory=list)


@router.post("/ventas")
def registrar_ventas(body: VentaBatchIn, user: User = Depends(get_current_user)):
    _require_perm(user, "sistema_ventas", "create")
    if not body.items:
        raise HTTPException(400, "Enviá al menos una línea de venta")
    db = _mongo()
    hoy = _today_local().isoformat()
    inserts = []
    for linea in body.items:
        p = db.productos.find_one({"_id": _oid(linea.producto_id)})
        if not p:
            raise HTTPException(400, f"Producto no encontrado: {linea.producto_id}")
        q = int(linea.cantidad)
        preco = float(p["preco"])
        inserts.append(
            {
                "producto_nome": p["nome"],
                "quantidade": q,
                "valor_total": preco * q,
                "data": hoy,
                "created_at": _now_utc_iso(),
            }
        )
    if inserts:
        db.ventas.insert_many(inserts)
    _audit(user, "sistema_ventas", "create", target="ventas:batch", details={"lineas": len(inserts), "fecha": hoy})
    return {"ok": True, "registradas": len(inserts)}


@router.get("/ventas/recientes")
def ventas_recientes(limit: int = Query(20, ge=1, le=100), user: User = Depends(get_current_user)):
    _require_perm(user, "sistema_ventas", "view")
    db = _mongo()
    hoy = _today_local().isoformat()
    cur = db.ventas.find({"data": hoy}).sort("_id", -1).limit(limit)
    return [_serialize(d) for d in cur]


# ── Gastos ────────────────────────────────────────────────────────────────────


class GastoIn(BaseModel):
    descricao: str = Field(min_length=1, max_length=300)
    valor: float = Field(ge=0)


@router.post("/gastos")
def registrar_gasto(body: GastoIn, user: User = Depends(get_current_user)):
    _require_perm(user, "sistema_gastos", "create")
    db = _mongo()
    doc = {
        "descricao": body.descricao.strip(),
        "valor": float(body.valor),
        "data": _today_local().isoformat(),
        "created_at": _now_utc_iso(),
    }
    r = db.gastos.insert_one(doc)
    doc["_id"] = r.inserted_id
    _audit(user, "sistema_gastos", "create", target=f"gasto:{doc['descricao']}", details={"valor": doc["valor"]})
    return _serialize(doc)


@router.get("/gastos/recientes")
def gastos_recientes(limit: int = Query(20, ge=1, le=100), user: User = Depends(get_current_user)):
    _require_perm(user, "sistema_gastos", "view")
    db = _mongo()
    cur = db.gastos.find().sort("_id", -1).limit(limit)
    return [_serialize(d) for d in cur]


# ── Resumen ─────────────────────────────────────────────────────────────────


@router.get("/resumen")
def resumen(
    inicio: str = Query(..., description="YYYY-MM-DD"),
    fim: str = Query(..., description="YYYY-MM-DD"),
    user: User = Depends(get_current_user),
):
    _require_perm(user, "sistema_resumen", "view")
    try:
        d0 = date.fromisoformat(inicio)
        d1 = date.fromisoformat(fim)
    except ValueError as e:
        raise HTTPException(400, "Fechas inválidas (usá YYYY-MM-DD)") from e
    if d0 > d1:
        raise HTTPException(400, "La fecha inicio debe ser <= fin")
    db = _mongo()
    q = {"data": {"$gte": d0.isoformat(), "$lte": d1.isoformat()}}
    ventas = list(db.ventas.find(q).sort("data", -1))
    gastos = list(db.gastos.find(q).sort("data", -1))
    tv = sum(float(v.get("valor_total") or 0) for v in ventas)
    tg = sum(float(g.get("valor") or 0) for g in gastos)
    movimientos: list[dict] = []
    for v in ventas:
        movimientos.append(
            {
                "tipo": "V",
                "tipo_del": "venda",
                "fecha": v.get("data"),
                "desc": f"{v.get('producto_nome')} (x{v.get('quantidade')})",
                "valor": float(v.get("valor_total") or 0),
                "id": str(v["_id"]),
            }
        )
    for g in gastos:
        movimientos.append(
            {
                "tipo": "G",
                "tipo_del": "gasto",
                "fecha": g.get("data"),
                "desc": g.get("descricao"),
                "valor": float(g.get("valor") or 0),
                "id": str(g["_id"]),
            }
        )
    movimientos.sort(key=lambda x: (x["fecha"], x["tipo"]), reverse=True)
    return {
        "inicio": inicio,
        "fim": fim,
        "total_ventas": tv,
        "total_gastos": tg,
        "saldo": tv - tg,
        "movimientos": movimientos,
    }


@router.delete("/movimiento/{tipo}/{mov_id}")
def borrar_movimiento(tipo: str, mov_id: str, user: User = Depends(get_current_user)):
    _require_perm(user, "sistema_resumen", "delete")
    db = _mongo()
    oid = _oid(mov_id)
    t = (tipo or "").lower()
    if t == "venda":
        r = db.ventas.delete_one({"_id": oid})
    elif t == "gasto":
        r = db.gastos.delete_one({"_id": oid})
    else:
        raise HTTPException(400, "tipo debe ser venda o gasto")
    if r.deleted_count == 0:
        raise HTTPException(404, "Movimiento no encontrado")
    _audit(user, "sistema_resumen", "delete", target=f"{t}:{mov_id}")
    return {"ok": True}


@router.get("/auditoria")
def auditoria(limit: int = Query(100, ge=1, le=500), user: User = Depends(get_current_user)):
    _require_perm(user, "auditoria", "view")
    db = _mongo()
    cur = db.audit_logs.find().sort("_id", -1).limit(limit)
    return [_serialize(d) for d in cur]


@router.get("/ping")
def sistema_ping(_user: User = Depends(get_current_user)):
    """Comprueba que Mongo responde."""
    db = _mongo()
    db.command("ping")
    return {"ok": True, "mongo": True, "tz": str(_app_tz())}
