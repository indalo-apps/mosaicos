// 3.14 · Índice de todos los patrones de la app para la portada: familia de estrellas (FAMILIAS.de) y lugar en el mapa.
// Escribe src/js/indice.js (lo llama construir.js; con --ver solo comprueba que está al día).
// El punto del mapa va en la ciudad; cada patrón lleva además su edificio con coordenadas comprobadas (SITIOS, 3.18).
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
  'Beyşehir': [37.677, 31.724], 'Niğde': [37.970, 34.680], 'Bagdad': [33.341, 44.385], 'Natanz': [33.512, 51.916], 'Jarraqán': [35.840, 49.009], 'Herat': [34.346, 62.196],
  'Thatta': [24.746, 67.923], 'Delhi': [28.593, 77.251], 'Agra': [27.193, 78.031], 'Dubái': [25.264, 55.300], 'Samarcanda': [39.655, 66.976], 'Uzgen': [40.770, 73.300], 'Lisboa': [38.722, -9.139]
};
const ciudadDe = c => { const n = String(c || '').split(/[,·]| y /)[0].trim(); return CIUDAD[n] ? n : null; };
// 3.18 · Cada edificio con sus coordenadas, comprobadas el 3-12-2026 (fuente al lado). El punto del mapa sigue
// en la ciudad (media de sus edificios); la ficha da cada edificio con su enlace al mapa.
const SITIOS = [
  // 3.27: Lisboa antes que Chella («Ocho de Lisboa a Rabat» nombra los dos sitios; la ciudad del patrón es Lisboa)
  [/Lisboa/, 'Centro Ismaelita', 'Ismaili Centre', 38.7502, -9.1699, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Alhambra|Comares|Leones|Partal|Arrayanes|Barca|Mexuar/, 'La Alhambra', 'The Alhambra', 37.1775, -3.5900, 'Wikipedia'],
  [/Sevilla/, 'Real Alcázar', 'Royal Alcázar', 37.3839, -5.9914, 'Wikipedia'],
  [/Córdoba/, 'Mezquita-catedral', 'Mosque-Cathedral', 37.8789, -4.7794, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Málaga/, 'Alcazaba', 'Alcazaba', 36.7211, -4.4159, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Chella/, 'Necrópolis de Chella', 'Chellah', 34.0066, -6.8205, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Qarawiyyin/, 'Mezquita Qarawiyyin', 'Qarawiyyin Mosque', 34.0649, -4.9734, 'Google Maps (ficha de la mezquita, elegida por Carlos el 8-12-2026)'],
  [/Ben Yusuf/, 'Madrasa de Ben Yusuf', 'Ben Youssef Madrasa', 31.6321, -7.9863, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Kairuán/, 'Gran Mezquita de Kairuán', 'Great Mosque of Kairouan', 35.6811, 10.1042, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Palatina/, 'Capilla Palatina', 'Palatine Chapel', 38.1110, 13.3536, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Ibn Tulun/, 'Mezquita de Ibn Tulun', 'Mosque of Ibn Tulun', 30.0291, 31.2500, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Hasán/, 'Mezquita del sultán Hasán', 'Mosque of Sultan Hasan', 30.0322, 31.2566, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Azhar/, 'Mezquita de al-Azhar', 'Al-Azhar Mosque', 30.0460, 31.2625, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Kritliya/, 'Casa Kritliya (Museo Gayer-Anderson)', 'Bayt al-Kritliya (Gayer-Anderson Museum)', 30.0283, 31.2508, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Rifa/, 'Mezquita de Al-Rifa’i', 'Al-Rifa’i Mosque', 30.0329, 31.2569, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Qaytbay/, 'Wikala del sultán Qaytbay', 'Wikala of Sultan Qaytbay', 30.0542, 31.2651, 'Google Maps (puerta de Bab al-Nasr junto a la wikala, marcada por Carlos el 8-12-2026)'],
  [/Omeyas/, 'Mezquita de los Omeyas', 'Umayyad Mosque', 33.5117, 36.3067, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Karatay/, 'Madrasa Karatay', 'Karatay Madrasa', 37.8750, 32.4929, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Eşrefoğlu/, 'Mezquita de Eşrefoğlu', 'Eşrefoğlu Mosque', 37.6835, 31.7187, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Ak Medrese/, 'Ak Medrese', 'Ak Medrese', 37.9663, 34.6755, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Mustansiri/, 'Madrasa al-Mustansiriya', 'Mustansiriya Madrasa', 33.3383, 44.3901, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Natanz|Samad/, 'Complejo de ʿAbd al-Samad', 'ʿAbd al-Samad complex', 33.5202, 51.9131, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Jarraqán/, 'Torres de Jarraqán', 'Kharraqan Towers', 35.8401, 49.0090, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Herat/, 'Gran Mezquita de Herat', 'Great Mosque of Herat', 34.3431, 62.1956, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Thatta/, 'Mezquita de Shah Jahan', 'Shah Jahan Mosque', 24.7469, 67.9275, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Humayun/, 'Tumba de Humayun', 'Humayun’s Tomb', 28.5933, 77.2507, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Itimad/, 'Tumba de Itimad ud-Daula', 'Tomb of Itimad-ud-Daulah', 27.1929, 78.0310, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Fahidi/, 'Barrio de Al Fahidi', 'Al Fahidi district', 25.2642, 55.3003, 'Google Maps (barrio histórico de Al Fahidi, marcado por Carlos el 8-12-2026)'],
  [/Bujari/, 'Complejo del Imán Bujari', 'Imam al-Bukhari complex', 39.8152, 66.9446, 'Google Maps (ficha marcada por Carlos el 8-12-2026)'],
  [/Uzgen/, 'Mausoleos karajánidas', 'Karakhanid mausoleums', 40.7681, 73.2992, 'Google Maps (mausoleo medio del siglo XII, marcado por Carlos el 8-12-2026)']
];
// 3.65 · Ficha de cada edificio en la web, comprobada el 8-12-2026: primero Discover Islamic Art del Museo Sin
// Fronteras (MWNF, con texto en español); si no está, Archnet; si tampoco, Wikipedia. Clave: nombre del sitio.
// p: piezas del Museo Sin Fronteras que se pueden ver en la misma ciudad (alicatados reales con estrellas).
const WEB = {
  'La Alhambra': { mwnf: 'monument;ISL;es;Mon01;15' },
  'Real Alcázar': { mwnf: 'monument;ISL;es;Mon01;26' },
  'Mezquita-catedral': { mwnf: 'monument;ISL;es;Mon01;1' },
  'Alcazaba': { mwnf: 'monument;ISL;es;Mon01;7' },
  'Necrópolis de Chella': { mwnf: 'monument;ISL;ma;Mon01;5' },
  'Mezquita Qarawiyyin': { mwnf: 'monument;ISL;ma;Mon01;1' },
  'Madrasa de Ben Yusuf': { mwnf: 'monument;ISL;ma;Mon01;15' },
  'Gran Mezquita de Kairuán': { mwnf: 'monument;ISL;tn;Mon01;2' },
  'Capilla Palatina': { mwnf: 'monument;ISL;it;Mon01;10' },
  'Mezquita de Ibn Tulun': { mwnf: 'monument;ISL;eg;Mon01;2' },
  'Mezquita del sultán Hasán': { mwnf: 'monument;ISL;eg;Mon01;16' },
  'Mezquita de al-Azhar': { mwnf: 'monument;ISL;eg;Mon01;3' },
  // El libro no dice cuál de las dos wikalas de Qaytbay es: el MWNF tiene la de Bab al-Nasr.
  'Wikala del sultán Qaytbay': { mwnf: 'monument;ISL;eg;Mon01;32' },
  'Mezquita de los Omeyas': { mwnf: 'monument;ISL;sy;Mon01;11' },
  'Madrasa Karatay': { mwnf: 'monument;ISL;tr;Mon01;7' },
  'Centro Ismaelita': { archnet: 8083 },
  'Casa Kritliya (Museo Gayer-Anderson)': { archnet: 6210 },
  'Mezquita de Al-Rifa’i': { archnet: 2321 },
  'Mezquita de Eşrefoğlu': { archnet: 1896 },
  'Ak Medrese': { archnet: 2074 },
  'Madrasa al-Mustansiriya': { archnet: 3836 },
  'Complejo de ʿAbd al-Samad': { archnet: 1645 },
  'Torres de Jarraqán': { archnet: 3866 },
  'Gran Mezquita de Herat': { archnet: 3931 },
  'Mezquita de Shah Jahan': { archnet: 1752 },
  'Tumba de Humayun': { archnet: 1567 },
  'Tumba de Itimad ud-Daula': { archnet: 4001 },
  'Barrio de Al Fahidi': { archnet: 5250 },
  'Mausoleos karajánidas': { archnet: 3949 },
  'Complejo del Imán Bujari': { wiki: 'Imam_al-Bukhari_Memorial_Complex' }
};
for (const s of SITIOS) if (!WEB[s[1]]) throw new Error('Sin ficha en la web: ' + s[1]);
// 3.70 · Salas: en la Alhambra y el Alcázar cada patrón va en su sala, marcada en Google Maps el 8-12-2026.
// Cada sala cuenta como un sitio más (su nombre lleva el del monumento y la ficha del monumento es la misma).
// [monumento, sala es, sala en, lat, lon, patrones]
const SALAS = [
  ['La Alhambra', 'Palacios Nazaríes', 'Nasrid Palaces', 37.1774, -3.5897, 'Google Maps (marcado por Carlos el 8-12-2026; el libro no precisa más la sala)', ['reyes28', 'reyes29', 'jambas31', 'alhambra']],
  ['La Alhambra', 'Torre de Comares', 'Comares Tower', 37.1776, -3.5897, 'Google Maps (ficha de la Torre de Comares, marcada por Carlos el 8-12-2026; la ficha de la Sala de la Barca está mal puesta)', ['barca', 'alhambra-barca', 'taca']],   // 5.8.2: las tacas son de la Torre de Comares (antes, en «Palacios Nazaríes»)
  ['La Alhambra', 'Portada del Mexuar', 'Mexuar facade', 37.1772, -3.5901, 'Google Maps (marcado por Carlos el 8-12-2026)', ['mexuar']],
  ['La Alhambra', 'Patio de los Arrayanes', 'Court of the Myrtles', 37.1772, -3.5896, 'Google Maps (marcado por Carlos el 8-12-2026)', ['arrayanes']],
  ['La Alhambra', 'Torre de las Damas', 'Tower of the Ladies', 37.1774, -3.5885, 'Google Maps (marcado por Carlos el 8-12-2026)', ['damas36', 'damas37']],
  ['Real Alcázar', 'Patio de las Muñecas', 'Courtyard of the Dolls', 37.3835, -5.9916, 'Google Maps (marcado por Carlos el 8-12-2026)', ['lazo8', 'munecas17', 'alfardones']],
  ['Real Alcázar', 'Cenador de Carlos V', 'Charles V Pavilion', 37.3828, -5.9902, 'Google Maps (marcado por Carlos el 8-12-2026)', ['cenador6', 'cubos', 'alargadas']],
  ['Real Alcázar', 'Patio de la Montería', 'Montería Courtyard', 37.3839, -5.9916, 'Google Maps (marcado por Carlos el 8-12-2026; el zaguán no se encontró en el mapa)', ['zaguan', 'zaguan2', 'toledanos', 'felipe', 'octogonos', 'alcazar']]
];
const SALA_DE = {};
for (const [mon, es, en, la, lo, f, ids] of SALAS) {
  const base = SITIOS.find(x => x[1] === mon);
  if (!base) throw new Error('Sala de un monumento que no existe: ' + mon);
  const n = mon + ' · ' + es; WEB[n] = WEB[mon];
  for (const id of ids) SALA_DE[id] = [null, n, base[2] + ' · ' + en, la, lo, f];
}
const lugaresDe = p => {
  const ciudad = ciudadDe(p.ciudad);
  if (!ciudad) return [];
  const datos = (p.lugar || '') + ' · ' + (p.ciudad || '');
  const coincidencias = p.id === 'lisboa-rabat'
    ? [['Lisboa', SITIOS.find(([re]) => re.test('Lisboa'))], ['Rabat', SITIOS.find(([re]) => re.test('Chella'))]]
    : [[ciudad, SALA_DE[p.id] || SITIOS.find(([re]) => re.test(datos))]];
  return coincidencias.map(([c, sitio]) => sitio
    ? { ciudad: c, ll: CIUDAD[c], sitio: { n: sitio[1], en: sitio[2], ll: [sitio[3], sitio[4]], f: sitio[5], w: WEB[sitio[1]] } }
    : { ciudad: c, ll: CIUDAD[c] });
};
const L = [];
const poner = (col, pag, h, p) => {
  const lugares = lugaresDe(p), principal = lugares[0], F = FAMILIAS.de(p);
  L.push({ col, h: pag + h, id: p.id, nombre: p.nombre, lugar: p.lugar, ciudad: principal?.ciudad || p.ciudad,
    fam: F.clave, lugares, ...(principal ? { ll: principal.ll } : {}), ...(col === 'Estrellas' && p.fecha ? { fecha: String(p.fecha) } : {}), ...(col === 'Estrellas' || col === 'Rosetas' ? { niv: p.dificultad || p.nivel || 1 } : {}) });   // 5.4: el nivel (1 fácil, 2 media, 3 difícil), para el buscador; el de los alicatados se calcula en la portada
};
EST.forEach(p => poner('Estrellas', 'estrellas.html', '#e/' + p.id, p));
ROS.forEach(p => poner('Rosetas', 'rosetas.html', '#e/' + p.id, p));
ALI.forEach(p => poner(p.libro === 2 ? 'Alhambra' : 'Alcázar', '', '#a/' + p.id, p));
const out = `/* Índice de los patrones para la portada (familias y mapa). Generado por herramientas/indice.js: no tocar a mano. */
const INDICE = ${JSON.stringify(L)};
if (typeof module !== 'undefined') module.exports = INDICE;
`;
const dest = path.join(S, 'js/indice.js');
if (process.argv.includes('--ver')) { const ok = fs.existsSync(dest) && fs.readFileSync(dest, 'utf8') === out; console.log(ok ? 'Índice al día' : 'Índice NO está al día: node herramientas/indice.js'); process.exit(ok ? 0 : 1); }
fs.writeFileSync(dest, out);
const sinS = L.filter(x => x.lugares.some(l => !l.sitio)).map(x => x.id); if (sinS.length) console.log('Sin edificio: ' + sinS.join(', '));
const sin = L.filter(x => !x.ll).map(x => x.nombre + ' (' + x.ciudad + ')');
console.log(`indice.js: ${L.length} patrones (${['f8', 'f6', 'f10', 'otras'].map(k => k + ' ' + L.filter(x => x.fam === k).length).join(', ')})${sin.length ? '; sin lugar en el mapa: ' + sin.join(', ') : ''}`);
