import React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";

const fmt = (n) =>
  new Intl.NumberFormat("es-PY", { maximumFractionDigits: 0 }).format(Number(n) || 0);

const GastosPage = () => {
  const { authFetch } = useAuth();
  const [tipos, setTipos] = React.useState([]);
  const [recientes, setRecientes] = React.useState([]);
  const [categoria, setCategoria] = React.useState("");
  const [valor, setValor] = React.useState("");
  const [valorReadOnly, setValorReadOnly] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const [r1, r2] = await Promise.all([
        authFetch("/sistema/tipos-gasto"),
        authFetch("/sistema/gastos/recientes?limit=15"),
      ]);
      if (!r1.ok || !r2.ok) {
        const bad = !r1.ok ? r1 : r2;
        if (bad.status === 503) throw new Error("MongoDB no configurado en el servidor.");
        throw new Error("No se pudieron cargar los datos");
      }
      setTipos(await r1.json());
      setRecientes(await r2.json());
    } catch (e) {
      toast.error(e.message || "Error");
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  React.useEffect(() => {
    load();
  }, [load]);

  const onCatChange = (nome) => {
    setCategoria(nome);
    const t = tipos.find((x) => x.nome === nome);
    const fijo = t && Number(t.monto_fijo) > 0 ? Number(t.monto_fijo) : null;
    if (fijo != null) {
      setValor(String(fijo));
      setValorReadOnly(true);
    } else {
      setValor("");
      setValorReadOnly(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!categoria.trim()) {
      toast.error("Elegí una categoría.");
      return;
    }
    const v = parseFloat(String(valor).replace(",", "."));
    if (Number.isNaN(v) || v < 0) {
      toast.error("Monto inválido.");
      return;
    }
    setSaving(true);
    try {
      const res = await authFetch("/sistema/gastos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ descricao: categoria.trim(), valor: v }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(typeof err.detail === "string" ? err.detail : "Error al registrar");
      }
      toast.success("Gasto registrado");
      setValor("");
      setCategoria("");
      setValorReadOnly(false);
      load();
    } catch (err) {
      toast.error(err.message || "Error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-slate-400">Cargando…</p>;

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-heading text-2xl font-bold text-white">Gastos</h1>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={onSubmit}
          className="space-y-4 rounded-2xl border border-white/10 bg-gyg-panel-light/60 p-6"
        >
          <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-gyg-accent">
            Registrar gasto
          </h2>
          <div>
            <label className="mb-1 block text-xs text-slate-500">Categoría</label>
            <select
              value={categoria}
              onChange={(e) => onCatChange(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-gyg-panel px-3 py-2 text-sm text-white"
              required
            >
              <option value="">— Elegí —</option>
              {tipos.map((t) => (
                <option key={t.id} value={t.nome}>
                  {t.nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500">Monto (Gs)</label>
            <Input
              type="number"
              step="any"
              min={0}
              value={valor}
              readOnly={valorReadOnly}
              onChange={(e) => setValor(e.target.value)}
              className="border-white/10 bg-gyg-panel text-white"
              required
            />
          </div>
          <Button
            type="submit"
            disabled={saving}
            className="w-full bg-red-600 py-6 font-bold hover:bg-red-500"
          >
            {saving ? "Guardando…" : "Registrar gasto"}
          </Button>
        </form>
        <div className="rounded-2xl border border-white/10 bg-gyg-panel-light/60 p-6">
          <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-gyg-accent">
            Últimos registros
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs text-slate-500">
                  <th className="pb-2">Fecha</th>
                  <th className="pb-2">Descripción</th>
                  <th className="pb-2 text-right">Gs</th>
                </tr>
              </thead>
              <tbody>
                {recientes.map((g) => (
                  <tr key={g.id} className="border-b border-white/5">
                    <td className="py-2 text-slate-400">{g.data}</td>
                    <td className="py-2 text-slate-200">{g.descricao}</td>
                    <td className="py-2 text-right text-red-400">{fmt(g.valor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GastosPage;
