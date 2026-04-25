/** Base URL de la API (sin barra final). Ej. prod: /helados-gyg/api  dev: http://127.0.0.1:8006/api */
export function getApiBase() {
  const raw = process.env.REACT_APP_API_BASE || "";
  return raw.replace(/\/$/, "");
}

/** Path que empieza con /, ej. /auth/login → base + /auth/login */
export function apiUrl(path) {
  const p = path.startsWith("/") ? path : `/${path}`;
  const base = getApiBase();
  if (!base) return p;
  return `${base}${p}`;
}
