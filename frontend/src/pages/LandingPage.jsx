import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  IceCream,
  Cherry,
  MapPin,
  Clock,
  Phone,
  ChevronRight,
  Menu,
  X,
  Sparkles,
  Milk,
  Heart,
  MessageCircle,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const WA_E164 = process.env.REACT_APP_WHATSAPP_E164 || "595981000000";

const logoSrc = `${process.env.PUBLIC_URL || ""}/logo.png`;

/** Barra: solo el sello grande (el PNG ya trae “HELADOS G&G”). */
const LogoMarkNav = () => (
  <div
    className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-white/25 bg-black/15 shadow-xl ring-1 ring-black/30 sm:h-[3.35rem] sm:w-[3.35rem] md:h-[4.5rem] md:w-[4.5rem]"
    aria-label="Helados G&G"
  >
    <img
      src={logoSrc}
      alt=""
      width={180}
      height={180}
      decoding="async"
      className="h-full w-full object-cover"
    />
  </div>
);

/** Pie: logo destacado + texto legal (sin repetir el nombre encima del sello). */
const LogoMarkFooter = () => (
  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
    <div className="h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-full border border-white/15 shadow-lg sm:h-24 sm:w-24">
      <img src={logoSrc} alt="" width={192} height={192} decoding="async" className="h-full w-full object-cover" />
    </div>
    <p className="max-w-md font-body text-sm text-slate-500">
      © {new Date().getFullYear()} Helados G&G. Heladería artesanal — coffee e ice cream.
    </p>
  </div>
);

