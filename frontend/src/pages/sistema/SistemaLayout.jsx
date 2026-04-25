import React from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Home,
  LogOut,
  Menu,
  Package,
  Receipt,
  ShoppingCart,
  Tag,
  Users,
  Globe,
  ShieldCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

const navCls = ({ isActive }) =>
  `flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition active:bg-white/15 ${
    isActive ? "bg-white/10 text-gyg-cream" : "text-slate-400 hover:bg-white/5 hover:text-white"
  }`;

const logoSrc = `${process.env.PUBLIC_URL || ""}/logo.png`;

const SistemaLayout = () => {
  const { user, logout, hasPerm } = useAuth();
  const navigate = useNavigate();
  const canResumen = hasPerm("sistema_resumen", "view");
  const canVentas = hasPerm("sistema_ventas", "view") || hasPerm("sistema_ventas", "create");
  const canGastos = hasPerm("sistema_gastos", "view") || hasPerm("sistema_gastos", "create");
  const canProductos = hasPerm("sistema_productos", "view");
  const canTipos = hasPerm("sistema_tipos_gasto", "view");
  const canAuditoria = hasPerm("auditoria", "view");
  const showUsuarios = hasPerm("usuarios", "view");
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const closeDrawer = React.useCallback(() => setDrawerOpen(false), []);

  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => {
      if (mq.matches) setDrawerOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  React.useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-gyg-panel text-slate-100 md:flex-row">
      <header className="sticky top-0 z-30 flex h-[calc(3.5rem+env(safe-area-inset-top,0px))] shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-gyg-navy-dark/95 px-3 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md md:hidden">
        <button
          type="button"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-white active:bg-white/10"
          aria-label="Abrir menú"
          onClick={() => setDrawerOpen(true)}
        >
          <Menu className="h-6 w-6" />
        </button>
        <span className="min-w-0 truncate font-heading text-sm font-semibold text-gyg-cream">
          Sistema ·{" "}
          <span className="text-gyg-accent">G&G</span>
        </span>
        <div className="w-11 shrink-0" aria-hidden />
      </header>

      {drawerOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/55 md:hidden"
          aria-label="Cerrar menú"
          onClick={closeDrawer}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(17.75rem,90vw)] flex-col overflow-y-auto overscroll-contain border-r border-white/10 bg-gyg-navy-dark/98 p-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))] shadow-2xl backdrop-blur-md transition-transform duration-200 ease-out md:relative md:z-auto md:h-auto md:min-h-[100dvh] md:w-60 md:max-w-none md:translate-x-0 md:bg-gyg-navy-dark/90 md:shadow-none ${
          drawerOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3 md:hidden">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500">Menú</span>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-300 active:bg-white/10"
            aria-label="Cerrar menú"
            onClick={closeDrawer}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-6 flex items-center gap-3 border-b border-white/10 pb-5">
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-white/20 bg-black/20 shadow-md">
            <img
              src={logoSrc}
              alt=""
              width={96}
              height={96}
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="font-heading text-base font-semibold tracking-tight text-gyg-cream">Sistema</p>
            <p className="truncate text-[11px] text-slate-500">Helados G&G</p>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-0.5">
          <NavLink to="/sistema" end className={navCls} onClick={closeDrawer}>
            <Home className="h-4 w-4 shrink-0" />
            Inicio
          </NavLink>
          {canResumen && (
            <NavLink to="/sistema/resumen" className={navCls} onClick={closeDrawer}>
              <BarChart3 className="h-4 w-4 shrink-0" />
              Resumen
            </NavLink>
          )}
          {canVentas && (
            <NavLink to="/sistema/ventas" className={navCls} onClick={closeDrawer}>
              <ShoppingCart className="h-4 w-4 shrink-0" />
              Ventas
            </NavLink>
          )}
          {canGastos && (
            <NavLink to="/sistema/gastos" className={navCls} onClick={closeDrawer}>
              <Receipt className="h-4 w-4 shrink-0" />
              Gastos
            </NavLink>
          )}
          {(canProductos || canTipos || canAuditoria) && (
            <>
              <hr className="my-2 border-white/10" />
              {canProductos && (
                <NavLink to="/sistema/admin/productos" className={navCls} onClick={closeDrawer}>
                  <Package className="h-4 w-4 shrink-0" />
                  Productos
                </NavLink>
              )}
              {canTipos && (
                <NavLink to="/sistema/admin/tipos-gasto" className={navCls} onClick={closeDrawer}>
                  <Tag className="h-4 w-4 shrink-0" />
                  Tipos de gasto
                </NavLink>
              )}
              {canAuditoria && (
                <NavLink to="/sistema/auditoria" className={navCls} onClick={closeDrawer}>
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  Auditoría
                </NavLink>
              )}
            </>
          )}
        </nav>
        <div className="mt-6 space-y-2 border-t border-white/10 pt-4">
          {showUsuarios && (
            <Link
              to="/admin/usuarios"
              className="flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 active:bg-white/10 hover:bg-white/5 hover:text-white"
              onClick={closeDrawer}
            >
              <Users className="h-4 w-4 shrink-0" />
              Usuarios del portal
            </Link>
          )}
          <Link
            to="/"
            className="flex min-h-[44px] items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 active:bg-white/10 hover:bg-white/5 hover:text-white"
            onClick={closeDrawer}
          >
            <Globe className="h-4 w-4 shrink-0" />
            Sitio público
          </Link>
          <p className="truncate px-1 text-[10px] text-slate-600" title={user?.email}>
            {user?.email}
          </p>
          <Button
            type="button"
            variant="outline"
            className="min-h-[44px] w-full border-white/15 text-gyg-cream hover:bg-white/10"
            onClick={() => {
              closeDrawer();
              logout();
              navigate("/login", { replace: true });
            }}
          >
            <LogOut className="h-4 w-4" />
            Salir
          </Button>
        </div>
      </aside>

      <main className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-4 pb-[max(5rem,env(safe-area-inset-bottom,0px)+1rem)] md:p-10 md:pb-10">
        <Outlet />
      </main>
    </div>
  );
};

export default SistemaLayout;
