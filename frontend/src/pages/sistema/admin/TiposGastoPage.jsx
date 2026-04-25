import React from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";

const fmt = (n) =>
  new Intl.NumberFormat("es-PY", { maximumFractionDigits: 0 }).format(Number(n) || 0);

const TiposGastoPage = () => {
  const { authFetch, hasPerm } = useAuth();
  const [items, setItems] = React.useState([]);
  const [nome, setNome] = React.useState("");
  const [monto, setMonto] = React.useState("0");

  const canView = hasPerm("sistema_tipos_gasto", "view");
  const canCreate = hasPerm("sistema_tipos_gasto", "create");
  const canDelete = hasPerm("sistema_tipos_gasto", "delete");

  const load = React.useCallback(async () => {
    try {
      const res = await authFetch("/sistema/tipos-gasto");
      if (!res.ok) throw new Error(res.status === 503 ? "MongoDB no configurado." : "Error");
      setItems(await res.json());
    } catch (e) {
      toast.error(e.message);
    }
  }, [authFetch]);

  React.useEffect(() => {
    if (canView || canCreate || canDelete) load();
  }, [load, canView, canCreate, canDelete]);

  if (!(canView || canCreate || canDelete)) {
    return <Navigate to="/sistema" replace />;
  }

  const add = async (e) => {
    e.preventDefault();
    try {
      const res = await authFetch("/sistema/tipos-gasto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: nome.trim(),
          monto_fijo: parseFloat(String(monto || "0").replace(",", ".")) || 0,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(typeof err.detail === "string" ? err.detail : "Error");
      }
      toast.success("Tipo agregado");
      setNome("");
      setMonto("0");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const del = async (id) => {
    if (!window.confirm("¿Eliminar tipo?")) return;
    try {
      const res = await authFetch(`/sistema/tipos-gasto/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("No se pudo eliminar");
      toast.success("Eliminado");
      load();
    } catch {
      toast.error("Error");
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-heading text-2xl font-bold text-white">Tipos de gasto</h1>
      <p className="mt-1 text-sm text-slate-500">
        Si el monto fijo es mayor que 0, al elegir la categoría en Gastos se rellena solo.
      </p>

      {canCreate && (
        <form
          onSubmit={add}
          className="mt-6 flex flex-wrap items-end gap-2 rounded-xl border border-white/10 bg-gyg-panel-light/60 p-4"
        >
          <Input
            placeholder="Nombre"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="max-w-xs border-white/10 bg-gyg-panel text-white"
            required
          />
          <Input
            type="number"
            step="any"
            min={0}
            placeholder="Monto fijo (0 = libre)"
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
            className="w-44 border-white/10 bg-gyg-panel text-white"
          />
          <Button type="submit" className="bg-gyg-accent text-gyg-navy-dark">
            Agregar
          </Button>
        </form>
      )}

      <ul className="mt-8 space-y-2">
        {items.map((t) => (
          <li
            key={t.id}
            className="flex items-center justify-between rounded-lg border border-white/10 bg-gyg-panel-light/50 px-4 py-3"
          >
            <span className="text-slate-200">{t.nome}</span>
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-500">Fijo: {fmt(t.monto_fijo || 0)}</span>
              {canDelete && (
                <button type="button" className="text-sm text-red-400 hover:underline" onClick={() => del(t.id)}>
                  Eliminar
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TiposGastoPage;