const LandingPage = () => {
  const navigate = useNavigate();
  const { user, logout, hasPerm } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const showUsuarios = user && (user.is_admin || hasPerm("usuarios", "view"));

  const stats = [
    { n: "100%", label: "Pasión artesanal" },
    { n: "20+", label: "Sabores y combinaciones" },
    { n: "PY", label: "Calidad local" },
    { n: "G&G", label: "Una sola marca, una familia" },
  ];

  const highlights = [
    {
      icon: <Milk className="h-9 w-9" />,
      title: "Ingredientes seleccionados",
      text: "Recetas balanceadas y materias primas pensadas para resaltar cada sabor.",
    },
    {
      icon: <Cherry className="h-9 w-9" />,
      title: "Textura cremosa",
      text: "Helados batidos con mimo: cremosos, consistentes y listos para compartir.",
    },
    {
      icon: <Heart className="h-9 w-9" />,
      title: "Atención cercana",
      text: "Un equipo que conoce a sus clientes y acompaña cada visita con buena energía.",
    },
  ];

  const flavors = [
    { name: "Clásicos", desc: "Vainilla, chocolate, frutilla y los sabores que nunca fallan." },
    { name: "Frutales", desc: "Más frescos, cítricos y tropicales para los días de calor." },
    { name: "Especiales", desc: "Ediciones y combinaciones para sorprender en cada temporada." },
    { name: "Cucuruchos y copas", desc: "Servidos con toppings, salsas y el toque dulce que prefieras." },
  ];

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMobileOpen(false);
  };

  const openWhatsApp = (text) => {
    const t = encodeURIComponent(text);
    window.open(`https://wa.me/${WA_E164}?text=${t}`, "_blank", "noopener,noreferrer");
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      toast.error("Completá al menos nombre y mensaje.");
      return;
    }
    const body = `Hola Helados G&G, soy ${form.name.trim()}.\n${form.message.trim()}${
      form.phone ? `\nTel: ${form.phone}` : ""
    }${form.email ? `\nEmail: ${form.email}` : ""}`;
    toast.success("Abrimos WhatsApp con tu mensaje.");
    openWhatsApp(body);
  };

  return (
    <div className="min-h-[100dvh] min-w-0 bg-gyg-panel text-slate-100">
      <nav className="fixed inset-x-0 top-0 z-50 glass-nav">
        <div className="mx-auto flex max-w-6xl min-w-0 items-center justify-between gap-2 px-3 py-2 sm:gap-3 sm:px-4 md:px-8 md:py-3">
          <button type="button" onClick={() => scrollTo("inicio")} className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-gyg-accent/60 rounded-full">
            <LogoMarkNav />
          </button>
          <div className="hidden items-center gap-8 md:flex">
            <button type="button" className="nav-link font-body text-slate-300 hover:text-white" onClick={() => scrollTo("inicio")}>
              Inicio
            </button>
            <button type="button" className="nav-link font-body text-slate-300 hover:text-white" onClick={() => scrollTo("nosotros")}>
              Nosotros
            </button>
            <button type="button" className="nav-link font-body text-slate-300 hover:text-white" onClick={() => scrollTo("sabores")}>
              Sabores
            </button>
            <button type="button" className="nav-link font-body text-slate-300 hover:text-white" onClick={() => scrollTo("visitanos")}>
              Visitanos
            </button>
            <button type="button" className="nav-link font-body text-slate-300 hover:text-white" onClick={() => scrollTo("contacto")}>
              Contacto
            </button>
            <Link
              to="/login"
              className="nav-link font-body text-sm font-medium text-gyg-cream hover:text-white"
            >
              Ingresar
            </Link>
            <Button
              type="button"
              onClick={() => openWhatsApp("Hola Helados G&G, quiero hacer un pedido / consulta.")}
              className="bg-gyg-accent text-gyg-navy-dark hover:bg-gyg-cream font-semibold shadow-md"
            >
              Pedir por WhatsApp
            </Button>
            {user && (
              <div className="flex items-center gap-3 border-l border-white/10 pl-6">
                <Link
                  to="/sistema"
                  className="text-sm font-medium text-gyg-accent hover:text-gyg-cream"
                >
                  Sistema
                </Link>
                {showUsuarios && (
                  <Link
                    to="/admin/usuarios"
                    className="text-sm font-medium text-gyg-cream hover:text-white"
                  >
                    Usuarios
                  </Link>
                )}
                <span className="max-w-[140px] truncate text-xs text-slate-400" title={user.email}>
                  {user.email}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  className="border-white/20 text-gyg-cream hover:bg-white/10"
                  onClick={() => {
                    logout();
                    navigate("/", { replace: true });
                  }}
                >
                  Salir
                </Button>
              </div>
            )}
          </div>
          <button
            type="button"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-white active:bg-white/10 md:hidden"
            aria-label="Abrir menú"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-h-[min(85dvh,calc(100dvh-3.5rem))] overflow-y-auto overscroll-y-contain border-t border-white/10 bg-gyg-panel-light/98 px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))] md:hidden"
          >
            <div className="flex flex-col gap-1 font-body">
              {["inicio", "nosotros", "sabores", "visitanos", "contacto"].map((id) => (
                <button
                  key={id}
                  type="button"
                  className="min-h-[44px] rounded-lg py-2 pl-1 text-left text-slate-200 active:bg-white/10 hover:bg-white/5"
                  onClick={() => scrollTo(id)}
                >
                  {id === "inicio" && "Inicio"}
                  {id === "nosotros" && "Nosotros"}
                  {id === "sabores" && "Sabores"}
                  {id === "visitanos" && "Visitanos"}
                  {id === "contacto" && "Contacto"}
                </button>
              ))}
              <Button
                type="button"
                className="mt-2 bg-gyg-accent text-gyg-navy-dark font-semibold"
                onClick={() => {
                  setMobileOpen(false);
                  openWhatsApp("Hola Helados G&G, quiero hacer un pedido / consulta.");
                }}
              >
                WhatsApp
              </Button>
              <Link
                to="/login"
                className="flex min-h-[44px] items-center rounded-lg py-2 text-gyg-cream active:bg-white/10 hover:bg-white/5"
                onClick={() => setMobileOpen(false)}
              >
                Ingresar
              </Link>
              {user && (
                <>
                  <Link
                    to="/sistema"
                    className="flex min-h-[44px] items-center rounded-lg py-2 text-gyg-accent active:bg-white/10 hover:bg-white/5"
                    onClick={() => setMobileOpen(false)}
                  >
                    Sistema
                  </Link>
                  {showUsuarios && (
                    <Link
                      to="/admin/usuarios"
                      className="flex min-h-[44px] items-center rounded-lg py-2 text-gyg-cream active:bg-white/10 hover:bg-white/5"
                      onClick={() => setMobileOpen(false)}
                    >
                      Usuarios
                    </Link>
                  )}
                  <button
                    type="button"
                    className="min-h-[44px] rounded-lg py-2 text-left text-slate-300 active:bg-white/10 hover:bg-white/5"
                    onClick={() => {
                      setMobileOpen(false);
                      logout();
                      navigate("/", { replace: true });
                    }}
                  >
                    Cerrar sesión ({user.email})
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </nav>

      <section
        id="inicio"
        className="relative flex min-h-[100dvh] items-center overflow-x-hidden overflow-y-visible pt-[max(5.5rem,calc(4.25rem+env(safe-area-inset-top,0px)))] pb-10 hero-glow sm:pt-28 md:min-h-screen md:pt-24 md:pb-0"
      >
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_-10%,rgba(212,175,55,0.14),transparent_55%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_40%,rgba(59,130,246,0.08),transparent_45%)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-gyg-panel via-gyg-panel/98 to-gyg-panel" />
        </div>
        <div className="relative mx-auto grid max-w-6xl gap-8 px-4 pb-12 sm:gap-10 sm:px-4 md:grid-cols-2 md:gap-12 md:px-8 md:pb-28">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="max-w-xl min-w-0"
          >
            <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-gyg-cream/15 bg-gyg-navy/35 px-3 py-2 sm:mb-5 sm:px-4">
              <Sparkles className="h-4 w-4 shrink-0 text-gyg-accent" />
              <span className="text-xs font-medium text-gyg-cream/90 sm:text-sm">Heladería artesanal</span>
            </div>
            <h1 className="font-heading text-[1.85rem] font-bold leading-[1.12] text-white sm:text-4xl sm:leading-[1.08] md:text-5xl lg:text-6xl">
              El helado que
              <span className="block gradient-text">se nota en cada cucharada</span>
            </h1>
            <p className="mt-5 max-w-lg font-body text-base leading-relaxed text-slate-400 sm:mt-6 sm:text-lg">
              En Helados G&G combinamos la identidad de nuestra marca con sabores honestos, buena textura y
              un ambiente pensado para disfrutar en familia o con amigos.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-stretch">
              <Button
                type="button"
                size="lg"
                onClick={() => scrollTo("sabores")}
                className="min-h-[48px] w-full bg-gyg-cream px-6 py-6 text-base font-bold text-gyg-navy-dark shadow-lg hover:bg-gyg-cream-muted sm:w-auto sm:px-8"
              >
                Ver propuesta
                <ChevronRight className="h-5 w-5" />
              </Button>
              <Button
                type="button"
                size="lg"
                variant="outline"
                onClick={() => scrollTo("contacto")}
                className="min-h-[48px] w-full border-gyg-cream/30 bg-transparent px-6 py-6 text-base text-gyg-cream hover:bg-gyg-cream/10 sm:w-auto sm:px-8"
              >
                Consultanos
              </Button>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.12, duration: 0.55 }}
            className="relative mt-6 flex justify-center md:mt-0 md:justify-end"
          >
            <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-gyg-accent/20 via-transparent to-gyg-accent-soft/15 blur-2xl sm:-inset-8" />
            <div className="relative flex w-full max-w-md flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-gyg-panel-light/30 shadow-2xl backdrop-blur-sm sm:rounded-3xl md:max-w-lg">
              <div className="flex min-h-[240px] flex-1 items-center justify-center px-4 py-8 sm:min-h-[280px] sm:px-6 sm:py-10 md:min-h-[420px] md:px-10 md:py-14">
                <img
                  src={logoSrc}
                  alt="Helados G&G — sello oficial"
                  width={512}
                  height={512}
                  decoding="async"
                  className="max-h-[min(42vh,340px)] w-auto max-w-full object-contain drop-shadow-[0_12px_48px_rgba(0,0,0,0.45)] sm:max-h-[min(50vh,400px)] md:max-h-[min(58vh,520px)]"
                />
              </div>
              <div className="border-t border-white/10 bg-gradient-to-t from-gyg-panel/95 to-transparent px-4 py-4 sm:px-6 sm:py-5">
                <div className="flex items-center gap-2 text-gyg-cream">
                  <Star className="h-5 w-5 shrink-0 fill-gyg-accent text-gyg-accent" />
                  <span className="font-heading text-base font-semibold sm:text-lg">Calidad y frescura</span>
                </div>
                <p className="mt-1 text-sm text-slate-400">
                  Coffee e ice cream — una sola heladería, toda la dedicación.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="border-y border-white/5 bg-gyg-panel-light py-10 sm:py-14">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 sm:gap-8 md:grid-cols-4 md:px-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="text-center"
            >
              <p className="font-heading text-2xl font-bold text-gyg-cream sm:text-3xl md:text-4xl">{s.n}</p>
              <p className="mt-1 font-body text-xs text-slate-400 sm:text-sm">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="nosotros" className="py-14 md:py-28">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <div className="grid gap-10 md:grid-cols-2 md:items-center md:gap-14">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-gyg-accent">Nosotros</p>
              <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl md:text-5xl">
                Una heladería, <span className="gradient-text-navy">toda la esencia G&G</span>
              </h2>
              <div className="section-divider my-6" />
              <p className="font-body text-base leading-relaxed text-slate-400 sm:text-lg">
                Nacimos para ofrecer helados con personalidad: el azul profundo y la crema cálida de nuestra
                identidad se reflejan también en cómo trabajamos: ordenados, cuidadosos y con ganas de
                sorprender.
              </p>
              <p className="mt-4 font-body text-base leading-relaxed text-slate-400 sm:text-lg">
                Si ya usás nuestro sistema interno de ventas, esta web es la vitrina pública: misma marca,
                mismo cuidado, distinta función: invitar al mundo a conocernos.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="grid gap-5"
            >
              {highlights.map((h) => (
                <div
                  key={h.title}
                  className="card-hover flex gap-3 rounded-2xl border border-white/10 bg-gyg-panel-light/80 p-4 sm:gap-4 sm:p-6"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gyg-navy/50 text-gyg-accent">
                    {h.icon}
                  </div>
                  <div>
                    <h3 className="font-heading text-lg font-semibold text-white">{h.title}</h3>
                    <p className="mt-1 font-body text-sm leading-relaxed text-slate-400">{h.text}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      <section id="sabores" className="border-t border-white/5 bg-gyg-panel-light py-14 md:py-28">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mx-auto mb-12 max-w-2xl text-center"
          >
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-gyg-accent-soft">Sabores</p>
            <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl md:text-5xl">Propuesta en copa y cucurucho</h2>
            <div className="section-divider mx-auto my-5" />
            <p className="font-body text-slate-400">
              Estas líneas son orientativas; podés ajustar textos y listas cuando definamos carta y precios.
            </p>
          </motion.div>
          <div className="grid gap-6 sm:grid-cols-2">
            {flavors.map((f, i) => (
              <motion.div
                key={f.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="card-hover group relative overflow-hidden rounded-2xl border border-white/10 bg-gyg-panel p-5 sm:p-8"
              >
                <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-gyg-accent/10 blur-2xl transition group-hover:bg-gyg-accent/20" />
                <IceCream className="relative mb-4 h-10 w-10 text-gyg-accent" />
                <h3 className="relative font-heading text-xl font-semibold text-white">{f.name}</h3>
                <p className="relative mt-2 font-body text-slate-400">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="visitanos" className="py-14 md:py-28">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <div className="grid gap-10 md:grid-cols-2 md:items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="rounded-2xl border border-white/10 bg-gyg-panel-light p-6 sm:rounded-3xl sm:p-8 md:p-10"
            >
              <h2 className="font-heading text-xl font-bold text-white sm:text-2xl md:text-3xl">Visitanos</h2>
              <div className="section-divider my-5" />
              <ul className="space-y-6 font-body text-slate-300">
                <li className="flex gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gyg-navy/50 text-gyg-cream">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">Dirección</p>
                    <p className="text-slate-400">Actualizá aquí la dirección y ciudad de tu local.</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gyg-navy/50 text-gyg-cream">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">Horarios</p>
                    <p className="text-slate-400">Ej.: Lun–Dom 10:00–22:00 (personalizable).</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gyg-navy/50 text-gyg-cream">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">WhatsApp</p>
                    <p className="text-slate-400">Mismo número configurado para el botón flotante.</p>
                  </div>
                </li>
              </ul>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="overflow-hidden rounded-3xl border border-white/10"
            >
              <iframe
                title="Mapa del local"
                className="h-full min-h-[200px] w-full bg-gyg-panel sm:min-h-[260px] md:min-h-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src="https://www.openstreetmap.org/export/embed.html?bbox=-57.75,-25.35,-57.55,-25.15&layer=mapnik"
              />
              <p className="bg-gyg-panel px-4 py-2 text-center text-xs text-slate-500">
                Reemplazá el iframe por Google Maps embebido con la ubicación exacta de tu heladería.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      <section
        id="contacto"
        className="border-t border-white/5 bg-gyg-panel-light py-14 pb-[max(4rem,env(safe-area-inset-bottom,0px)+2.5rem)] md:py-28 md:pb-28"
      >
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:gap-12 md:grid-cols-2 md:px-8">
          <motion.div initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-gyg-accent">Contacto</p>
            <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl md:text-4xl">¿Evento, pedido o consulta?</h2>
            <div className="section-divider my-5" />
            <p className="font-body text-slate-400">
              Escribinos por el formulario: armamos el mensaje y te llevamos directo a WhatsApp. También podés
              usar el botón verde flotante.
            </p>
            <Button
              type="button"
              className="mt-6 bg-gyg-accent text-gyg-navy-dark hover:bg-gyg-cream font-semibold"
              onClick={() => openWhatsApp("Hola Helados G&G, quiero consultar por pedidos / eventos.")}
            >
              Abrir WhatsApp ahora
            </Button>
          </motion.div>
          <motion.form
            initial={{ opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            onSubmit={onSubmit}
            className="rounded-2xl border border-white/10 bg-gyg-panel p-5 sm:p-8"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-slate-400">Nombre *</label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="border-white/10 bg-gyg-panel-light text-white placeholder:text-slate-600 form-input"
                  placeholder="Tu nombre"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Email</label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="border-white/10 bg-gyg-panel-light text-white placeholder:text-slate-600 form-input"
                  placeholder="opcional"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Teléfono</label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="border-white/10 bg-gyg-panel-light text-white placeholder:text-slate-600 form-input"
                  placeholder="0981…"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-slate-400">Mensaje *</label>
                <Textarea
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="border-white/10 bg-gyg-panel-light text-white placeholder:text-slate-600 form-input resize-none"
                  placeholder="Contanos qué necesitás…"
                  required
                />
              </div>
            </div>
            <Button
              type="submit"
              className="mt-6 w-full bg-gradient-to-r from-gyg-navy to-gyg-navy-light py-6 text-base font-bold text-white hover:opacity-95"
            >
              Enviar por WhatsApp
            </Button>
          </motion.form>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-gyg-panel py-10 pb-[max(2.5rem,env(safe-area-inset-bottom,0px)+1.5rem)] md:py-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 md:flex-row md:items-start md:justify-between md:gap-8 md:px-8">
          <LogoMarkFooter />
        </div>
      </footer>

      <a
        href={`https://wa.me/${WA_E164}`}
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-float"
        aria-label="WhatsApp"
      >
        <MessageCircle className="h-7 w-7 text-white" fill="white" />
      </a>
    </div>
  );
};

export default LandingPage;
