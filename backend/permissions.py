from __future__ import annotations

from typing import Optional

MODULES = (
    "usuarios",
    "sitio",
    "sistema_resumen",
    "sistema_ventas",
    "sistema_gastos",
    "sistema_productos",
    "sistema_tipos_gasto",
    "auditoria",
)
ACTIONS = ("view", "create", "edit", "delete")


def normalize_permissions(raw: Optional[dict]) -> dict:
    out: dict = {}
    src = raw or {}
    for m in MODULES:
        out[m] = {}
        block = src.get(m) or {}
        for a in ACTIONS:
            out[m][a] = bool(block.get(a))
    return out
