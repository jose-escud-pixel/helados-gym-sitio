import React from "react";
import { Link } from "react-router-dom";
import { BarChart3, Receipt, ShoppingCart } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const SistemaHome = () => {
  const { user } = useAuth();

  const cards = [
    { to: "/sistema/ventas", title: "Ventas", desc: "Registrar pedidos del día.", icon: ShoppingCart },
    { to: "/sistema/gastos", title: "Gastos", desc: "Registrar gastos y categorías.", icon: Receipt },
    { to: "/sistema/resumen", title: "Resumen", desc: "Totales y movimientos por fechas.", icon: BarChart3 },
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-heading text-2xl font-bold text-white md:text-3xl">Bienvenido</h1>
      <p className="mt-2 font-body text-slate-400">
        {user?.full_name || user?.email} — ¿Qué vamos a registrar hoy?
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {cards.map(({ to, title, desc, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="rounded-2xl border border-white/10 bg-gyg-panel-light/80 p-5 transition hover:border-gyg-accent/40 hover:bg-gyg-panel-light"
          >
            <Icon className="mb-3 h-8 w-8 text-gyg-accent" />
            <h2 className="font-heading text-lg font-semibold text-white">{title}</h2>
            <p className="mt-1 text-sm text-slate-500">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default SistemaHome;
