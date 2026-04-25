import React, { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { IceCream, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const LoginPage = () => {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const safeNext = () => {
    const raw = searchParams.get("next") || "";
    if (!raw.startsWith("/") || raw.startsWith("//")) return "/sistema";
    return raw;
  };

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-gyg-panel px-4 text-gyg-cream">
        Cargando…
      </div>
    );
  }

  if (user) {
    return <Navigate to={safeNext()} replace />;
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(email.trim(), password);
      toast.success("Sesión iniciada");
      navigate(safeNext(), { replace: true });
    } catch (err) {
      toast.error(err.message || "No se pudo iniciar sesión");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-gyg-panel px-4 py-8 pb-[max(2rem,env(safe-area-inset-bottom,0px)+1rem)] pt-[max(2rem,env(safe-area-inset-top,0px)+1rem)] hero-glow sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-2xl border border-white/10 bg-gyg-panel-light/90 p-8 shadow-2xl backdrop-blur"
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gyg-navy/60 text-gyg-accent">
            <IceCream className="h-7 w-7" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-bold text-white">Helados G&G</h1>
            <p className="text-sm text-slate-400">Acceso al sistema interno (ventas y gastos)</p>
          </div>
        </div>
        <p className="mb-4 text-center text-xs text-slate-500">
          <Link to="/" className="text-gyg-accent hover:underline">
            Volver al sitio público
          </Link>
        </p>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs text-slate-400">Email</label>
            <Input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border-white/10 bg-gyg-panel text-white placeholder:text-slate-600"
              placeholder="correo@ejemplo.com"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Contraseña</label>
            <Input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border-white/10 bg-gyg-panel text-white placeholder:text-slate-600"
              placeholder="••••••••"
              required
            />
          </div>
          <Button
            type="submit"
            disabled={busy}
            className="w-full bg-gyg-accent py-6 text-base font-bold text-gyg-navy-dark hover:bg-gyg-cream"
          >
            <LogIn className="h-5 w-5" />
            {busy ? "Ingresando…" : "Ingresar"}
          </Button>
        </form>
      </motion.div>
    </div>
  );
};

export default LoginPage;
