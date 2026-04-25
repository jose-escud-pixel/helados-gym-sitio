import React from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const dtFmt = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("es-PY", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

const pretty = (obj) => {
  if (!obj || typeof obj !== "object") return "—";
  const keys = Object.keys(obj);
  if (!keys.length) return "—";
  return keys
    .map((k) => `${k}: ${typeof obj[k] === "object" ? JSON.stringify(obj[k]) : String(obj[k])}`)
    .join(" · ");
};

const AuditoriaPage = () => {
  const { authFetch } = useAuth();
  const [rows, setRows] = React.useState([]);
  const [loading, setLoading] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/sistema/auditoria?limit=250');
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(typeof err.detail === "string" ? err.detail : "No autorizado");
      }
      setRows(await res.json());
    } catch (e) {
      toast.error(e.message || "No se pudo cargar auditoría");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  React.useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-heading text-2xl font-bold text-white">Auditoría</h1>
      <p className="mt-1 text-sm text-slate-500">Registro de acciones: crear, editar y eliminar.</p>
      {loading ? (
        <p className="mt-6 text-slate-400">Cargando…</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-gyg-panel-light text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Usuario</th>
                <th className="px-4 py-3">Módulo</th>
                <th className="px-4 py-3">Acción</th>
                <th className="px-4 py-3">Objetivo</th>
                <th className="px-4 py-3">Detalles</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-white/5 bg-gyg-panel/70">
                  <td className="px-4 py-2 text-slate-300">{dtFmt(r.ts_utc)}</td>
                  <td className="px-4 py-2 text-slate-300">{r.actor_email || '—'}</td>
                  <td className="px-4 py-2 text-slate-300">{r.module || '—'}</td>
                  <td className="px-4 py-2 font-semibold text-gyg-accent">{r.action || '—'}</td>
                  <td className="px-4 py-2 text-slate-300">{r.target || '—'}</td>
                  <td className="px-4 py-2 text-xs text-slate-400">{pretty(r.details)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AuditoriaPage;
