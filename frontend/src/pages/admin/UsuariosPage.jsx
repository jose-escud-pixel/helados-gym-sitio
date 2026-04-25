import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const MODULE_LABELS = {
  usuarios: "Usuarios",
  sitio: "Sitio (contenido)",
  sistema_resumen: "Sistema · Resumen",
  sistema_ventas: "Sistema · Ventas",
  sistema_gastos: "Sistema · Gastos",
  sistema_productos: "Sistema · Productos",
  sistema_tipos_gasto: "Sistema · Tipos de gasto",
  auditoria: "Auditoría",
};
const ACTION_KEYS = ["view", "create", "edit", "delete"];
const ACTION_LABELS = { view: "Ver", create: "Crear", edit: "Editar", delete: "Eliminar" };

function emptyPerms() {
  const out = {};
  Object.keys(MODULE_LABELS).forEach((m) => {
    out[m] = {};
    ACTION_KEYS.forEach((a) => {
      out[m][a] = false;
    });
  });
  return out;
}

const UsuariosPage = () => {
  const { user, authFetch, hasPerm } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // 'create' | { edit: user }

  const canView = hasPerm("usuarios", "view");
  const canCreate = hasPerm("usuarios", "create");
  const canEdit = hasPerm("usuarios", "edit");
  const canDelete = hasPerm("usuarios", "delete");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch("/users/");
      if (!res.ok) throw new Error("No autorizado");
      setRows(await res.json());
    } catch {
      toast.error("No se pudo cargar la lista de usuarios");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (canView) load();
    else setLoading(false);
  }, [canView, load]);

  if (!canView) {
    return (
      <div className="min-h-screen bg-gyg-panel px-4 py-24 text-center text-slate-300">
        <p className="font-heading text-xl text-white">Sin acceso</p>
        <p className="mt-2 text-sm">No tenés permiso para ver usuarios.</p>
        <Link to="/" className="mt-6 inline-block text-gyg-accent hover:underline">
          Volver al inicio
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gyg-panel text-slate-100">
      <header className="border-b border-white/10 bg-gyg-panel-light/90">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between md:px-8">
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <Link
              to="/sistema"
              className="inline-flex w-fit shrink-0 items-center gap-2 text-sm text-gyg-cream hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Sistema
            </Link>
            <h1 className="font-heading text-base font-semibold text-white sm:text-lg md:text-xl">Usuarios y permisos</h1>
          </div>
          {canCreate && (
            <Button
              type="button"
              onClick={() => setModal("create")}
              className="w-full bg-gyg-accent text-gyg-navy-dark hover:bg-gyg-cream sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              Nuevo usuario
            </Button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 pb-[max(2rem,env(safe-area-inset-bottom,0px)+1rem)] md:px-8 md:py-8">
        {loading ? (
          <p className="text-slate-400">Cargando…</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-gyg-panel-light text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Admin</th>
                  <th className="px-4 py-3">Permisos</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((u) => (
                  <tr key={u.id} className="border-t border-white/5 bg-gyg-panel/80">
                    <td className="px-4 py-3 font-medium text-white">{u.email}</td>
                    <td className="px-4 py-3 text-slate-300">{u.full_name || "—"}</td>
                    <td className="px-4 py-3">
                      {u.is_super_admin ? (
                        <span className="text-amber-300">Super admin</span>
                      ) : u.is_admin ? (
                        <span className="text-gyg-accent">Admin</span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400">
                      <PermSummary perms={u.permissions} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {canEdit && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="text-gyg-cream hover:bg-white/10"
                          onClick={() => setModal({ edit: u })}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      )}
                      {canDelete && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="text-red-400 hover:bg-red-500/10"
                          onClick={async () => {
                            if (u.is_super_admin) {
                              toast.error("No se puede eliminar el super admin");
                              return;
                            }
                            if (!window.confirm(`¿Eliminar a ${u.email}?`)) return;
                            const res = await authFetch(`/users/${u.id}`, { method: "DELETE" });
                            if (!res.ok) {
                              const err = await res.json().catch(() => ({}));
                              toast.error(err.detail || "No se pudo eliminar");
                              return;
                            }
                            toast.success("Usuario eliminado");
                            load();
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {modal === "create" && canCreate && (
        <UserModal
          title="Nuevo usuario"
          initial={null}
          actorIsAdmin={Boolean(user?.is_admin || user?.is_super_admin)}
          targetIsSuperAdmin={false}
          onClose={() => setModal(null)}
          onSave={async (payload) => {
            const res = await authFetch("/users/", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
            if (!res.ok) {
              const err = await res.json().catch(() => ({}));
              toast.error(err.detail || "Error al crear");
              return;
            }
            toast.success("Usuario creado");
            setModal(null);
            load();
          }}
        />
      )}
      {modal && modal.edit && canEdit && (
        <UserModal
          title="Editar usuario"
          initial={modal.edit}
          actorIsAdmin={Boolean(user?.is_admin || user?.is_super_admin)}
          targetIsSuperAdmin={Boolean(modal.edit?.is_super_admin)}
          onClose={() => setModal(null)}
          onSave={async (payload) => {
            const res = await authFetch(`/users/${modal.edit.id}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
            if (!res.ok) {
              const err = await res.json().catch(() => ({}));
              toast.error(err.detail || "Error al guardar");
              return;
            }
            toast.success("Cambios guardados");
            setModal(null);
            load();
          }}
        />
      )}
    </div>
  );
};

function PermSummary({ perms }) {
  const parts = [];
  Object.keys(MODULE_LABELS).forEach((m) => {
    const block = (perms && perms[m]) || {};
    const on = ACTION_KEYS.filter((a) => block[a]).map((a) => ACTION_LABELS[a][0]).join("");
    if (on) parts.push(`${MODULE_LABELS[m][0]}:${on}`);
  });
  return parts.length ? parts.join(" · ") : "—";
}

function UserModal({ title, initial, actorIsAdmin, targetIsSuperAdmin, onClose, onSave }) {
  const editing = !!initial;
  const [email, setEmail] = useState(initial?.email || "");
  const [fullName, setFullName] = useState(initial?.full_name || "");
  const [password, setPassword] = useState("");
  const [isAdmin, setIsAdmin] = useState(!!initial?.is_admin);
  const [perms, setPerms] = useState(() => {
    if (initial?.permissions) {
      const base = emptyPerms();
      Object.keys(base).forEach((m) => {
        ACTION_KEYS.forEach((a) => {
          base[m][a] = Boolean(initial.permissions[m]?.[a]);
        });
      });
      return base;
    }
    return emptyPerms();
  });

  const toggle = (mod, act) => {
    setPerms((p) => ({
      ...p,
      [mod]: { ...p[mod], [act]: !p[mod][act] },
    }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!editing && password.length < 8) {
      toast.error("La contraseña debe tener al menos 8 caracteres");
      return;
    }
    if (editing) {
      const payload = { email, full_name: fullName || null };
      if (!targetIsSuperAdmin) {
        payload.permissions = perms;
        if (actorIsAdmin) payload.is_admin = isAdmin;
      }
      if (password.length >= 8) payload.password = password;
      await onSave(payload);
    } else {
      await onSave({
        email,
        full_name: fullName || null,
        password,
        is_admin: Boolean(actorIsAdmin && isAdmin),
        permissions: perms,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-gyg-panel-light p-6 shadow-2xl">
        <h2 className="font-heading text-lg font-semibold text-white">{title}</h2>
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-xs text-slate-400">Email</label>
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={editing}
              className="border-white/10 bg-gyg-panel text-white"
              required={!editing}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Nombre (opcional)</label>
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="border-white/10 bg-gyg-panel text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              {editing ? "Nueva contraseña (opcional)" : "Contraseña"}
            </label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border-white/10 bg-gyg-panel text-white"
              required={!editing}
            />
          </div>
          {actorIsAdmin && (
            <label className="flex items-center gap-2 text-sm text-slate-200">
              <input
                type="checkbox"
                checked={isAdmin}
                disabled={targetIsSuperAdmin}
                onChange={(e) => setIsAdmin(e.target.checked)}
              />
              Administrador del sistema
            </label>
          )}
          {targetIsSuperAdmin && (
            <p className="rounded-md border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              Este usuario es super admin: sus permisos y rol admin no se pueden modificar.
            </p>
          )}
          <div className="rounded-xl border border-white/10 bg-gyg-panel/60 p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gyg-accent">Permisos por módulo</p>
            <div className="space-y-4">
              {Object.entries(MODULE_LABELS).map(([mod, label]) => (
                <div key={mod}>
                  <p className="mb-2 text-sm font-medium text-white">{label}</p>
                  <div className="flex flex-wrap gap-4">
                    {ACTION_KEYS.map((a) => (
                      <label key={a} className="flex items-center gap-2 text-xs text-slate-300">
                        <input
                          type="checkbox"
                          checked={perms[mod][a]}
                          disabled={targetIsSuperAdmin}
                          onChange={() => toggle(mod, a)}
                        />
                        {ACTION_LABELS[a]}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" className="border-white/20 text-gyg-cream" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" className="bg-gyg-accent text-gyg-navy-dark font-semibold hover:bg-gyg-cream">
              Guardar
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UsuariosPage;
