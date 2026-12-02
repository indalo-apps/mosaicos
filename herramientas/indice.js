// 3.14 · Índice de todos los patrones de la app para la portada: familia de estrellas (FAMILIAS.de) y lugar en el mapa.
// Escribe src/js/indice.js (lo llama construir.js; con --ver solo comprueba que está al día).
// Las coordenadas son de la ciudad (aproximadas, a nivel de ciudad): sirven para colocar el punto en el mapa, no para llegar.
const fs = require('fs'), path = require('path'), vm = require('vm');
const S = path.join(__dirname, '../src/');
global.GEO = require(S + 'dibujo/geometria.js'); global.CARAS1 = require(S + 'patrones/caras-suelto.js');
global.TRAZOS = require(S + 'estrellas/js/trazos.js'); global.PATRONES = require(S + 'estrellas/js/patrones.js'); global.TRAZOS2 = require(S + 'estrellas/js/trazos2.js'); global.LOSETAS = require(S + 'estrellas/js/losetas.js');
const EST = require(S + 'estrellas/js/coleccion.js').todos();
global.CARAS = require(S + 'patrones/caras.js'); global.MODULOS = require(S + 'patrones/modulos.js'); global.RECORTE = require(S + 'patrones/recorte.js');
const FAMILIAS = require(S + 'patrones/familias.js');
const ROS = require(S + 'rosetas/js/patrones.js'); global.ALICATADOS_PRE = require(S + 'alicatados/js/precalculado.js'); global.G = GEO;
const ALI = require(S + 'alicatados/js/coleccion.js').todos();
// Ciudad → [latitud, longitud] (aproximadas)
const CIUDAD = {
  'Sevilla': [37.386, -5.993], 'Granada': [37.177, -3.588], 'Córdoba': [37.879, -4.780], 'Málaga': [36.721, -4.416], 'Rabat': [34.007, -6.821], 'Fez': [34.065, -4.973],
  'Marrakech': [31.632, -7.989], 'Kairuán': [35.681, 10.104], 'Palermo': [38.111, 13.353], 'El Cairo': [30.044, 31.256], 'Damasco': [33.512, 36.306], 'Konya': [37.873, 32.493],
  'Beyşehir': [37.677, 31.724], 'Niğde': [37.970, 34.680], 'Bagdad': [33.341, 44.385], 'Natanz': [33.512, 51.916], 'Jarraqán': [35.635, 49.180], 'Herat': [34.346, 62.196],
  'Thatta': [24.746, 67.923], 'Delhi': [28.593, 77.251], 'Agra': [27.193, 78.031], 'Dubái': [25.264, 55.300], 'Samarcanda': [39.655, 66.976], 'Uzgen': [40.770, 73.300], 'Lisboa': [38.722, -9.139]
};
const ciudadDe = c => { const n = String(c || '').split(/[,·]| y /)[0].trim(); return CIUDAD[n] ? n : null; };
const L = [];
const poner = (col, pag, h, p) => { const c = ciudadDe(p.ciudad), F = FAMILIAS.de(p); L.push({ col, h: pag + h, id: p.id, nombre: p.nombre, lugar: p.lugar, ciudad: c || p.ciudad, fam: F.clave, ...(c ? { ll: CIUDAD[c] } : {}), ...(col === 'Estrellas' && p.fecha ? { fecha: String(p.fecha) } : {}) }); };
EST.forEach(p => poner('Estrellas', 'estrellas.html', '#e/' + p.id + '/trazar', p));
ROS.forEach(p => poner('Rosetas', 'rosetas.html', '#e/' + p.id + '/trazar', p));
ALI.forEach(p => poner(p.libro === 2 ? 'Alhambra' : 'Alcázar', '', '#a/' + p.id + '/trazado', p));
const out = `/* Índice de los patrones para la portada (familias y mapa). Generado por herramientas/indice.js: no tocar a mano. */
const INDICE = ${JSON.stringify(L)};
if (typeof module !== 'undefined') module.exports = INDICE;
`;
const dest = path.join(S, 'js/indice.js');
if (process.argv.includes('--ver')) { const ok = fs.existsSync(dest) && fs.readFileSync(dest, 'utf8') === out; console.log(ok ? 'Índice al día' : 'Índice NO está al día: node herramientas/indice.js'); process.exit(ok ? 0 : 1); }
fs.writeFileSync(dest, out);
const sin = L.filter(x => !x.ll).map(x => x.nombre + ' (' + x.ciudad + ')');
console.log(`indice.js: ${L.length} patrones (${['f8', 'f6', 'f10', 'otras'].map(k => k + ' ' + L.filter(x => x.fam === k).length).join(', ')})${sin.length ? '; sin lugar en el mapa: ' + sin.join(', ') : ''}`);
