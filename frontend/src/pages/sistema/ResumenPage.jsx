import React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

const APP_TZ = "America/Argentina/Buenos_Aires";

const today = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t)?.value || "00";
  return `${get("year")}-${get("month")}-${get("day")}`;
};

const fmt = (n) =>
  new Intl.NumberFormat("es-PY", { maximumFractionDigits: 0 }).format(Number(n) || 0);

const ResumenPage = () => {
  const { authFetch, hasPerm } = useAuth();
  const canDelete = hasPerm("sistema_resumen", "delete");
  const [inicio, setInicio] = React.useState(today);
  const [fim, setFim] = React.useState(today);
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(false);

  const fetchResumen = React.useCallback(async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams({ inicio, fim: fim });
      const res = await authFetch(`/sistema/resumen?${q}`);
      if (!res.ok) {
        if (res.status === 503) throw new Error("MongoDB no configurado.");
        throw new Error("No se pudo cargar el resumen");
      }
      setData(await res.json());
    } catch (e) {
      toast.error(e.message || "Error");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [authFetch, inicio, fim]);

  React.useEffect(() => {
    fetchResumen();
  }, [fetchResumen]);

  const borrar = async (tipoDel, id) => {
    if (!window.confirm("¿Borrar este movimiento?")) return;
    try {
      const res = await authFetch(`/sistema/movimiento/${tipoDel}/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(typeof err.detail === "string" ? err.detail : "No se pudo borrar");
      }
      toast.success("Movimiento eliminado");
      fetchResumen();
    } catch (e) {
      toast.error(e.message || "Error");
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-heading text-2xl font-bold text-white">Resumen</h1>
      <form
        className="mt-6 flex flex-wrap items-end gap-4 rounded-2xl border border-white/10 bg-gyg-panel-light/60 p-4"
        onSubmit={(e) => {
          e.preventDefault();
          fetchResumen();
        }}
      >
        <div>
          <label className="mb-1 block text-xs text-slate-500">Desde</label>
          <input
            type="date"
            value={inicio}
            onChange={(e) => setInicio(e.target.value)}
            className="rounded-lg border border-white/10 bg-gyg-panel px-3 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-500">Hasta</label>
          <input
            type="date"
            value={fim}
            onChange={(e) => setFim(e.target.value)}
            className="rounded-lg border border-white/10 bg-gyg-panel px-3 py-2 text-sm text-white"
          />
        </div>
        <Button type="submit" disabled={loading} className="bg-gyg-accent text-gyg-navy-dark">
          Filtrar
        </Button>
      </form>

      {data && (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-gyg-panel-light/80 p-4 text-center">
              <p className="text-xs uppercase text-slate-500">Ventas</p>
              <p className="mt-1 font-heading text-xl font-bold text-emerald-400">Gs {fmt(data.total_ventas)}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-gyg-panel-light/80 p-4 text-center">
              <p className="text-xs uppercase text-slate-500">Gastos</p>
              <p className="mt-1 font-heading text-xl font-bold text-red-400">Gs {fmt(data.total_gastos)}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-gyg-panel-light/80 p-4 text-center">
              <p className="text-xs uppercase text-slate-500">Saldo</p>
              <p className="mt-1 font-heading text-xl font-bold text-gyg-cream">Gs {fmt(data.saldo)}</p>
            </div>
          </div>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-gyg-panel-light text-left text-xs text-slate-500">
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">T</th>
                  <th className="px-4 py-3">Descripción</th>
                  <th className="px-4 py-3 text-right">Gs</th>
                  {canDelete && <th className="px-4 py-3 w-16" />}
                </tr>
              </thead>
              <tbody>
                {(data.movimientos || []).map((m) => (
                  <tr key={`${m.tipo}-${m.id}`} className="border-b border-white/5">
                    <td className="px-4 py-2 text-slate-400">{m.fecha}</td>
                    <td
                      className={`px-4 py-2 font-bold ${
                        m.tipo === "V" ? "text-emerald-400" : "text-red-400"
                      }`}
                    >
                      {m.tipo}
                    </td>
                    <td className="px-4 py-2 text-slate-200">{m.desc}</td>
                    <td className="px-4 py-2 text-right">{fmt(m.valor)}</td>
                    {canDelete && (
                      <td className="px-4 py-2">
                        <button
                          type="button"
                          className="text-xs text-red-400 hover:underline"
                          onClick={() => borrar(m.tipo_del || (m.tipo === "V" ? "venda" : "gasto"), m.id)}
                        >
                          Borrar
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default ResumenPage;
