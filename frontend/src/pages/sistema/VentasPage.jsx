import React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

const fmt = (n) =>
  new Intl.NumberFormat("es-PY", { maximumFractionDigits: 0 }).format(Number(n) || 0);

const VentasPage = () => {
  const { authFetch } = useAuth();
  const [productos, setProductos] = React.useState([]);
  const [qty, setQty] = React.useState({});
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [recientes, setRecientes] = React.useState([]);

  const loadData = React.useCallback(async () => {
    const [rp, rr] = await Promise.all([
      authFetch("/sistema/productos"),
      authFetch("/sistema/ventas/recientes?limit=30"),
    ]);

    if (!rp.ok) {
      const t = await rp.text();
      throw new Error(rp.status === 503 ? "MongoDB no configurado en el servidor." : t || rp.statusText);
    }
    if (!rr.ok) {
      const t = await rr.text();
      throw new Error(rr.status === 503 ? "MongoDB no configurado en el servidor." : t || rr.statusText);
    }

    const dataP = await rp.json();
    const dataR = await rr.json();
    setProductos(Array.isArray(dataP) ? dataP : []);
    setRecientes(Array.isArray(dataR) ? dataR : []);
  }, [authFetch]);

  React.useEffect(() => {
    let cancel = false;
    (async () => {
      setLoading(true);
      try {
        await loadData();
      } catch (e) {
        if (!cancel) toast.error(e.message || "No se pudieron cargar los datos");
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, [loadData]);

  const toggle = (id) => {
    setQty((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = 1;
      return next;
    });
  };

  const setQ = (id, v) => {
    const n = Math.max(1, parseInt(String(v), 10) || 1);
    setQty((prev) => ({ ...prev, [id]: n }));
  };

  const total = React.useMemo(() => {
    let t = 0;
    productos.forEach((p) => {
      const q = qty[p.id];
      if (q) t += Number(p.preco) * q;
    });
    return t;
  }, [productos, qty]);

  const hora = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleTimeString("es-PY", { hour: "2-digit", minute: "2-digit" });
  };

  const onFinalizar = async () => {
    const items = Object.entries(qty).map(([producto_id, cantidad]) => ({ producto_id, cantidad }));
    if (!items.length) {
      toast.error("Seleccioná al menos un producto.");
      return;
    }
    setSaving(true);
    try {
      const res = await authFetch("/sistema/ventas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(typeof err.detail === "string" ? err.detail : "No se pudo registrar");
      }
      toast.success("Ventas registradas");
      setQty({});
      await loadData();
    } catch (e) {
      toast.error(e.message || "Error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-slate-400">Cargando productos…</p>;
  }

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-heading text-2xl font-bold text-white">Ventas</h1>
      <p className="mt-1 text-sm text-slate-500">Marcá productos, ajustá cantidades y finalizá.</p>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-gyg-panel-light/60 p-4">
          <h2 className="mb-3 font-heading text-sm font-semibold uppercase tracking-wide text-gyg-accent">
            Lista de helados
          </h2>
          <ul className="max-h-[420px] space-y-1 overflow-y-auto pr-1">
            {productos.map((p) => (
              <li key={p.id}>
                <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 hover:bg-white/5">
                  <input
                    type="checkbox"
                    checked={Boolean(qty[p.id])}
                    onChange={() => toggle(p.id)}
                    className="h-4 w-4 rounded border-white/20 bg-gyg-panel"
                  />
                  <span className="flex-1 text-sm text-slate-200">{p.nome}</span>
                  <span className="text-xs text-slate-500">Gs {fmt(p.preco)}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-white/10 bg-gyg-panel-light/60 p-4">
          <h2 className="mb-3 font-heading text-sm font-semibold uppercase tracking-wide text-gyg-accent">Pedido</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs text-slate-500">
                  <th className="pb-2 pr-2">Producto</th>
                  <th className="pb-2 pr-2">Gs</th>
                  <th className="pb-2 pr-2">Cant.</th>
                  <th className="pb-2">Sub</th>
                </tr>
              </thead>
              <tbody>
                {productos
                  .filter((p) => qty[p.id])
                  .map((p) => {
                    const q = qty[p.id];
                    const sub = Number(p.preco) * q;
                    return (
                      <tr key={p.id} className="border-b border-white/5">
                        <td className="py-2 pr-2 text-slate-200">{p.nome}</td>
                        <td className="py-2 pr-2 text-slate-500">{fmt(p.preco)}</td>
                        <td className="py-2 pr-2">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              className="rounded bg-red-500/80 px-2 py-0.5 text-xs font-bold text-white"
                              onClick={() => setQ(p.id, (qty[p.id] || 1) - 1)}
                            >
                              −
                            </button>
                            <input
                              type="number"
                              min={1}
                              className="w-12 rounded border border-white/10 bg-gyg-panel px-1 py-0.5 text-center text-xs text-white"
                              value={q}
                              onChange={(e) => setQ(p.id, e.target.value)}
                            />
                            <button
                              type="button"
                              className="rounded bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white"
                              onClick={() => setQ(p.id, (qty[p.id] || 1) + 1)}
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="py-2 font-medium text-emerald-400">{fmt(sub)}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
          <div className="mt-4 rounded-lg bg-gyg-navy-dark px-4 py-3 text-right text-sm font-bold text-gyg-cream">
            Total: Gs {fmt(total)}
          </div>
          <Button
            type="button"
            disabled={saving}
            className="mt-4 w-full bg-emerald-600 py-6 text-base font-bold hover:bg-emerald-500"
            onClick={onFinalizar}
          >
            {saving ? "Guardando…" : "Finalizar (+)"}
          </Button>
        </div>
      </div>
      <div className="mt-6 rounded-2xl border border-white/10 bg-gyg-panel-light/60 p-4">
        <h2 className="mb-3 font-heading text-sm font-semibold uppercase tracking-wide text-gyg-accent">
          Últimas ventas del día
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs text-slate-500">
                <th className="pb-2 pr-2">Hora</th>
                <th className="pb-2 pr-2">Producto</th>
                <th className="pb-2 pr-2">Cant.</th>
                <th className="pb-2 text-right">Gs</th>
              </tr>
            </thead>
            <tbody>
              {recientes.map((v) => (
                <tr key={v.id} className="border-b border-white/5">
                  <td className="py-2 pr-2 text-slate-400">{hora(v.created_at)}</td>
                  <td className="py-2 pr-2 text-slate-200">{v.producto_nome}</td>
                  <td className="py-2 pr-2 text-slate-400">x{v.quantidade}</td>
                  <td className="py-2 text-right text-emerald-400">{fmt(v.valor_total)}</td>
                </tr>
              ))}
              {!recientes.length && (
                <tr>
                  <td colSpan={4} className="py-3 text-center text-xs text-slate-500">
                    Aún no hay ventas registradas hoy.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default VentasPage;
