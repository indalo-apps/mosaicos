/* ===== Kit de dibujo · paletas para colorear, en grupos (© 2026 Carlos Moreno Otto) =====
   Cada paleta: grupo (g), nombre (n), consejo (d, si lo tiene) y colores [nombre, color]. El primer color va a las piezas más grandes.
   Kit 1.15 (Mosaicos 3.81): menos paletas y sin nombres repetidos. Las que se retiran NO se borran de la lista (hay dibujos
   guardados por número): llevan «oculta» (no se enseñan) y «en», el nombre de la paleta que queda en su lugar. Los grupos dicen
   de dónde sale cada una; «libros» son las de los libros de Manuel Martínez Vela (Alcázar y Alhambra), que se conservan. */
const GRUPOS_PAL = [
  ['historicas', 'Históricas'],   // la primera paleta de la lista es la de partida en Pintar
  ['libros', 'Del Alcázar y la Alhambra (libros de Martínez Vela)'],
  ['epoca', 'De época, con fuentes'],
  ['sencillas', 'Sencillas'],
  ['una', 'De una sola pintura'],
  ['mias', 'De tu caja de pinturas']];   // kit 1.18: sale la primera, y solo con una marca y al menos 2 pinturas marcadas en la caja
const PALETAS = [
  // De los dos PDF del usuario: «Paletas de color para patrones geométricos islámicos» y «Paletas para patrones geométricos islámicos» (Estrellas 1.5 y 1.8)
  { oculta: true, en: 'Nazarí (siglo XIV)', g: 'historicas', n: 'Nazarí', d: 'Alicatados de la Alhambra. La que más encaja con la lacería andalusí: cinta en blanco y huecos en verde, azul, melado y negro.', c: [['Blanco cal', '#f2ebdd'], ['Negro manganeso', '#2b1e2a'], ['Verde', '#2e6e4e'], ['Azul cobalto', '#24418f'], ['Melado', '#c08a2e']] },
  { g: 'historicas', n: 'Otomana', d: 'Azulejo de İznik. Va mejor si el dibujo tiene también motivos vegetales; el rojo coral levanta cualquier composición.', c: [['Blanco', '#f7f5ef'], ['Cobalto', '#1f3f95'], ['Turquesa', '#2a9da0'], ['Rojo coral', '#b8322a'], ['Verde esmeralda', '#2f7a4a']] },
  { g: 'historicas', n: 'Persa', d: 'Isfahán y Mashhad. Luce en estrellas grandes y rosetones: fondo lapislázuli y la estrella central en turquesa u ocre.', c: [['Lapislázuli', '#1b2f6b'], ['Turquesa', '#2e8fa6'], ['Ocre amarillo', '#d9b15a'], ['Blanco', '#f1ecdf'], ['Verde', '#5e8c47']] },
  { g: 'historicas', n: 'Marroquí', d: 'Zellige de Fez.', c: [['Verde Fez', '#1f6b4f'], ['Azul', '#22408a'], ['Terracota', '#b6573a'], ['Amarillo', '#e0b53f'], ['Blanco', '#f2eee4'], ['Negro', '#1c1c1c']] },
  { g: 'historicas', n: 'Manuscrito', d: 'Corán mameluco iluminado. Oro sobre azul y negro; muy bien para piezas pequeñas y preciosistas, como un medallón.', c: [['Oro', '#c9a24a'], ['Lapislázuli', '#21367d'], ['Bermellón', '#a8322d'], ['Tinta negra', '#161616'], ['Pergamino', '#efe4c8']] },
  { g: 'historicas', n: 'Tierra', d: 'Yesería y taracea. La más fácil de dominar: elegante casi en monocromo y útil para estudiar claros y oscuros antes de meter color.', c: [['Estuco', '#eadbc0'], ['Ocre', '#c9a26b'], ['Siena tostada', '#9a5b34'], ['Nogal', '#5a3a26'], ['Ébano', '#2c2420']] },
  { g: 'historicas', n: 'Cobalto y turquesa', d: 'Empieza con estrellas cobalto sobre marfil y usa el turquesa en las piezas de enlace. Inspirada en el azulejo estrellado de Kashan.', c: [['Cobalto', '#234492'], ['Turquesa', '#168b87'], ['Marfil', '#f5efe1'], ['Marino', '#172946']] },
  { oculta: true, en: 'Alhambra', g: 'historicas', n: 'Alhambra (Sala de la Barca)', ant: ['Alhambra'], d: 'Para un aire nazarí: blanco cálido en la trama y alterna verde, azul y melado. Inspirada en los alicatados de la Sala de la Barca.', c: [['Verde', '#166b51'], ['Azul', '#2556a0'], ['Melado', '#c68b39'], ['Blanco cálido', '#f3ecdd'], ['Negro', '#242521']] },
  { g: 'historicas', n: 'Terracota y arena', d: 'Una combinación cálida y suave. Coloca el oliva en las piezas pequeñas.', c: [['Terracota', '#b35840'], ['Arena', '#e9d5b4'], ['Oliva', '#677048'], ['Marrón', '#523b32']] },
  { g: 'historicas', n: 'Añil y oro', d: 'Reserva el dorado para los perfiles y el centro de las estrellas.', c: [['Añil', '#304579'], ['Oro', '#d5ad56'], ['Azul noche', '#131c35'], ['Marfil', '#ede4ce']] },
  // Las de Mosaicos (con nombre para cada color): Alcázar y Alhambra son las de los libros de Martínez Vela
  { g: 'libros', n: 'Alcázar', d: 'Los colores de los alicatados del Real Alcázar de Sevilla, de «El Real Alcázar de Sevilla con regla y compás» (Manuel Martínez Vela).', c: [['Blanco roto', '#f6f3ec'], ['Negro', '#171615'], ['Verde azulado', '#2a5c62'], ['Melado', '#b8772f'], ['Verde', '#2d6a51'], ['Azul', '#2c55a8']] },
  { g: 'libros', n: 'Alhambra', ant: ['Alhambra (Mosaicos)'], d: 'Los colores de los alicatados de la Alhambra, de «La Alhambra con regla y compás» (Manuel Martínez Vela).', c: [['Blanco roto', '#f6f3ec'], ['Azul cobalto', '#2f4fa3'], ['Melado', '#c98b2b'], ['Negro', '#161616'], ['Verde', '#3d7a62']] },
  { oculta: true, en: 'Cobalto y turquesa', g: 'mosaicos', n: 'Cobalto', c: [['Blanco roto', '#f2efe8'], ['Azul noche', '#1d2a55'], ['Cobalto', '#2f4fa3'], ['Melado', '#c98b2b']] },
  { g: 'sencillas', n: 'Azul y blanco', c: [['Blanco', '#ffffff'], ['Azul oscuro', '#1e3a78'], ['Azul medio', '#3d63a8'], ['Azul claro', '#9ab6dc']] },
  { g: 'sencillas', n: 'Terracota', c: [['Crema', '#fbf4ec'], ['Terracota oscura', '#7a3b26'], ['Terracota', '#b8694d'], ['Rosa teja', '#d98e6e'], ['Salmón', '#e8b49a']] },
  { g: 'sencillas', n: 'Verde y oro', c: [['Crema', '#f8f3e6'], ['Verde botella', '#0f3b36'], ['Verde agua', '#2f7a6d'], ['Oro', '#d4a83c']] },
  { oculta: true, en: 'Alcázar', g: 'mosaicos', n: 'Verde y melado', c: [['Crema', '#fbf4ec'], ['Verde azulado', '#1f5f5b'], ['Negro', '#161616'], ['Melado', '#c98b2b']] },
  { oculta: true, en: 'Tierra', g: 'mosaicos', n: 'Yesería', c: [['Yeso', '#efe4cc'], ['Arena clara', '#e0cfa8'], ['Arena', '#d6c398'], ['Ocre claro', '#cdb88a']] },
  { g: 'sencillas', n: 'Grises', c: [['Blanco', '#ffffff'], ['Gris claro', '#e8e8e8'], ['Gris medio', '#9a9a9a'], ['Gris oscuro', '#555555']] },
  // Las primeras de Estrellas (Rosetas 1.5)
  { oculta: true, en: 'Otomana', g: 'sencillas', n: 'Azulejo', c: [['Blanco hueso', '#f4eddc'], ['Azul cobalto', '#1f4e9c'], ['Turquesa', '#2a9d8f'], ['Ocre', '#d9a441'], ['Verde', '#3f7d3a'], ['Negro', '#222120']] },
  { oculta: true, en: 'Terracota y arena', g: 'sencillas', n: 'Tierra y granate', c: [['Marfil', '#f2e8d0'], ['Arena', '#d8b98a'], ['Terracota', '#b85a35'], ['Oliva', '#7a7a3a'], ['Marrón', '#5b3a24'], ['Granate', '#7d2330']] },
  { oculta: true, en: 'Añil y oro', g: 'sencillas', n: 'Noche', c: [['Crema', '#efe3c2'], ['Oro', '#c9a13b'], ['Azul noche', '#1b2a4a'], ['Pizarra', '#4a5866'], ['Azul cielo', '#7fa7d6'], ['Granate', '#8a2a3a']] },
  { oculta: true, en: 'Grises', g: 'sencillas', n: 'Claros y oscuros', c: [['Blanco', '#ffffff'], ['Gris muy claro', '#dcdcdc'], ['Gris claro', '#b0b0b0'], ['Gris medio', '#7d7d7d'], ['Gris oscuro', '#4a4a4a'], ['Negro', '#1a1a1a']] },
  // Kit 1.10 (Mosaicos 3.36) · Una sola pintura en tres aguadas, más el blanco del papel: se distinguen por la claridad, no por el color.
  // «una» es el color de la pintura; los cuatro colores los pone ACUARELA.aguadas (con una carta elegida, los de su pintura más parecida).
  ...[['Añil', '#2c3e6b'], ['Sepia', '#4a3526'], ['Siena tostada', '#8a4526'], ['Gris de Payne', '#36414d'], ['Verde oscuro', '#3a5529'], ['Carmín', '#8c1f33']]
    .map(([n, h]) => ({ g: 'una', n, una: h, d: 'Una sola pintura: el blanco del papel y tres aguadas, de más a menos agua. La más fácil de pintar; se lee por el claro y el oscuro.', c: (typeof ACUARELA !== 'undefined' ? ACUARELA : require('./acuarela.js').ACUARELA).aguadas(n, h) })),
  // Kit 1.11 (Mosaicos 3.42), al final para no cambiar el número de las demás (hay paletas guardadas por número): de época, con los
  // colores que citan estudios y museos (la fuente va en el consejo de cada una). Los tonos exactos son aproximados: se han ajustado
  // para que vayan de claro a oscuro con al menos 15 de claridad L* entre una tinta y la siguiente.
  { g: 'epoca', n: 'Alicatado en blanco y negro', d: 'Hay alicatados de solo dos colores, y entonces son blanco y negro. Fuente: Junta de Andalucía, «Alicatados árabes» (Blog Averroes, 2018).', c: [['Blanco', '#f1eadb'], ['Negro manganeso', '#241c1f']] },
  { g: 'epoca', n: 'Almohade', d: 'Blanco y verde turquesa, como en los alminares de la Kutubiyya y de la alcazaba de Marrakech y en la Torre del Oro de Sevilla. Fuente: M. E. Díez Jorge, «Alicatados de la Alhambra» (Universidad de Granada).', c: [['Blanco', '#f1eadb'], ['Verde turquesa', '#2f7f78']] },
  { g: 'epoca', n: 'Fachada de Pedro I (Alcázar)', d: 'Negro, verde y azul: la gama austera de la cerámica de la fachada del palacio de Pedro I en el Alcázar de Sevilla (1364-65). Fuente: estudio en CORE (core.ac.uk/download/51386393.pdf).', c: [['Verde', '#5c9a72'], ['Azul cobalto', '#24418f'], ['Negro manganeso', '#241c1f']] },
  { g: 'epoca', n: 'Kashan (siglo XIII)', d: 'Los azulejos de Kashan: fondo blanco, turquesa y azul cobalto, y el reflejo dorado. Fuente: Victoria and Albert Museum, azulejos de Kashan del siglo XIII.', c: [['Blanco', '#f5efe1'], ['Turquesa', '#52b2ad'], ['Reflejo dorado', '#9a6a2e'], ['Azul cobalto', '#24418f']] },
  { g: 'epoca', n: 'Meriní (siglo XIV)', d: 'Los cinco esmaltes del zellige meriní: blanco, melado (hierro), verde (cobre), azul (cobalto) y negro (hierro y manganeso). Fuente: zelliges de las madrasas Filalia y Bou Inania de Mequinez, Journal de Physique IV (2005).', c: [['Blanco', '#f2eee4'], ['Melado', '#d6a852'], ['Verde', '#4a8f69'], ['Azul cobalto', '#2a4a94'], ['Negro manganeso', '#1f1a1c']] },
  { g: 'epoca', n: 'Nazarí (siglo XIV)', d: 'Los cinco colores de los alicatados nazaríes: blanco, melado, verde turquesa, azul y negro. Fuente: análisis arqueométrico de la cerámica arquitectónica nazarí, Boletín de la Sociedad Española de Cerámica y Vidrio (2025).', c: [['Blanco', '#f1eadb'], ['Melado', '#c58d3a'], ['Verde turquesa', '#337a71'], ['Azul cobalto', '#24418f'], ['Negro manganeso', '#241c1f']] },
  // Kit 1.18 (Mosaicos 3.90), al final para no cambiar el número de las demás: «Con mis pinturas». Sus colores los elige Colorear
  // (colorear.js) entre las pinturas de tu caja (Ajustes): el blanco del papel y las que más se distinguen en claridad.
  { g: 'mias', n: 'Con mis pinturas', mias: true, d: 'Solo con las pinturas de tu caja (Ajustes › Mi caja de pinturas): el blanco del papel y las tuyas que más se distinguen en claridad. «Otras de mis pinturas» elige otras.', c: [['Blanco del papel', '#fffdf8']] }
];
// Con cada carta, las aguadas de la pintura oscura que toca a cada una de esas paletas quedan apuntadas desde el principio
// (así su nombre y su mezcla salen bien en cualquier pantalla, no solo en Pintar)
{ const A = typeof ACUARELA !== 'undefined' ? ACUARELA : require('./acuarela.js').ACUARELA, C = typeof CARTAS !== 'undefined' ? CARTAS : require('./acuarela.js').CARTAS;
  for (const k of Object.keys(C)) for (const P of PALETAS) if (P.una) { const c = A.oscura(k, P.una); A.aguadas(A.nombre(c), c[3]); } }
// Color de la cinta o de las juntas con cada paleta (kit 1.10): el suyo si lo dice («j») y, si no, su color más claro
const JUNTAS_PAL = { 'Manuscrito': '#c9a24a', 'Añil y oro': '#d5ad56', 'Noche': '#c9a13b', 'Verde y oro': '#f8f3e6' };
// Colores de las líneas del dibujo terminado
const LINEAS = { tinta: ['Negras', '#1f1d1a'], blanca: ['Blancas', '#ffffff'], oro: ['Doradas', '#b8902f'] };
if (typeof module !== 'undefined') module.exports = { GRUPOS_PAL, PALETAS, LINEAS, JUNTAS_PAL };
