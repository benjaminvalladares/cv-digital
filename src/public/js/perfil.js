(async () => {
  renderNav('');
  const id = new URLSearchParams(location.search).get('id');
  const cont = document.getElementById('contenido');
  if (!id) { cont.innerHTML = '<p class="msg error">Falta indicar el perfil. <a href="index.html">Volver al inicio</a></p>'; return; }

  const mes = (d) => (d ? d.slice(5, 7) + '/' + d.slice(0, 4) : '');
  const sec = (titulo, html) => `<section class="seccion"><h2>${titulo}</h2><div>${html}</div></section>`;
  const vacio = '<p class="vacio">Sin información registrada.</p>';

  try {
    const [{ data: equipo }, { data: p }] = await Promise.all([api('/perfiles'), api('/perfiles/' + encodeURIComponent(id))]);

    document.title = p.nombre_completo + ' — CV Digital';
    document.getElementById('otros').innerHTML = equipo.length < 2 ? '' : equipo.map((e) =>
      `<a href="perfil.html?id=${e.id}"${e.id === p.id ? ' aria-current="page"' : ''}>${esc(e.nombre_completo)}</a>`).join('');

    const formacion = p.formaciones.map((f) => `<div class="item"><h3>${esc(f.titulo)}</h3>
      <p class="meta">${esc(f.institucion)}${f.anio_inicio ? ' · ' + f.anio_inicio + ' – ' + (f.anio_fin || 'Actualidad') : ''}</p>
      ${f.descripcion ? `<p>${esc(f.descripcion)}</p>` : ''}</div>`).join('');

    const experiencia = p.experiencias.map((x) => `<div class="item"><h3>${esc(x.cargo)} — ${esc(x.empresa)}</h3>
      <p class="meta">${mes(x.fecha_inicio)} – ${x.fecha_fin ? mes(x.fecha_fin) : 'Actualidad'}</p>
      ${x.descripcion ? `<p>${esc(x.descripcion)}</p>` : ''}</div>`).join('');

    const cursos = p.cursos.map((c) => `<div class="item"><h3>${esc(c.nombre)}</h3>
      <p class="meta">${esc([c.institucion, c.anio].filter(Boolean).join(', '))}</p></div>`).join('');

    const habilidades = p.habilidades.length
      ? `<ul class="chips">${p.habilidades.map((h) => `<li>${esc(h.nombre)}${h.nivel ? `<small>${esc(h.nivel)}</small>` : ''}</li>`).join('')}</ul>` : '';

    const proyectos = p.proyectos.map((y) => `<div class="item"><h3>${y.url && /^https?:\/\//i.test(y.url)
        ? `<a href="${esc(y.url)}" target="_blank" rel="noopener">${esc(y.titulo)}</a>` : esc(y.titulo)}</h3>
      ${y.tecnologias ? `<p class="meta">${esc(y.tecnologias)}</p>` : ''}
      ${y.descripcion ? `<p>${esc(y.descripcion)}</p>` : ''}</div>`).join('');

    cont.innerHTML = `<div class="cv">
      <aside>
        <img src="${avatar(p)}" alt="Fotografía de ${esc(p.nombre_completo)}">
        <div><h1>${esc(p.nombre_completo)}</h1>
        <p class="titulo">${esc(p.titulo || '')}</p>
        <p>${esc(p.descripcion || '')}</p></div>
      </aside>
      <div>
        ${sec('Formación académica', formacion || vacio)}
        ${sec('Experiencia laboral', experiencia || vacio)}
        ${sec('Cursos aprobados', cursos || vacio)}
        ${sec('Habilidades técnicas', habilidades || vacio)}
        ${sec('Proyectos', proyectos || vacio)}
      </div></div>`;
  } catch (e) {
    cont.innerHTML = `<p class="msg error">${e.status === 404 ? 'Ese perfil no existe.' : 'No se pudo cargar el currículum.'} <a href="index.html">Volver al inicio</a></p>`;
  }
})();
