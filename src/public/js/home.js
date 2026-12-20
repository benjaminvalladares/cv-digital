(async () => {
  renderNav('inicio');
  const cont = document.getElementById('equipo');
  try {
    const { data } = await api('/perfiles');
    if (!data.length) { cont.innerHTML = '<p class="vacio">Aún no hay un perfil publicado.</p>'; return; }
    cont.innerHTML = data.map((p) => `
      <article class="miembro">
        <img src="${avatar(p)}" alt="Fotografía de ${esc(p.nombre_completo)}" width="132" height="132">
        <div>
          <h2>${esc(p.nombre_completo)}</h2>
          <p class="titulo">${esc(p.titulo || '')}</p>
          <p class="desc">${esc(p.descripcion || '')}</p>
        </div>
        <a class="boton" href="perfil.html?id=${p.id}">Ver currículum</a>
      </article>`).join('');
  } catch (e) {
    cont.innerHTML = `<p class="msg error">No se pudo cargar el perfil. ${esc(e.message)}</p>`;
  }
})();
