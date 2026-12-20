// Utilidades compartidas: llamadas a la API (Fetch), manejo del token JWT y navegación.
const API = '/api';
const TOKEN_KEY = 'jwt_token'; // solo se guarda el token; nunca la contraseña

const Auth = {
  get token() { return localStorage.getItem(TOKEN_KEY); },
  save(token) { localStorage.setItem(TOKEN_KEY, token); },
  clear() { localStorage.removeItem(TOKEN_KEY); },
  get logged() { return !!this.token; },
};

/** Fetch contra la API. Con auth:true agrega "Authorization: Bearer <token>". */
async function api(path, { method = 'GET', body = null, form = null, auth = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (auth && Auth.token) headers.Authorization = 'Bearer ' + Auth.token;

  let payload;
  if (form) {
    payload = form; // FormData (el navegador define el Content-Type)
  } else if (body) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const res = await fetch(API + path, { method, headers, body: payload });
  let data = null;
  try { data = await res.json(); } catch (e) { /* respuesta sin cuerpo */ }

  if (!res.ok) {
    // Token inválido o expirado en una ruta protegida: se cierra la sesión local
    if (res.status === 401 && auth) {
      Auth.clear();
      if (!location.pathname.endsWith('login.html')) location.href = 'login.html?expirada=1';
    }
    const err = new Error((data && data.message) || 'Error ' + res.status);
    err.status = res.status;
    err.errors = (data && data.errors) || null;
    throw err;
  }
  return data;
}

/** Escapa texto antes de insertarlo como HTML (evita XSS). */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

/** Foto del perfil o, si no hay, un avatar con las iniciales. */
function avatar(p) {
  if (p.foto) return esc(p.foto);
  const ini = (p.nombre_completo || '?').split(/\s+/).filter(Boolean).slice(0, 2)
    .map((w) => w[0].toUpperCase()).join('').replace(/[<>&]/g, '');
  const tonos = [222, 200, 160, 262, 340];
  const h = tonos[(p.id || 0) % tonos.length];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='hsl(${h},55%,38%)'/><text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' font-family='Georgia,serif' font-size='84' fill='white'>${ini}</text></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

async function logout() {
  try { await api('/logout', { method: 'POST', auth: true }); } catch (e) { /* igual se limpia */ }
  Auth.clear();
  location.href = 'index.html';
}

/** Dibuja la barra de navegación según el estado de autenticación. */
function renderNav(activa) {
  const el = document.getElementById('nav');
  if (!el) return;
  const cur = (k) => (activa === k ? ' aria-current="page"' : '');
  el.className = 'site-header';
  el.innerHTML = `<div class="wrap">
    <a class="brand" href="index.html">CV Digital</a>
    <nav class="nav" aria-label="Principal">
      <a href="index.html"${cur('inicio')}>Inicio</a>
      ${Auth.logged
        ? `<a href="admin.html"${cur('admin')}>Mi panel</a><button type="button" id="btn-salir">Cerrar sesión</button>`
        : `<a href="login.html"${cur('login')}>Iniciar sesión</a>`}
    </nav></div>`;
  const salir = document.getElementById('btn-salir');
  if (salir) salir.addEventListener('click', logout);
}

/** Convierte los errores de validación de Laravel en un texto legible. */
function textoError(err) {
  if (err.errors) return Object.values(err.errors).flat().join(' ');
  return err.message;
}
