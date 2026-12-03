/* ===== 3.18 · Saber más: proporciones, del rosetón al mosaico, ángulos en los nudos, patrones dentro de patrones,
   simetría de color, el mismo patrón en lugares distintos, materiales, fuentes clásicas, errores típicos, guía de visita
   y conexiones; 3.19: dinastías y familias de Jay Bonner. © 2026 Carlos Moreno Otto.
   Cada apartado es una tarjeta plegable. Los dibujos se generan aquí (nada de fotos de terceros). Lo que sale de la app
   (lugares, familias, salas) se calcula con INDICE; lo histórico se comprobó con fuentes el 3-12-2026 (citadas en el texto). */
const SABER2 = (function () {
  const S3 = Math.sqrt(3), f = v => +v.toFixed(2);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const svg = (vb, cuerpo, etq, w = 220) => `<svg viewBox="${vb}" width="${w}" role="img" aria-label="${esc(etq)}" class="sab2-svg">${cuerpo}</svg>`;
  const L = (a, b, c = 'l1') => `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" class="${c}"/>`;
  const C = (c, r, k = 'l2') => `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" class="${k}"/>`;
  const P = (pts, k = 'l1') => `<polygon points="${pts.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" class="${k}"/>`;
  const T = (p, t, k = 'tx') => `<text x="${f(p[0])}" y="${f(p[1])}" class="${k}">${esc(t)}</text>`;
  const pol = (c, r, a) => [c[0] + r * Math.cos(a * Math.PI / 180), c[1] - r * Math.sin(a * Math.PI / 180)];

  // ---- 10 · Proporciones: √2 y √3 con el compás
  function proporciones() {
    const o = [20, 130], l = 90, A = [o[0] + l, o[1]], B = [o[0] + l, o[1] - l], D = [o[0], o[1] - l], d = l * Math.SQRT2;
    const r2 = svg('0 0 250 150', P([o, A, B, D], 'l1') + L(o, B, 'l3') + `<path d="M${f(o[0] + d * Math.cos(Math.PI / 4))} ${f(o[1] - d * Math.sin(Math.PI / 4))} A${f(d)} ${f(d)} 0 0 1 ${f(o[0] + d)} ${o[1]}" class="l2"/>` + L(A, [o[0] + d, o[1]], 'l3') + C([o[0] + d, o[1]], 2.5, 'pt') + T([o[0] + l / 2 - 6, o[1] + 14], '1') + T([o[0] + d - 10, o[1] + 14], '√2'),
      tr('Un cuadrado de lado 1, su diagonal y el arco que la lleva hasta la base: la base mide √2.', 'A square of side 1, its diagonal and the arc that carries it down to the base: the base measures √2.'));
    const c = [125, 78], r = 60, H = [0, 1, 2, 3, 4, 5].map(i => pol(c, r, 90 + 60 * i));
    const r3 = svg('0 0 250 150', C(c, r) + P(H, 'l1') + L(H[0], H[2], 'l3') + L(c, H[0], 'l2') + T([c[0] + 4, c[1] - r / 2], '1') + T([(H[0][0] + H[2][0]) / 2 - 22, (H[0][1] + H[2][1]) / 2], '√3'),
      tr('Hexágono en una circunferencia de radio 1: entre dos vértices, saltando uno, hay √3.', 'Hexagon in a circle of radius 1: between two vertices, skipping one, there is √3.'));
    return { t: tr('Proporciones: √2 y √3 sin medir', 'Proportions: √2 and √3 without measuring'),
      h: `<p>${tr('En las redes cuadradas aparece una y otra vez la diagonal del cuadrado; en las hexagonales, la distancia entre dos vértices alternos del hexágono. Miden √2 y √3 veces el lado (unos 1,414 y 1,732): números que no se pueden medir exactos con la regla, pero sí sacar con el compás.', 'Square grids keep using the diagonal of the square; hexagonal grids, the distance between alternate vertices of the hexagon. They measure √2 and √3 times the side (about 1.414 and 1.732): numbers you cannot measure exactly with a ruler, but can take with the compass.')}</p>
        <div class="sab2-fila"><figure>${r2}<figcaption>${tr('√2: abre el compás con la diagonal y llévala a la base.', '√2: open the compass to the diagonal and carry it to the base.')}</figcaption></figure>
        <figure>${r3}<figcaption>${tr('√3: con el radio se marcan seis puntos; dos alternos distan √3.', '√3: the radius marks six points; two alternate ones are √3 apart.')}</figcaption></figure></div>
        <p class="muted">${tr('Por eso en Trazar casi nunca se pide medir: el compás lleva la medida justa de un sitio a otro, y el dibujo vale para cualquier tamaño.', 'That is why Trace hardly ever asks you to measure: the compass carries the exact length from one place to another, and the drawing works at any size.')}</p>` };
  }

  // ---- 11 · Del rosetón al mosaico
  function roseton() {
    const est = (c, r) => { const v = []; for (let i = 0; i < 16; i++)v.push(pol(c, i % 2 ? r * 0.55 : r, 90 + 22.5 * i)); return P(v, 'l1'); };
    const a = svg('0 0 120 120', est([60, 60], 50) + C([60, 60], 50, 'l2'), tr('Un rosetón suelto: una estrella de ocho en su circunferencia.', 'A single rosette: an eight-pointed star in its circle.'), 120);
    let q = ''; for (let i = 0; i < 2; i++)for (let j = 0; j < 2; j++) { const c = [30 + 60 * i, 30 + 60 * j]; q += est(c, 30) + `<rect x="${c[0] - 30}" y="${c[1] - 30}" width="60" height="60" class="l3"/>`; }
    const b = svg('0 0 120 120', q, tr('La misma estrella dentro de un cuadrado, repetida dos por dos: las puntas llegan al medio de los lados y casan con las vecinas.', 'The same star inside a square, repeated two by two: the points reach the middle of the sides and meet their neighbours.'), 120);
    return { t: tr('Del rosetón al mosaico', 'From rosette to mosaic'),
      h: `<p>${tr('Un rosetón es una figura que va sola, dentro de su circunferencia. Para que se repita y cubra una pared, se encierra en un cuadrado o un hexágono que toque la circunferencia en el medio de cada lado: así lo que llega al borde llega en sitios simétricos, y la loseta de al lado lo continúa. Después se dibujan los huecos entre rosetas, que dan figuras nuevas.', 'A rosette is a figure that stands alone, inside its circle. To make it repeat and cover a wall, it is enclosed in a square or a hexagon that touches the circle at the middle of each side: whatever reaches the edge does so at symmetric points, and the next tile carries it on. Then the gaps between rosettes are drawn, giving new figures.')}</p>
        <div class="sab2-fila"><figure>${a}<figcaption>${tr('Rosetón suelto', 'Single rosette')}</figcaption></figure><figure>${b}<figcaption>${tr('Loseta que se repite', 'Repeating tile')}</figcaption></figure></div>
        <p>${tr('Compáralo en la app: el rosetón de Chella va solo; la Capilla Palatina usa la misma estrella de ocho dentro de una loseta cuadrada.', 'Compare them in the app: the Chellah rosette stands alone; the Palatine Chapel uses the same eight-pointed star inside a square tile.')}</p>
        <div class="ops"><a class="btn" href="estrellas.html#e/chella">${tr('Ver Chella', 'See Chellah')}</a><a class="btn" href="estrellas.html#e/palatina">${tr('Ver la Capilla Palatina', 'See the Palatine Chapel')}</a></div>` };
  }

  // ---- 12 · Ángulos en los nudos (se elige la red y se ve el nudo con sus ángulos)
  const REDES = [['4.4.4.4', [4, 4, 4, 4]], ['3.3.3.3.3.3', [3, 3, 3, 3, 3, 3]], ['6.6.6', [6, 6, 6]], ['4.8.8', [4, 8, 8]], ['3.12.12', [3, 12, 12]], ['4.6.12', [4, 6, 12]], ['5.5.?', [5, 5]]];
  const ang = n => 180 * (n - 2) / n;
  function nudoSvg(lados) {
    const c = [110, 100], l = 46; let a0 = 90, s = '', marcas = '';
    for (const n of lados) {
      const A = ang(n), v = [c]; let dir = a0;
      // polígono regular de n lados con un vértice en c, entre las direcciones a0 y a0 + A
      let p = c; for (let i = 0; i < n - 1; i++) { p = [p[0] + l * Math.cos(dir * Math.PI / 180), p[1] - l * Math.sin(dir * Math.PI / 180)]; v.push(p); dir += 180 - A; }
      s += P(v, n % 2 ? 'l1 sab2-a' : 'l1 sab2-b');
      const m = a0 + A / 2; marcas += T(pol(c, 27, m), Math.round(A * 10) / 10 + '°', 'tx sab2-ang');
      a0 += A;
    }
    const sum = lados.reduce((x, n) => x + ang(n), 0);
    if (sum < 359.9) s += `<path d="M${c[0]} ${c[1]} L${f(pol(c, 60, a0)[0])} ${f(pol(c, 60, a0)[1])} A60 60 0 0 0 ${f(pol(c, 60, 450)[0])} ${f(pol(c, 60, 450)[1])}Z" class="sab2-hueco"/>`;
    return s + marcas + C(c, 3, 'pt');
  }
  function angulos() {
    return { t: tr('Ángulos en los nudos', 'Angles at the knots'),
      h: `<p>${tr('En cada nudo de un mosaico, los ángulos de las piezas que se juntan suman 360°: si suman menos queda un hueco, y si suman más las piezas se montan. Por eso unas piezas encajan y otras no. Elige una red y mira su nudo.', 'At every knot of a mosaic, the angles of the pieces that meet add up to 360°: less leaves a gap, more makes the pieces overlap. That is why some pieces fit and others do not. Choose a grid and look at its knot.')}</p>
        <div class="ops" role="group" aria-label="${tr('Red', 'Grid')}" id="sab2-redes">${REDES.map(([k], i) => `<button data-r="${i}" aria-pressed="${i === 3}">${k}</button>`).join('')}</div>
        <div id="sab2-nudo" class="sab2-nudo"></div><p id="sab2-suma" aria-live="polite"></p>` };
  }
  function pintarNudo(i) {
    const [k, lados] = REDES[i], sum = lados.reduce((x, n) => x + ang(n), 0), N = ['', '', '', tr('triángulo', 'triangle'), tr('cuadrado', 'square'), tr('pentágono', 'pentagon'), tr('hexágono', 'hexagon'), '', tr('octógono', 'octagon'), '', '', '', tr('dodecágono', 'dodecagon')];
    const caja = document.getElementById('sab2-nudo'), out = document.getElementById('sab2-suma'); if (!caja) return;
    caja.innerHTML = svg('0 0 220 200', nudoSvg(lados), tr(`Nudo de la red ${k}`, `Knot of the ${k} grid`), 220);
    const txt = lados.map(n => `${Math.round(ang(n) * 10) / 10}° (${N[n]})`).join(' + ') + ` = ${Math.round(sum * 10) / 10}°`;
    out.innerHTML = k === '5.5.?' ? tr(`${txt}. Dos pentágonos dejan ${Math.round((360 - sum) * 10) / 10}°: ningún polígono regular tiene ese ángulo (el pentágono pide 108°), así que con pentágonos solos no se cubre el plano. Las estrellas de cinco y de diez necesitan otras piezas al lado.`, `${txt}. Two pentagons leave ${Math.round((360 - sum) * 10) / 10}°: no regular polygon has that angle (the pentagon needs 108°), so pentagons alone cannot cover the plane. Five- and ten-pointed stars need other pieces beside them.`)
      : tr(`${txt}. ✓ Cierra sin huecos.`, `${txt}. ✓ It closes with no gaps.`);
    document.querySelectorAll('#sab2-redes [data-r]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === i));
  }

  // ---- 13 · Patrones dentro de patrones
  function dentro() {
    const est = (c, r, k) => { const v = []; for (let i = 0; i < 16; i++)v.push(pol(c, i % 2 ? r * 0.6 : r, 90 + 22.5 * i)); return P(v, k); };
    let s = est([110, 110], 95, 'l3');
    for (let i = 0; i < 16; i += 2) s += est(pol([110, 110], 95 * 0.82, 90 + 22.5 * i), 13, 'l1');
    s += est([110, 110], 24, 'l1');
    const fig = svg('0 0 220 220', s, tr('Una estrella grande de ocho, a rayas, con estrellas pequeñas de ocho en sus puntas y en el centro: el mismo dibujo a dos escalas.', 'A large dashed eight-pointed star with small eight-pointed stars at its points and centre: the same drawing at two scales.'), 200);
    return { t: tr('Patrones dentro de patrones', 'Patterns within patterns'),
      h: `<div class="sab2-fila"><figure>${fig}</figure><div><p>${tr('Algunos diseños tienen dos escalas: las líneas grandes forman un patrón y, dentro de cada pieza grande, se repite el mismo patrón en pequeño. De lejos se lee el dibujo grande; de cerca, el pequeño.', 'Some designs have two scales: the large lines form a pattern and, inside each large piece, the same pattern repeats small. From afar you read the large drawing; up close, the small one.')}</p>
        <p>${tr('El ejemplo más estudiado es el santuario de Darb-i Imam (Isfahán, 1453), en el apartado de las teselas girih. Para dibujar uno, se traza primero la red grande y después se rellena cada pieza con su versión reducida, que debe tocar los bordes en los mismos sitios para que las dos escalas casen.', 'The most studied example is the Darb-i Imam shrine (Isfahan, 1453), in the girih tiles section. To draw one, trace the large grid first and then fill each piece with its reduced version, which must touch the edges at the same points so the two scales match.')}</p></div></div>` };
  }

  // ---- 14 · Simetría de color (con números y tramas, no solo color)
  function colorSim() {
    let s = '<defs><pattern id="sab2-tr" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" class="sab2-trama"/></pattern></defs><g id="sab2-giro">';
    for (let i = 0; i < 4; i++)for (let j = 0; j < 4; j++) { const k = (i + j) % 2; s += `<rect x="${10 + 40 * i}" y="${10 + 40 * j}" width="40" height="40" class="${k ? 'sab2-c2' : 'sab2-c1'}"/>` + T([26 + 40 * i, 36 + 40 * j], k ? '2' : '1', 'tx sab2-num'); }
    s += '</g>' + C([90, 90], 4, 'pt sab2-centro');
    return { t: tr('Simetría de color', 'Colour symmetry'),
      h: `<p>${tr('A veces, al girar o reflejar un patrón, las piezas caen sobre piezas iguales pero de otro color, y los colores cambian de sitio de forma ordenada. En este tablero, girar un cuarto de vuelta alrededor del punto negro (una esquina) cambia cada 1 por un 2 y cada 2 por un 1: la forma se conserva y los colores se intercambian. Girar media vuelta, en cambio, los deja como estaban.', 'Sometimes, when a pattern is turned or reflected, pieces land on identical pieces of another colour, and the colours swap places in an orderly way. On this board, a quarter turn about the black point (a corner) changes every 1 into a 2 and every 2 into a 1: the shape is kept and the colours swap. A half turn, instead, leaves them as they were.')}</p>
        <div class="sab2-fila"><figure>${svg('0 0 180 180', s, tr('Tablero de cuatro por cuatro con casillas numeradas 1 y 2; las del 2 llevan trama de rayas.', 'Four-by-four board with squares numbered 1 and 2; the 2 squares are hatched.'), 180)}</figure>
        <div><div class="ops"><button id="sab2-g90">${tr('↻ Girar un cuarto de vuelta', '↻ Turn a quarter turn')}</button><button id="sab2-g180">${tr('↻ Girar media vuelta', '↻ Turn half a turn')}</button></div><p id="sab2-gtxt" aria-live="polite"></p></div></div>
        <p class="muted">${tr('Muchos alicatados con dos o tres colores tienen esta simetría. Al elegir la paleta en «5 · Pintar», mira si al girar el dibujo los colores se corresponden: el mosaico se verá más ordenado.', 'Many tile patterns with two or three colours have this symmetry. When choosing the palette in «5 · Paint», check whether the colours correspond when the drawing is turned: the mosaic will look more ordered.')}</p>` };
  }

  // ---- 15 · El mismo patrón en lugares distintos (de los datos de la app)
  function viaje() {
    const I = typeof INDICE !== 'undefined' ? INDICE : [], fam = { f8: tr('Estrellas de 8', 'Eight-pointed stars'), f6: tr('Estrellas de 6 y 12', 'Six- and twelve-pointed stars'), f10: tr('Estrellas de 5 y 10', 'Five- and ten-pointed stars') };
    const filas = Object.entries(fam).map(([k, n]) => { const c = [...new Set(I.filter(x => x.fam === k && x.ll).map(x => x.ciudad))]; return c.length ? `<li><b>${n}</b> · ${c.length} ${tr('ciudades', 'cities')}: ${c.map(esc).join(', ')}</li>` : ''; }).join('');
    return { t: tr('El mismo patrón en lugares distintos', 'The same pattern in different places'),
      h: `<p>${tr('Las mismas estrellas aparecen de Sevilla a la India. Los artesanos viajaban, los talleres copiaban dibujos de trabajo (como el rollo de Topkapi, en las fuentes clásicas) y las mismas construcciones con regla y compás llevaban a figuras iguales en sitios muy lejanos. En esta app:', 'The same stars appear from Seville to India. Craftsmen travelled, workshops copied working drawings (like the Topkapı Scroll, in the classical sources) and the same ruler-and-compass constructions led to identical figures in very distant places. In this app:')}</p>
        <ul class="sab2-lista">${filas}</ul>
        <div class="ops"><a class="btn" href="#familias">${tr('Recorrer por familias', 'Browse by family')}</a><a class="btn" href="#lugares">${tr('Ver el mapa de lugares', 'See the map of places')}</a></div>` };
  }

  // ---- 16 · Materiales y técnicas
  function materiales() {
    const it = [[tr('Alicatado', 'Alicatado (cut tilework)'), tr('Piezas cortadas a mano de azulejos vidriados de un solo color y encajadas como un rompecabezas. Cada forma (estrella, almendrilla, alfardón…) se corta y se repasa hasta que encaja; las juntas quedan finas y del color del mortero. Es la técnica del Real Alcázar y la Alhambra.', 'Pieces cut by hand from single-colour glazed tiles and fitted like a puzzle. Each shape (star, almond, alfardón…) is cut and trimmed until it fits; the joints stay thin and the colour of the mortar. It is the technique of the Royal Alcázar and the Alhambra.')],
      [tr('Zellige', 'Zellige'), tr('El nombre marroquí de la misma idea: teselas de barro vidriado talladas con martillo y montadas, todavía hoy, en talleres de Fez y Marrakech.', 'The Moroccan name for the same idea: glazed clay tesserae shaped with a hammer and assembled, still today, in workshops in Fez and Marrakech.')],
      [tr('Yesería', 'Carved plaster'), tr('El patrón se talla en yeso todavía blando, sobre el muro. Permite relieves y varias capas, y suele ir pintado. En la Alhambra cubre los muros por encima de los zócalos de alicatado.', 'The pattern is carved into plaster while still soft, on the wall. It allows relief and several layers, and is often painted. In the Alhambra it covers the walls above the tiled dados.')],
      [tr('Carpintería de lazo', 'Lacework carpentry'), tr('Techos y puertas de madera con lazos de 8, 10 o 12, hechos con piezas de madera ensambladas. El tratado de Diego López de Arenas (Sevilla, 1633) explica cómo trazarlos con sus nombres de oficio.', 'Wooden ceilings and doors with 8-, 10- or 12-fold lacework, made of assembled wooden pieces. The treatise by Diego López de Arenas (Seville, 1633) explains how to lay them out, with their trade names.')]];
    return { t: tr('Materiales y técnicas', 'Materials and techniques'),
      h: `<dl class="sab2-dl">${it.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
        <p class="muted">${tr('El mismo dibujo se adapta al material: en alicatado manda la pieza y la junta; en yeso, el relieve; en madera, las uniones. En papel, el rotulador hace de junta.', 'The same drawing adapts to the material: in tilework the piece and the joint lead; in plaster, the relief; in wood, the joints. On paper, the marker plays the role of the joint.')}</p>` };
  }

  // ---- 17 · Fuentes clásicas
  function fuentes() {
    return { t: tr('Fuentes clásicas', 'Classical sources'),
      h: `<dl class="sab2-dl"><dt>${tr('Abu al-Wafa al-Buzjani (940–998)', 'Abu al-Wafa al-Buzjani (940–998)')}</dt><dd>${tr('Matemático y astrónomo persa de Bagdad. Escribió, hacia el año 990, el «Libro de las construcciones geométricas que necesita el artesano», con más de cien construcciones con regla y compás: dividir segmentos y circunferencias, trazar polígonos regulares y repartirlos sobre una superficie. Recoge construcciones de Euclides y otros griegos, y añade otras propias.', 'Persian mathematician and astronomer in Baghdad. Around the year 990 he wrote the «Book of the geometric constructions the craftsman needs», with over a hundred ruler-and-compass constructions: dividing segments and circles, drawing regular polygons and laying them out on a surface. It gathers constructions from Euclid and other Greeks, and adds some of his own.')}</dd>
        <dt>${tr('El rollo de Topkapi', 'The Topkapı Scroll')}</dt><dd>${tr('Un rollo de unos 29,5 m de largo y 33 cm de ancho, de finales del siglo XV o principios del XVI, que guarda el Palacio de Topkapi (Estambul). Tiene 114 dibujos de taller: patrones de lazo, cúfico cuadrado y mocárabes, con las redes auxiliares marcadas en seco (sin tinta). No explica cómo se construyen: era un muestrario para artesanos que ya sabían. Lo estudió Gülru Necipoğlu (1995).', 'A scroll about 29.5 m long and 33 cm wide, from the late 15th or early 16th century, kept at Topkapı Palace (Istanbul). It has 114 workshop drawings: lacework patterns, square Kufic and muqarnas, with the auxiliary grids scored without ink. It does not explain how they are built: it was a pattern book for craftsmen who already knew. Gülru Necipoğlu studied it (1995).')}</dd>
        <dt>${tr('Diego López de Arenas (1633)', 'Diego López de Arenas (1633)')}</dt><dd>${tr('«Breve compendio de la carpintería de lo blanco», escrito en Sevilla: el tratado de los carpinteros que trazaban los lazos de los techos mudéjares.', '«Brief compendium of carpentry of lo blanco», written in Seville: the treatise of the carpenters who laid out the lacework of Mudéjar ceilings.')}</dd></dl>` };
  }

  // ---- 18 · Errores típicos (con un dibujo de cada fallo)
  function errores() {
    const c = [60, 60], r = 45;
    const div = svg('0 0 120 120', C(c, r) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => L(c, pol(c, r, 90 + 45 * i + (i === 3 ? 9 : 0)), i === 3 ? 'l3 sab2-mal' : 'l2')).join('') + T([60, 114], tr('9° de más', '9° too many'), 'tx sab2-peq'), tr('Una división de la circunferencia desplazada', 'One division of the circle is off'), 110);
    let v = [], q = c; const a1 = 57; // el compás se cierra un poco: los seis arcos no cierran
    for (let i = 0; i < 7; i++) { v.push(pol(c, r, 90 + a1 * i)); }
    const acu = svg('0 0 120 120', C(c, r) + P(v.slice(0, 6), 'l1') + L(v[5], v[6], 'l1') + C(v[0], 3, 'pt') + C(v[6], 3, 'pt sab2-mal') + T([60, 114], tr('no cierra', 'does not close'), 'tx sab2-peq'), tr('El hexágono no cierra: el error de cada paso se ha sumado', 'The hexagon does not close: each step’s error has added up'), 110);
    const cruz = svg('0 0 120 120', L([10, 30], [110, 90], 'l1') + L([10, 90], [110, 30], 'l1') + C([60, 60], 3, 'pt') + L([20, 20], [100, 104], 'l3 sab2-mal') + T([60, 114], tr('no pasa por el cruce', 'misses the crossing'), 'tx sab2-peq'), tr('Una línea que no pasa por el cruce', 'A line that misses the crossing'), 110);
    const gru = svg('0 0 120 120', `<line x1="10" y1="40" x2="110" y2="80" class="l1 sab2-gordo"/><line x1="10" y1="80" x2="110" y2="40" class="l1 sab2-gordo"/>` + T([60, 114], tr('¿dónde está el cruce?', 'where is the crossing?'), 'tx sab2-peq'), tr('Líneas gruesas: el cruce queda en una mancha', 'Thick lines: the crossing becomes a blob'), 110);
    const E = [[div, tr('Divisiones desiguales', 'Uneven divisions'), tr('Si una división de la circunferencia se desvía, esa punta de la estrella sale torcida y todo lo que se apoya en ella también. Comprueba con el compás que todas las cuerdas miden igual antes de seguir.', 'If one division of the circle is off, that point of the star comes out crooked, and so does everything built on it. Check with the compass that all the chords are equal before going on.')],
      [acu, tr('El error que se acumula', 'Error that adds up'), tr('Al llevar la misma abertura alrededor seis veces, un compás que se cierra un poco hace que la figura no cierre. Usa un compás que no se afloje, pincha siempre en el centro exacto de la marca y, si al final no cierra, reparte la diferencia.', 'Carrying the same opening around six times, a compass that closes slightly stops the figure from closing. Use a compass that does not slip, always put the point in the exact centre of the mark and, if it does not close at the end, share out the difference.')],
      [cruz, tr('Líneas que no pasan por el cruce', 'Lines that miss the crossing'), tr('Cada línea va de un cruce a otro. Si la regla se mueve o se apoya a ojo, la línea pasa cerca pero no por el cruce, y los cruces nuevos salen en mal sitio. Pon la punta del lápiz en el cruce, arrima la regla y entonces traza.', 'Every line runs from one crossing to another. If the ruler slips or is placed by eye, the line passes near but not through the crossing, and the new crossings land in the wrong place. Put the pencil point on the crossing, slide the ruler up to it and then draw.')],
      [gru, tr('Lápiz grueso o apretado', 'Thick or heavy pencil'), tr('Con líneas gruesas el cruce es una mancha y no se sabe dónde pinchar. Usa una mina dura y fina (2H o H) y aprieta poco: las líneas de construcción tienen que poder borrarse.', 'With thick lines the crossing is a blob and you cannot tell where to put the compass. Use a hard, fine lead (2H or H) and press lightly: construction lines must be erasable.')]];
    return { t: tr('Errores típicos y cómo evitarlos', 'Common mistakes and how to avoid them'),
      h: `<div class="sab2-errores">${E.map(([s, a, b]) => `<figure class="sab2-error">${s}<figcaption><b>${a}</b><br>${b}</figcaption></figure>`).join('')}</div>
        <p class="muted">${tr('«Compara tu dibujo», en «4 · Calcar», marca dónde se separa tu trazo del patrón.', '«Compare your drawing», in «4 · Trace», marks where your line strays from the pattern.')}</p>` };
  }

  // ---- 3.21 · Acabar, enmarcar y exponer: lo que va después de pintar, para colgar la obra
  function exponer() {
    const it = [
      [tr('El papel', 'The paper'), tr('Para una obra, papel de acuarela de algodón de 300 g, de grano fino: aguanta el lápiz, la goma y varias capas sin estropearse. Encíntalo a una tabla antes de calcar y no lo sueltes hasta que todo esté seco.', 'For a finished work, 300 gsm cotton watercolour paper, hot-pressed or fine grain: it takes pencil, eraser and several layers without damage. Tape it to a board before tracing and leave it taped until everything is dry.')],
      [tr('Las líneas', 'The lines'), tr('Repásalas con rotulador de tinta pigmentada, resistente al agua y a la luz (de 0,1 a 0,3 mm), o con plumilla o tiralíneas y tinta china. Déjalas secar antes de pintar; si las repasas al final, que la acuarela esté seca del todo.', 'Ink them with a pigment-ink fineliner that is waterproof and lightfast (0.1 to 0.3 mm), or with a dip pen or ruling pen and Indian ink. Let them dry before painting; if you ink at the end, the watercolour must be completely dry.')],
      [tr('El oro', 'Gold'), tr('El oro en pintura (acuarela metálica o gouache) va al final. El pan de oro va antes que los colores de alrededor: la mixtión, el pegamento del oro, se pega también a la pintura y el oro se queda donde no debe.', 'Gold paint (metallic watercolour or gouache) goes on last. Gold leaf goes on before the surrounding colours: the size, the glue for the leaf, also sticks to paint and the gold stays where it should not.')],
      [tr('Limpiar y aplanar', 'Cleaning and flattening'), tr('Con todo seco, quita el grafito que sobre con goma moldeable, a toques, sin frotar sobre la pintura. Si la hoja se ha ondulado, humedece un poco el revés y déjala un día bajo peso, entre papeles secantes.', 'When everything is dry, lift leftover graphite with a kneaded eraser, dabbing rather than rubbing over the paint. If the sheet has cockled, dampen the back slightly and leave it under weight for a day, between blotting papers.')],
      [tr('Firmar', 'Signing'), tr('A lápiz o con la tinta del dibujo, pequeño, en el margen de abajo a la derecha, fuera del marco y dentro de la ventana del paspartú. Detrás, a lápiz: título, año, técnica y papel.', 'In pencil or with the drawing ink, small, in the bottom right margin, outside the border and inside the mat window. On the back, in pencil: title, year, medium and paper.')],
      [tr('Fotografiarla', 'Photographing it'), tr('Sin cristal, con luz de día difusa y sin sol directo; el móvil paralelo a la hoja y un poco lejos (con zoom, no con gran angular), para que los bordes salgan rectos. Ajusta el blanco tocando el papel y recorta después.', 'Without glass, in soft daylight with no direct sun; hold the phone parallel to the sheet and a little way back (zoom in rather than going wide), so the edges stay straight. Set the white balance on the paper and crop afterwards.')],
      [tr('Enmarcar', 'Framing'), tr('Paspartú y cartón de fondo de conservación (sin ácido), de 5 a 8 cm de ancho, a veces algo más ancho abajo. La hoja se sujeta por arriba con bisagras de papel japonés, nunca con celo, y el cristal, mejor con filtro UV, no debe tocar el papel: el paspartú los separa.', 'Conservation (acid-free) mat and backing board, 5 to 8 cm wide, sometimes a little wider at the bottom. Hinge the sheet at the top with Japanese paper hinges, never with sticky tape, and keep the glass, ideally UV-filtering, off the paper: the mat holds them apart.')],
      [tr('La luz', 'Light'), tr('La acuarela se aclara con la luz. Para una obra que se va a colgar, usa pinturas de solidez alta: ASTM I o II (Daniel Smith), +++ (Van Gogh) o AA y A (Winsor & Newton); y cuélgala lejos del sol directo.', 'Watercolour fades in light. For a work that will hang, use highly lightfast paints: ASTM I or II (Daniel Smith), +++ (Van Gogh) or AA and A (Winsor & Newton); and hang it away from direct sun.')],
      [tr('La cartela', 'The label'), tr('Junto a la obra, una etiqueta con el título, el autor, el año, la técnica y las medidas (alto × ancho, en cm). Si quieres, una línea sobre el patrón: de dónde es y de qué libro sale. En «6 · Obra» se hace sola.', 'Next to the work, a label with the title, the artist, the year, the medium and the size (height × width, in cm). If you like, one line about the pattern: where it comes from and which book it is from. «6 · Artwork» makes it for you.')],
      [tr('Una serie', 'A series'), tr('Las exposiciones suelen ser de series: obras del mismo tamaño y el mismo marco, y una paleta con algún color en común, se ven como un conjunto.', 'Exhibitions are usually series: works of the same size and frame, and palettes that share a colour, read as a set.')]];
    return { t: tr('Acabar, enmarcar y exponer', 'Finishing, framing and exhibiting'),
      h: `<p>${tr('Lo que va después de pintar, para que la obra se pueda colgar y dure. Para componerla (dónde se corta el patrón, el marco y el aire) y hacer su plantilla y su cartela, abre cualquier patrón y ve a «6 · Obra».', 'What comes after painting, so the work can hang and last. To compose it (where the pattern is cut, the border and the margin) and make its template and label, open any pattern and go to «6 · Artwork».')}</p>
        <dl class="sab2-dl">${it.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>` };
  }

  // ---- 19 · Guía de visita: qué patrones de la app hay en cada sala (de los datos de la app)
  function visita() {
    const I = typeof INDICE !== 'undefined' ? INDICE : [];
    const sitio = (ciudad, quitar) => { const g = new Map(); for (const x of I.filter(x => x.ciudad === ciudad)) { const k = String(x.lugar || '').replace(quitar, '').replace(/^[\s·]+|[\s·]+$/g, '') || tr('El conjunto', 'The whole site'); (g.get(k) || g.set(k, []).get(k)).push(x); } return [...g]; };
    const may = t => t.charAt(0).toUpperCase() + t.slice(1);
    const lista = (G) => `<ul class="sab2-salas">${G.map(([sala, L]) => `<li><span class="sab2-sala">${esc(may(sala))}</span><span class="sab2-pats">${L.map(x => `<a href="${x.h}">${esc(x.nombre)}</a>`).join('')}</span></li>`).join('')}</ul>`;
    return { t: tr('Para ir a verlos: Alcázar y Alhambra', 'Going to see them: Alcázar and Alhambra'),
      h: `<h3 class="sab2-h3">${tr('Real Alcázar de Sevilla', 'Royal Alcázar of Seville')}</h3>${lista(sitio('Sevilla', /Real Alcázar/))}
        <h3 class="sab2-h3">${tr('La Alhambra de Granada', 'The Alhambra of Granada')}</h3>${lista(sitio('Granada', /^La Alhambra$|Alhambra,\s*/))}
        <p><b>${tr('En qué fijarse:', 'What to look for:')}</b></p>
        <ul><li>${tr('Busca el módulo: la pieza más pequeña que se repite. Cuenta cuántas veces cabe a lo ancho del zócalo.', 'Find the module: the smallest piece that repeats. Count how many times it fits across the dado.')}</li>
        <li>${tr('Sigue una cinta con la vista: ¿pasa por encima y por debajo, alternando?', 'Follow one strap with your eyes: does it go over and under, alternating?')}</li>
        <li>${tr('Mira el borde: dónde se corta el patrón y cómo lo resolvieron en las esquinas.', 'Look at the edge: where the pattern is cut and how the corners were solved.')}</li>
        <li>${tr('Fíjate en los colores por claridad, no solo por tono: qué piezas son claras y cuáles oscuras.', 'Notice the colours by lightness, not only by hue: which pieces are light and which dark.')}</li></ul>
        <p class="muted">${tr('Las salas que se pueden visitar y las normas para dibujar dentro las fija cada monumento: consúltalas en su web antes de ir.', 'Which rooms are open and the rules for drawing inside are set by each monument: check its website before you go.')}</p>` };
  }

  // ---- 20 · Conexiones
  function conexiones() {
    const it = [[tr('Otras tradiciones', 'Other traditions'), tr('Los mosaicos romanos ya cubrían suelos con cuadrículas y nudos; los nudos celtas usan cintas que pasan por encima y por debajo, como el entrelazado; el cúfico cuadrado escribe palabras con una cuadrícula, y aparece en el rollo de Topkapi. M. C. Escher visitó la Alhambra en 1922 y en 1936, copió sus alicatados y de ahí salieron muchos de sus mosaicos de figuras.', 'Roman mosaics already covered floors with grids and knots; Celtic knots use straps that go over and under, like interlacing; square Kufic writes words on a grid, and appears in the Topkapı Scroll. M. C. Escher visited the Alhambra in 1922 and in 1936, copied its tilework, and many of his figure tessellations came from it.')],
      [tr('Naturaleza y ciencia', 'Nature and science'), tr('El panal de las abejas es una red hexagonal (la forma que cubre el plano con menos borde para la misma superficie); la sal común cristaliza en cubos, sobre una red cuadrada en cada cara; el grafeno es una sola capa de carbono con los átomos en una red hexagonal, como un panal.', 'The honeycomb is a hexagonal grid (the shape that covers the plane with the least edge for the same area); table salt crystallises in cubes, on a square grid on each face; graphene is a single layer of carbon with its atoms on a hexagonal grid, like a honeycomb.')],
      [tr('Arquitectura actual', 'Architecture today'), tr('El Instituto del Mundo Árabe de París (Jean Nouvel y Architecture-Studio, 1987) tiene en su fachada sur 240 celosías metálicas con diafragmas que se abren y se cierran con la luz. La cúpula del Louvre Abu Dabi (Jean Nouvel, 2017) mide 180 m y la forman 7.850 estrellas superpuestas en ocho capas, que dejan pasar una «lluvia de luz».', 'The Arab World Institute in Paris (Jean Nouvel and Architecture-Studio, 1987) has 240 metal screens on its south façade with diaphragms that open and close with the light. The dome of the Louvre Abu Dhabi (Jean Nouvel, 2017) is 180 m across and made of 7,850 stars overlapped in eight layers, letting through a «rain of light».')]];
    return { t: tr('Conexiones', 'Connections'), h: `<dl class="sab2-dl">${it.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><p class="muted">${tr('Sin fotos de obras de terceros: búscalas en las webs de cada museo o monumento.', 'No photos of other people’s works: look them up on each museum’s or monument’s website.')}</p>` };
  }

  // ---- 21 · Dinastías y patrones (3.19, según Jay Bonner, «Islamic Geometric Patterns», 2017, cap. 1)
  // Fechas de los títulos de Bonner; almorávides, almohades, nazaríes, meriníes, mudéjar, iljanes, timúridas, mogoles y saadíes, de su apartado
  // «Occidente» y «Oriente tras los mongoles», con las fechas habituales. Los enlaces van solo a patrones de la app que son de esa dinastía.
  const DIN = [
    [642, 750, 'Omeyas', 'Umayyads', 'Damasco', 'Damascus', 'Heredan los mosaicos y las celosías de Siria; sus patrones todavía son sencillos, de cuadrícula y compás.', 'They inherit the mosaics and window grilles of Syria; their patterns are still simple, made with grids and compasses.', ['omeyas', 'damasco']],
    [750, 1258, 'Abasíes', 'Abbasids', 'Bagdad', 'Baghdad', 'Fundan Bagdad (762) y reúnen allí artesanos de todo el imperio. En sus tierras, y con sus gobernadores de Kairuán, aparecen las primeras estrellas.', 'They found Baghdad (762) and gather craftsmen from the whole empire there. In their lands, and with their governors in Kairouan, the first stars appear.', ['kairuan', 'bagdad', 'mustansiriya']],
    [756, 929, 'Omeyas de al-Ándalus', 'Umayyads of al-Andalus', 'Córdoba', 'Córdoba', 'El único omeya que escapa de los abasíes llega a al-Ándalus y hace de Córdoba su capital. La Mezquita junta lo sirio con lo local.', 'The only Umayyad to escape the Abbasids reaches al-Andalus and makes Córdoba his capital. The Mosque mixes Syrian and local traditions.', ['cordoba']],
    [819, 999, 'Samaníes', 'Samanids', 'Bujará', 'Bukhara', 'Recuperan la lengua y la cultura persas. En sus mausoleos de ladrillo ya hay estrellas de seis sacadas de una red de polígonos.', 'They revive Persian language and culture. Their brick mausoleums already show six-pointed stars taken from a polygon grid.', []],
    [840, 1212, 'Karajánidas', 'Qarakhanids', 'Kashgar y Uzgen', 'Kashgar and Uzgen', 'Pueblos turcos de Asia central. Trabajan el ladrillo y el estuco de un solo color, como sus vecinos del este.', 'Turkic peoples of Central Asia. They work single-colour brick and stucco, like their eastern neighbours.', ['karakhanid']],
    [868, 905, 'Tuluníes', 'Tulunids', 'El Cairo', 'Cairo', 'Duran poco, pero en los arcos de la mezquita de Ibn Tulun hay compás, redes de polígonos y algunas de las primeras estrellas.', 'They last only a short time, but the arches of the Ibn Tulun mosque show compass work, polygon grids and some of the first stars.', ['ibn-tulun']],
    [909, 1171, 'Fatimíes', 'Fatimids', 'El Cairo', 'Cairo', 'Fundan El Cairo (969). Su arte llega hasta Sicilia, donde artesanos de su escuela trabajan para los reyes normandos.', 'They found Cairo (969). Their art reaches Sicily, where craftsmen of their school work for the Norman kings.', ['palatina']],
    [963, 1187, 'Gaznavíes', 'Ghaznavids', 'Gazni', 'Ghazni', 'Desde Afganistán llevan las estrellas de ladrillo hasta el norte de la India. Su arte marca a selyúcidas y gúridas.', 'From Afghanistan they carry brick stars to northern India. Their art shapes the Seljuks and Ghurids.', []],
    [1038, 1194, 'Grandes selyúcidas', 'Great Seljuks', 'Isfahán', 'Isfahan', 'Con ellos los patrones llegan a la madurez: torres y cúpulas de ladrillo con estrellas de cinco, ocho y diez.', 'With them patterns reach maturity: brick towers and domes with five-, eight- and ten-pointed stars.', ['jarraqan']],
    [1077, 1307, 'Selyúcidas de Rum', 'Seljuks of Rum', 'Konya', 'Konya', 'En Anatolia tallan en piedra y madera patrones muy complejos. Como se libraron de la destrucción mongola, se conserva mucho.', 'In Anatolia they carve very complex patterns in stone and wood. As they escaped the Mongol destruction, much of it survives.', ['konya', 'esrefoglu']],
    [1040, 1147, 'Almorávides', 'Almoravids', 'Marrakech', 'Marrakesh', 'Llegan del Sáhara y unen el Magreb con al-Ándalus. Su ornamento es sobrio.', 'They come from the Sahara and join the Maghreb with al-Andalus. Their ornament is sober.', []],
    [1121, 1269, 'Almohades', 'Almohads', 'Marrakech y Sevilla', 'Marrakesh and Seville', 'Aún más austeros: más geometría y menos adorno. Sevilla es su capital en al-Ándalus.', 'Even more austere: more geometry and less ornament. Seville is their capital in al-Andalus.', []],
    [1148, 1215, 'Gúridas', 'Ghurids', 'Herat', 'Herat', 'Dominan el sistema de cinco, el de las estrellas de diez. A su época pertenece la Gran Mezquita de Herat.', 'They master the fivefold system, that of ten-pointed stars. The Great Mosque of Herat belongs to their time.', ['herat']],
    [1238, 1492, 'Nazaríes', 'Nasrids', 'Granada', 'Granada', 'Desde 1238 en Granada. El arte andalusí llega a su madurez en los alicatados y yeserías de la Alhambra, con muchos patrones del sistema de cuatro.', 'In Granada from 1238. Andalusian art reaches maturity in the tilework and stucco of the Alhambra, with many patterns from the fourfold system.', ['alhambra', 'alhambra-barca', '@Alhambra']],
    [1244, 1465, 'Meriníes', 'Marinids', 'Fez', 'Fez', 'Contemporáneos y aliados de los nazaríes: sus madrasas de Fez y la necrópolis de Chella usan los mismos sistemas.', 'Contemporaries and allies of the Nasrids: their madrasas in Fez and the Chellah necropolis use the same systems.', ['chella']],
    [1250, 1517, 'Mamelucos', 'Mamluks', 'El Cairo', 'Cairo', 'Puertas de bronce, púlpitos de madera y Coranes con estrellas de todas las familias. Paran a los mongoles en 1260.', 'Bronze doors, wooden pulpits and Qur’ans with stars of every family. They stop the Mongols in 1260.', ['cairo-hasan', 'cairo-qaytbay']],
    [1256, 1335, 'Iljanes', 'Ilkhanids', 'Tabriz', 'Tabriz', 'Tras la destrucción mongola, Irán vuelve a construir: el complejo de Natanz.', 'After the Mongol destruction, Iran builds again: the Natanz complex.', ['abd-al-samad']],
    [1250, 1600, 'Mudéjar', 'Mudéjar', 'Sevilla y Toledo', 'Seville and Toledo', 'Artesanos musulmanes que trabajan para reyes cristianos. El palacio de Pedro I en el Real Alcázar (1364) es su gran obra.', 'Muslim craftsmen working for Christian kings. Peter I’s palace in the Royal Alcázar (1364) is their masterpiece.', ['alcazar', '@Alcázar']],
    [1370, 1507, 'Timúridas', 'Timurids', 'Samarcanda y Herat', 'Samarkand and Herat', 'Cúpulas y portadas enormes de azulejo. De finales de su época es el rollo de Topkapi, con más de cien dibujos de patrones.', 'Huge tiled domes and portals. The Topkapı Scroll, with over a hundred pattern drawings, dates from the end of their time.', []],
    [1526, 1857, 'Mogoles', 'Mughals', 'Delhi y Agra', 'Delhi and Agra', 'Llevan la tradición a la India en piedra calada (jali) y taracea de mármol.', 'They take the tradition to India in pierced stone (jali) and marble inlay.', ['delhi', 'itimad', 'shah-jahan', 'thatta']],
    [1549, 1659, 'Saadíes', 'Saadians', 'Marrakech', 'Marrakesh', 'Zellige y yeso tallado en Marrakech, siguiendo la escuela de los meriníes.', 'Zellige and carved plaster in Marrakesh, following the Marinid school.', ['ben-yusuf']]
  ].sort((a, b) => a[0] - b[0]);
  function dinastias() {
    const A0 = 600, A1 = 1900, x = a => ((a - A0) / (A1 - A0) * 100).toFixed(1) + '%';
    const idx = typeof INDICE !== 'undefined' ? INDICE : [];
    const enl = ids => { const L = []; ids.forEach(i => { if (i[0] === '@') { const c = idx.filter(z => z.col === i.slice(1)); if (c.length) L.push(`<a href="${c[0].h}">${tr(`Colección ${i.slice(1) === 'Alcázar' ? 'del Alcázar' : 'de la Alhambra'} (${c.length})`, `${i.slice(1)} collection (${c.length})`)}</a>`); } else { const z = idx.find(z => z.id === i); if (z) L.push(`<a href="${z.h}">${esc(z.nombre)}</a>`); } }); return L; };
    const ejes = [700, 900, 1100, 1300, 1500, 1700].map(a => `<span style="left:${x(a)}">${a}</span>`).join('');
    return { t: tr('Dinastías y patrones', 'Dynasties and patterns'),
      h: `<p>${tr('Quién hizo qué, y cuándo. Cada barra va del primer al último año de la dinastía, sobre una regla del año 600 al 1900. Debajo, los patrones de la app que son de su tiempo y de su tierra.', 'Who made what, and when. Each bar runs from the first to the last year of the dynasty, on a ruler from 600 to 1900. Below, the app’s patterns from their time and land.')}</p>
        <div class="din-eje" aria-hidden="true">${ejes}</div>
        <ol class="din">${DIN.map(d => { const L = enl(d[8]); return `<li><div class="din-barra" aria-hidden="true"><i style="left:${x(d[0])};width:${((d[1] - d[0]) / (A1 - A0) * 100).toFixed(1)}%"></i></div>
          <p class="din-t"><b>${tr(d[2], d[3])}</b> · ${d[2] === 'Mudéjar' ? tr('siglos XIII al XVI', '13th to 16th centuries') : d[0] + '–' + d[1]} · ${tr(d[4], d[5])}</p><p class="din-x">${tr(d[6], d[7])}</p>${L.length ? `<p class="din-l"><span>${tr('En la app:', 'In the app:')}</span>${L.join('')}</p>` : ''}</li>`; }).join('')}</ol>
        <p class="muted">${tr('Fuente: Jay Bonner, «Islamic Geometric Patterns: Their Historical Development and Traditional Methods of Construction» (Springer, 2017), capítulo 1; las fechas de las dinastías son las de sus títulos (las de Occidente y las posteriores a los mongoles, las habituales). Mudéjar no es una dinastía: es el arte de los musulmanes bajo reyes cristianos.', 'Source: Jay Bonner, “Islamic Geometric Patterns: Their Historical Development and Traditional Methods of Construction” (Springer, 2017), chapter 1; dynasty dates are those in his headings (for the West and after the Mongols, the usual ones). Mudéjar is not a dynasty: it is the art of Muslims under Christian kings.')}</p>` };
  }

  // ---- 22 · Cómo se diseñaban: familias, métodos y tratamiento de la línea (3.19, Jay Bonner, cap. 2)
  function metodos() {
    const H = typeof HANKIN !== 'undefined' ? HANKIN : null;
    const fam = H ? [['aguda', 67.5, tr('Aguda: abertura de 45°', 'Acute: 45° opening')], ['media', 45, tr('Mediana: 90°', 'Median: 90°')], ['obtusa', 22.5, tr('Obtusa: 135°', 'Obtuse: 135°')]]
      .map(([k, th, n]) => `<figure><div class="sab-svg">${H.svg('oct', th, true)}</div><figcaption>${n}</figcaption></figure>`).join('') : '';
    const M = [[tr('Red de polígonos', 'Polygonal technique'), tr('Se dibuja una red de polígonos, se ponen las líneas en el centro de cada lado y se borra la red. Es la más flexible: casi todos los patrones complejos salen así, y es la que usa «Explorar el ángulo».', 'A polygon grid is drawn, the lines are placed on the middle of each side and the grid is erased. It is the most flexible: almost all complex patterns come from it, and it is the one “Explore the angle” uses.')],
      [tr('Unir puntos', 'Point joining'), tr('Se divide la circunferencia y se unen los puntos saltando unos cuantos. Así se trazan las estrellas en Estrellas y Rosetas.', 'The circle is divided and points are joined, skipping some. This is how stars are drawn in Stars and Rosettes.')],
      [tr('Cuadrícula', 'Grid method'), tr('Se siguen las líneas de una cuadrícula o de una red de triángulos. Sirve para los patrones más antiguos y sencillos.', 'The lines of a square or triangular grid are followed. It suits the oldest and simplest patterns.')],
      [tr('Radios prolongados', 'Extended parallel radii'), tr('Se trazan paralelas a los radios de una estrella y se alargan hasta cruzarse: así sale la cinta.', 'Lines parallel to a star’s radii are drawn and extended until they cross: that gives the strap.')],
      [tr('Compás', 'Compass work'), tr('Solo arcos y circunferencias que se cortan: los patrones curvos.', 'Only arcs and circles that cut each other: curved patterns.')]];
    const T = [[tr('Línea', 'Line'), tr('Una línea sola, como al repasar en Trazar.', 'A single line, as when inking in Trace.')],
      [tr('Cinta', 'Widened line'), tr('La línea se ensancha y se dibujan sus dos bordes (el rotulador de la app lo hace).', 'The line is widened and both edges are drawn (the app’s marker does this).')],
      [tr('Entrelazado', 'Interweaving'), tr('La cinta pasa por encima y por debajo, alternando en cada cruce.', 'The strap goes over and under, alternating at each crossing.')],
      [tr('Piezas de color', 'Coloured tiles'), tr('Cada hueco entre líneas es una pieza de un color: el alicatado.', 'Each gap between lines is a piece of one colour: tilework.')]];
    return { t: tr('Cómo se diseñaban: familias y métodos', 'How they were designed: families and methods'),
      h: `<p>${tr('Jay Bonner ordena los patrones por la abertura de las dos líneas que se cruzan en el centro de cada lado de la red. Hay tres familias de un punto por lado, aguda, mediana y obtusa, y una cuarta, «de dos puntos». Aquí, la red de octógonos y cuadrados con las tres:', 'Jay Bonner sorts patterns by the opening of the two lines that cross at the middle of each side of the grid. There are three one-point families, acute, median and obtuse, and a fourth, “two-point”. Here, the octagon-and-square grid with all three:')}</p>
        <div class="sab-grid">${fam}</div>
        <p>${tr('Abertura = 180° − 2 × el ángulo de contacto. Con triángulos, hexágonos y dodecágonos las aberturas son 60°, 90° y 120°; con cuadrados y octógonos, 45°, 90° y 135°; con decágonos (sistema de cinco), 36°, 72° y 108°. En la familia de dos puntos, cada lado se divide en tercios o en cuartos y las líneas salen de dos puntos; casi siempre se dibujan como cinta o entrelazado.', 'Opening = 180° − 2 × the contact angle. With triangles, hexagons and dodecagons the openings are 60°, 90° and 120°; with squares and octagons, 45°, 90° and 135°; with decagons (fivefold system), 36°, 72° and 108°. In the two-point family, each side is divided into thirds or quarters and the lines start from two points; they are nearly always drawn as a strap or interwoven.')}</p>
        <div class="ops"><button id="sab2-hk">⭐ ${tr('Prueba las familias', 'Try the families')}</button></div>
        <h3>${tr('Cinco maneras de diseñar', 'Five ways to design')}</h3><dl class="sab2-dl">${M.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
        <h3>${tr('Cuatro maneras de dibujar la línea', 'Four line treatments')}</h3><dl class="sab2-dl">${T.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
        <p class="muted">${tr('Fuente: Jay Bonner, «Islamic Geometric Patterns» (2017), capítulos 2 y 3.', 'Source: Jay Bonner, “Islamic Geometric Patterns” (2017), chapters 2 and 3.')}</p>` };
  }

  const ORDEN = [proporciones, roseton, angulos, dentro, colorSim, viaje, materiales, fuentes, errores, visita, conexiones, dinastias, metodos, exponer];
  function pintar() {
    const el = document.getElementById('saber2'); if (!el) return;
    let abiertas = {}; try { abiertas = JSON.parse(localStorage.getItem('mosaicos-saber2-v1') || '{}') || {}; } catch (e) { }
    el.innerHTML = ORDEN.map((fn, i) => { const s = fn(); return `<details class="tarj sab2" data-i="${i}"${abiertas[i] ? ' open' : ''}><summary><h2 class="sab2-t">${s.t}</h2></summary><div class="sab2-c">${s.h}</div></details>`; }).join('');
    el.querySelectorAll('details.sab2').forEach(d => d.addEventListener('toggle', () => { abiertas[d.dataset.i] = d.open; try { localStorage.setItem('mosaicos-saber2-v1', JSON.stringify(abiertas)); } catch (e) { } }));
    pintarNudo(3);
    document.getElementById('sab2-redes').onclick = e => { const b = e.target.closest('[data-r]'); if (b) pintarNudo(+b.dataset.r); };
    const g = document.getElementById('sab2-giro'), txt = document.getElementById('sab2-gtxt'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let giro = 0;
    const girar = d => { giro = (giro + d) % 360; g.style.transition = quieto ? 'none' : 'transform .6s ease'; g.style.transformOrigin = '90px 90px'; g.style.transform = `rotate(${giro}deg)`;
      txt.textContent = giro % 180 ? tr('Girado un cuarto de vuelta: donde había un 1 ahora hay un 2. La forma es la misma y los colores se han intercambiado.', 'Turned a quarter turn: where there was a 1 there is now a 2. The shape is the same and the colours have swapped.') : tr('Girado media vuelta (o vuelta entera): cada número cae sobre uno igual. Los colores no cambian.', 'Turned half a turn (or a full turn): each number lands on an equal one. The colours do not change.'); };
    const hk = document.getElementById('sab2-hk'); if (hk && typeof HANKIN !== 'undefined') hk.onclick = () => HANKIN.abrir('oct');
    document.getElementById('sab2-g90').onclick = () => girar(90); document.getElementById('sab2-g180').onclick = () => girar(180);
  }
  return { pintar, REDES, ang };
})();
if (typeof module !== 'undefined') module.exports = SABER2;
