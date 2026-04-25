import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import LandingPage from "@/pages/LandingPage";
import LoginPage from "@/pages/LoginPage";
import UsuariosPage from "@/pages/admin/UsuariosPage";
import SistemaLayout from "@/pages/sistema/SistemaLayout";
import SistemaHome from "@/pages/sistema/SistemaHome";
import ResumenPage from "@/pages/sistema/ResumenPage";
import VentasPage from "@/pages/sistema/VentasPage";
import GastosPage from "@/pages/sistema/GastosPage";
import ProductosAdminPage from "@/pages/sistema/admin/ProductosAdminPage";
import TiposGastoPage from "@/pages/sistema/admin/TiposGastoPage";
import AuditoriaPage from "@/pages/sistema/AuditoriaPage";

const basename = (process.env.PUBLIC_URL || "").replace(/\/$/, "");

function ProtectedLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gyg-panel text-gyg-cream">
        Cargando…
      </div>
    );
  }

  if (!user) {
    const next = encodeURIComponent(`${location.pathname}${location.search || ""}`);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  return <Outlet />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<LandingPage />} />
      <Route element={<ProtectedLayout />}>
        <Route path="/sistema" element={<SistemaLayout />}>
          <Route index element={<SistemaHome />} />
          <Route path="resumen" element={<ResumenPage />} />
          <Route path="ventas" element={<VentasPage />} />
          <Route path="gastos" element={<GastosPage />} />
          <Route path="admin/productos" element={<ProductosAdminPage />} />
          <Route path="admin/tipos-gasto" element={<TiposGastoPage />} />
          <Route path="auditoria" element={<AuditoriaPage />} />
        </Route>
        <Route path="/admin/usuarios" element={<UsuariosPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <div className="App min-h-screen bg-gyg-panel">
      <Toaster position="top-right" theme="dark" richColors closeButton />
      <AuthProvider>
        <BrowserRouter basename={basename}>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}

export default App;
