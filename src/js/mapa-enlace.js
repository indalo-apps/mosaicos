// Conserva la vista de origen al abrir un patrón en cualquiera de las colecciones.
function enlaceDesdeMapa(href, mapa) {
  const [pagina, ruta] = href.split('#');
  const [, id] = ruta.split('/');
  return (pagina || 'index.html') + '?' + new URLSearchParams({ mapa, patronMapa: id }) + '#' + ruta;
}

function origenMapa(id) {
  const params = new URLSearchParams(location.search);
  const mapa = params.get('mapa') || '';
  return params.get('patronMapa') === id && /^#lugares(?:\?[a-zA-Z0-9%&=,-]+)?$/.test(mapa) ? mapa : '';
}
