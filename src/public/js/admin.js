// Panel de administración: cada integrante edita solo su propio currículum.
// Todas las llamadas llevan el JWT en "Authorization: Bearer"; el Back-End valida la propiedad.
const NIVELES = ['Básico', 'Intermedio', 'Avanzado'];

const RECURSOS = {
  formaciones: {
    titulo: 'Formación', singular: 'formación',
    campos: [
      { n: 'titulo', l: 'Título', t: 'text', req: 1 },
      { n: 'institucion', l: 'Institución', t: 'text', req: 1 },
      { n: 'anio_inicio', l: 'Año de inicio', t: 'number' },
      { n: 'anio_fin', l: 'Año de término', t: 'number' },
      { n: 'descripcion', l: 'Descripción', t: 'textarea' },
    ],
    resumen: (i) => [i.titulo, [i.institucion, i.anio_inicio].filter(Boolean).join(' · ')],
  },
  cursos: {
    titulo: 'Cursos', singular: 'curso',
    campos: [
      { n: 'nombre', l: 'Nombre del curso', t: 'text', req: 1 },
      { n: 'institucion', l: 'Institución', t: 'text' },
      { n: 'anio', l: 'Año', t: 'number' },
    ],
    resumen: (i) => [i.nombre, [i.institucion, i.anio].filter(Boolean).join(' · ')],
  },
  habilidades: {
    titulo: 'Habilidades', singular: 'habilidad',
    campos: [
      { n: 'nombre', l: 'Habilidad', t: 'text', req: 1 },
      { n: 'nivel', l: 'Nivel', t: 'select', op: NIVELES },
    ],
    resumen: (i) => [i.nombre, i.nivel || ''],
  },
  experiencias: {
    titulo: 'Experiencia', singular: 'experiencia',
    campos: [
      { n: 'cargo', l: 'Cargo', t: 'text', req: 1 },
      { n: 'empresa', l: 'Empresa', t: 'text', req: 1 },
      { n: 'fecha_inicio', l: 'Fecha de inicio', t: 'date', req: 1 },
      { n: 'fecha_fin', l: 'Fecha de término (vacío si continúa)', t: 'date' },
      { n: 'descripcion', l: 'Descripción', t: 'textarea' },
    ],
    resumen: (i) => [`${i.cargo} — ${i.empresa}`, `${i.fecha_inicio} → ${i.fecha_fin || 'Actualidad'}`],
  },
  proyectos: {
    titulo: 'Proyectos', singular: 'proyecto',
    campos: [
      { n: 'titulo', l: 'Título', t: 'text', req: 1 },
      { n: 'descripcion', l: 'Descripción', t: 'textarea' },
      { n: 'url', l: 'Enlace (https://…)', t: 'url' },
      { n: 'tecnologias', l: 'Tecnologías', t: 'text' },
    ],
    resumen: (i) => [i.titulo, i.tecnologias || ''],
  },
};

const msg = document.getElementById('msg');
const panel = document.getElementById('panel');
const tabs = document.getElementById('tabs');
let perfil = null;
let tab = 'perfil';
let editando = null; // id del elemento en edición (null = crear)

const aviso = (texto, tipo = 'ok') => { msg.className = 'msg ' + tipo; msg.textContent = texto; };

function campoHtml(c, valor) {
  const v = valor ?? '';
  const req = c.req ? 'required' : '';
  if (c.t === 'textarea') return `<label>${esc(c.l)}<textarea name="${c.n}" rows="4" ${req}>${esc(v)}</textarea></label>`;
  if (c.t === 'select') {
    return `<label>${esc(c.l)}<select name="${c.n}"><option value="">—</option>${c.op.map((o) => `<option${o === v ? ' selected' : ''}>${o}</option>`).join('')}</select></label>`;
  }
  const extra = c.t === 'number' ? ' min="1950" max="2100"' : '';
  return `<label>${esc(c.l)}<input type="${c.t}" name="${c.n}" value="${esc(v)}" ${req}${extra}></label>`;
}

/** Lee un formulario y manda '' como null. */
function datosForm(form) {
  const o = Object.fromEntries(new FormData(form));
  Object.keys(o).forEach((k) => { if (o[k] === '') o[k] = null; });
  return o;
}

async function cargarPerfil() {
  const { data } = await api('/perfiles/' + perfil.id);
  perfil = data;
}

function dibujarTabs() {
  const items = [['perfil', 'Mi perfil'], ...Object.entries(RECURSOS).map(([k, r]) => [k, r.titulo])];
  tabs.innerHTML = items.map(([k, t]) =>
    `<button type="button" role="tab" data-tab="${k}" aria-selected="${k === tab}">${t}</button>`).join('');
  tabs.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    tab = b.dataset.tab; editando = null; msg.className = 'msg'; msg.textContent = '';
    dibujar();
  }));
}

