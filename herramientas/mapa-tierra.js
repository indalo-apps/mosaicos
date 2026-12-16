// 3.14 · Genera src/js/mapa-tierra.js: el contorno de la tierra (Natural Earth 1:50m, dominio público, paquete world-atlas)
// entre 14° O y 84° E y entre 17° y 48° N, para el mapa de lugares de la portada. Se dibuja dentro de la app, sin servicios de terceros.
// Uso (solo si hay que rehacerlo): npm i --no-save world-atlas@2 topojson-client@3 && node herramientas/mapa-tierra.js
const fs = require('fs'), path = require('path'), topo = require('topojson-client');
const land = require('world-atlas/land-50m.json'), geo = topo.feature(land, land.objects.land);
const MAPA = { lon0: -14, lon1: 84, lat0: 17, lat1: 48, k: Math.cos(33 * Math.PI / 180) };
const X = lon => +((lon - MAPA.lon0) * MAPA.k).toFixed(2), Y = lat => +(MAPA.lat1 - lat).toFixed(2);
const d = [];
for (const f of geo.features) for (const poly of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) for (const ring of poly) {
  if (!ring.some(([lo, la]) => lo > MAPA.lon0 - 3 && lo < MAPA.lon1 + 3 && la > MAPA.lat0 - 3 && la < MAPA.lat1 + 3)) continue;
  const pts = []; for (const [lo, la] of ring) { const q = [X(Math.max(MAPA.lon0 - 2, Math.min(MAPA.lon1 + 2, lo))), Y(Math.max(MAPA.lat0 - 2, Math.min(MAPA.lat1 + 2, la)))]; const u = pts[pts.length - 1]; if (!u || Math.hypot(u[0] - q[0], u[1] - q[1]) > 0.08) pts.push(q); }
  if (pts.length > 3) d.push('M' + pts.map(p => p.join(' ')).join('L') + 'Z');
}
const out = `/* Contorno de la tierra para el mapa de lugares (generado por herramientas/mapa-tierra.js).
   Natural Earth 1:50m (dominio público), vía world-atlas. Proyección: equirectangular con cos 33°. */
globalThis.MAPA_TIERRA = ${JSON.stringify({ ...MAPA, ancho: X(MAPA.lon1), alto: Y(MAPA.lat0), d: d.join('') })};
if (typeof module !== 'undefined') module.exports = globalThis.MAPA_TIERRA;
`;
fs.writeFileSync(path.join(__dirname, '../src/js/mapa-tierra.js'), out);
console.log('mapa-tierra.js:', (out.length / 1024).toFixed(0), 'KB');
