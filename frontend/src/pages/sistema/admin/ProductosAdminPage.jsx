import React from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";

const fmt = (n) =>
  new Intl.NumberFormat("es-PY", { maximumFractionDigits: 0 }).format(Number(n) || 0);

const ProductosAdminPage = () => {
  const { authFetch, user, hasPerm } = useAuth();
  const [items, setItems] = React.useState([]);
  const [nome, setNome] = React.useState("");
  const [preco, setPreco] = React.useState("");
  const [editId, setEditId] = React.useState(null);
  const [editNome, setEditNome] = React.useState("");
  const [editPreco, setEditPreco] = React.useState("");

  const load = React.useCallback(async () => {
    try {
      const res = await authFetch("/sistema/productos");
      if (!res.ok) throw new Error(res.status === 503 ? "MongoDB no configurado." : "Error");
      setItems(await res.json());
    } catch (e) {
      toast.error(e.message);
    }
  }, [authFetch]);

  const canView = hasPerm("sistema_productos", "view");
  const canCreate = hasPerm("sistema_productos", "create");
  const canEdit = hasPerm("sistema_productos", "edit");
  const canDelete = hasPerm("sistema_productos", "delete");

  React.useEffect(() => {
    if (canView || canCreate || canEdit || canDelete) load();
  }, [load, canView, canCreate, canEdit, canDelete]);

  const add = async (e) => {
    e.preventDefault();
    try {
      const res = await authFetch("/sistema/productos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: nome.trim(), preco: parseFloat(String(preco).replace(",", ".")) }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(typeof err.detail === "string" ? err.detail : "Error");
      }
      toast.success("Producto agregado");
      setNome("");
      setPreco("");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const startEdit = (p) => {
    setEditId(p.id);
    setEditNome(p.nome);
    setEditPreco(String(p.preco));
  };

  const saveEdit = async () => {
    try {
      const res = await authFetch(`/sistema/productos/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: editNome.trim(),
          preco: parseFloat(String(editPreco).replace(",", ".")),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(typeof err.detail === "string" ? err.detail : "Error");
      }
      toast.success("Guardado");
      setEditId(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const del = async (id) => {
    if (!window.confirm("¿Eliminar producto?")) return;
    try {
      const res = await authFetch(`/sistema/productos/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("No se pudo eliminar");
      toast.success("Eliminado");
      load();
    } catch {
      toast.error("Error al eliminar");
    }
  };

  if (!(canView || canCreate || canEdit || canDelete)) {
    return <Navigate to="/sistema" replace />;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-heading text-2xl font-bold text-white">Productos</h1>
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
          placeholder="Precio Gs"
          value={preco}
          onChange={(e) => setPreco(e.target.value)}
          className="w-36 border-white/10 bg-gyg-panel text-white"
          required
        />
        <Button type="submit" className="bg-gyg-accent text-gyg-navy-dark">
          Agregar
        </Button>
      </form>
      )}
      <div className="mt-8 overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-xs text-slate-500">
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Precio</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className="border-b border-white/5">
                {canEdit && editId === p.id ? (
                  <>
                    <td className="px-4 py-2">
                      <Input
                        value={editNome}
                        onChange={(e) => setEditNome(e.target.value)}
                        className="border-white/10 bg-gyg-panel text-white"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <Input
                        type="number"
                        step="any"
                        value={editPreco}
                        onChange={(e) => setEditPreco(e.target.value)}
                        className="w-32 border-white/10 bg-gyg-panel text-white"
                      />
                    </td>
                    <td className="px-4 py-2 text-right space-x-2">
                      <button type="button" className="text-emerald-400 hover:underline" onClick={saveEdit}>
                        OK
                      </button>
                      <button
                        type="button"
                        className="text-slate-500 hover:underline"
                        onClick={() => setEditId(null)}
                      >
                        Cancelar
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-2 text-slate-200">{p.nome}</td>
                    <td className="px-4 py-2 text-slate-400">{fmt(p.preco)}</td>
                    <td className="px-4 py-2 text-right space-x-2">
                      {canEdit && (
                      <button type="button" className="text-gyg-accent hover:underline" onClick={() => startEdit(p)}>
                        Editar
                      </button>
                      )}
                      {canDelete && (
                      <button type="button" className="text-red-400 hover:underline" onClick={() => del(p.id)}>
                        Eliminar
                      </button>
                      )}
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductosAdminPage;