function dibujarPerfil() {
  panel.innerHTML = `<div class="panel-grid">
    <form id="f-perfil" class="tarjeta">
      <h2>Datos principales</h2>
      ${campoHtml({ n: 'nombre_completo', l: 'Nombre completo', t: 'text', req: 1 }, perfil.nombre_completo)}
      ${campoHtml({ n: 'titulo', l: 'Título profesional', t: 'text' }, perfil.titulo)}
      ${campoHtml({ n: 'descripcion', l: 'Presentación profesional', t: 'textarea' }, perfil.descripcion)}
      <button class="boton" type="submit">Guardar cambios</button>
    </form>
    <form id="f-foto" class="tarjeta">
      <h2>Fotografía</h2>
      <img src="${avatar(perfil)}" alt="Foto actual" style="width:160px;height:160px;object-fit:cover;margin-bottom:1rem">
      <label>Subir nueva foto (JPG, PNG o WebP, máx. 2 MB)<input type="file" name="foto" accept="image/png,image/jpeg,image/webp" required></label>
      <button class="boton" type="submit">Subir foto</button>
    </form></div>`;

  document.getElementById('f-perfil').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try {
      await api('/perfiles/' + perfil.id, { method: 'PUT', body: datosForm(ev.target), auth: true });
      await cargarPerfil(); aviso('Perfil actualizado.'); dibujar();
    } catch (e) { aviso(textoError(e), 'error'); }
  });
  document.getElementById('f-foto').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try {
      await api(`/perfiles/${perfil.id}/foto`, { method: 'POST', form: new FormData(ev.target), auth: true });
      await cargarPerfil(); aviso('Foto actualizada.'); dibujar();
    } catch (e) { aviso(textoError(e), 'error'); }
  });
}

function dibujarRecurso() {
  const r = RECURSOS[tab];
  const items = perfil[tab];
  const actual = items.find((i) => i.id === editando) || {};

  panel.innerHTML = `<div class="panel-grid">
    <div>
      <h2>${r.titulo}</h2>
      ${items.length ? `<ul class="lista">${items.map((i) => { const [a, b] = r.resumen(i); return `<li>
        <div><strong>${esc(a)}</strong><small>${esc(b)}</small></div>
        <div class="acciones">
          <button type="button" class="boton sec chico" data-editar="${i.id}">Editar</button>
          <button type="button" class="boton peligro chico" data-borrar="${i.id}">Eliminar</button>
        </div></li>`; }).join('')}</ul>` : `<p class="vacio">Aún no hay ${r.titulo.toLowerCase()}. Agrega la primera con el formulario.</p>`}
    </div>
    <form id="f-rec" class="tarjeta">
      <h2>${editando ? 'Editar ' : 'Agregar '}${r.singular}</h2>
      ${r.campos.map((c) => campoHtml(c, actual[c.n])).join('')}
      <button class="boton" type="submit">${editando ? 'Guardar cambios' : 'Agregar ' + r.singular}</button>
      ${editando ? '<button class="boton sec" type="button" id="cancelar">Cancelar</button>' : ''}
    </form></div>`;

  panel.querySelectorAll('[data-editar]').forEach((b) => b.addEventListener('click', () => {
    editando = Number(b.dataset.editar); msg.className = 'msg'; msg.textContent = ''; dibujarRecurso();
  }));
  panel.querySelectorAll('[data-borrar]').forEach((b) => b.addEventListener('click', async () => {
    if (!confirm('¿Eliminar este elemento? Esta acción no se puede deshacer.')) return;
    try {
      await api(`/${tab}/${b.dataset.borrar}`, { method: 'DELETE', auth: true });
      await cargarPerfil(); editando = null; aviso('Eliminado correctamente.'); dibujarRecurso();
    } catch (e) { aviso(textoError(e), 'error'); }
  }));
  const cancelar = document.getElementById('cancelar');
  if (cancelar) cancelar.addEventListener('click', () => { editando = null; dibujarRecurso(); });

  document.getElementById('f-rec').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const body = datosForm(ev.target);
    try {
      if (editando) await api(`/${tab}/${editando}`, { method: 'PUT', body, auth: true });
      else await api('/' + tab, { method: 'POST', body, auth: true });
      await cargarPerfil();
      aviso(editando ? 'Cambios guardados.' : 'Agregado correctamente.');
      editando = null; dibujarRecurso();
    } catch (e) { aviso(textoError(e), 'error'); }
  });
}

function dibujar() {
  dibujarTabs();
  if (tab === 'perfil') dibujarPerfil(); else dibujarRecurso();
}

(async () => {
  renderNav('admin');
  // Acceso a la administración solo con sesión iniciada
  if (!Auth.logged) { location.href = 'login.html'; return; }
  try {
    const { data: user } = await api('/me', { auth: true });
    if (!user.perfil) { aviso('Tu usuario no tiene un perfil asociado.', 'error'); return; }
    perfil = user.perfil;
    document.getElementById('quien').textContent = 'Sesión iniciada como ' + user.email;
    document.getElementById('ver-publico').href = 'perfil.html?id=' + perfil.id;
    await cargarPerfil();
    dibujar();
  } catch (e) {
    aviso(textoError(e), 'error');
  }
})();
