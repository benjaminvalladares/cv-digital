renderNav('login');
if (Auth.logged) location.href = 'admin.html';

const msg = document.getElementById('msg');
if (new URLSearchParams(location.search).has('expirada')) {
  msg.className = 'msg error';
  msg.textContent = 'Tu sesión expiró o ya no es válida. Vuelve a iniciar sesión.';
}

document.getElementById('form-login').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const btn = document.getElementById('btn');
  const { email, password } = Object.fromEntries(new FormData(ev.target));
  btn.disabled = true;
  msg.className = 'msg';
  msg.textContent = '';
  try {
    const data = await api('/login', { method: 'POST', body: { email, password } });
    Auth.save(data.access_token); // se guarda solo el token en localStorage
    location.href = 'admin.html';
  } catch (e) {
    msg.className = 'msg error';
    msg.textContent = e.status === 401 ? 'Correo o contraseña incorrectos.' : textoError(e);
    btn.disabled = false;
  }
});
