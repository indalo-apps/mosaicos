/* ===== 3.54 · Matemáticas: seis temas de la matemática que hay debajo de cada dibujo, con lo que se calcula en la propia app.
   Pantalla #matematicas (tarjeta «Matemáticas» en Inicio). No repite «Saber más» (que ya trae teselaciones, nudos, girih y proporciones):
   aquí van las ideas que lo explican: Gauss–Wantzel, las 17 maneras de sumar 360°, el ángulo de Hankin, las razones del compás,
   la simetría de una estrella y la restricción cristalográfica. Todos los números salen de cuentas hechas aquí (nada escrito a mano
   que pueda contradecirse) y los dibujos se generan en el momento. © 2026 Carlos Moreno Otto. */
const MATES = (function () {
  const f = v => +v.toFixed(2);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const EN_ = () => typeof EN !== 'undefined' && !!EN;
  const T = (es, en) => EN_() ? en : es;
  const nf = (v, d = 2) => { const t = (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toString(); return EN_() ? t : t.replace('.', ','); };
  const svg = (vb, cuerpo, etq, w = 220) => `<svg viewBox="${vb}" width="${w}" role="img" aria-label="${esc(etq)}" class="sab2-svg">${cuerpo}</svg>`;
  const pol = (c, r, a) => [c[0] + r * Math.cos(a * Math.PI / 180), c[1] - r * Math.sin(a * Math.PI / 180)];
  const PT = p => f(p[0]) + ',' + f(p[1]);
  const porQue = contenido => `<details class="mat-porque"><summary>${T('¿Por qué?', 'Why?')}</summary>${contenido}</details>`;

  // ---------- Cuentas (se pueden probar sin navegador) ----------
  const FERMAT = [3, 5, 17, 257, 65537];                       // los únicos primos de Fermat conocidos (2^(2^k) + 1)
  const factores = n => { const m = []; for (let p = 2, r = n; r > 1; p++) { let e = 0; while (r % p === 0) { r /= p; e++; } if (e) m.push([p, e]); if (p * p > r && r > 1) { m.push([r, 1]); break; } } return m; };
  // Gauss (1796) y Wantzel (1837): el n-gono regular se construye con regla y compás si y solo si n = 2^k × (primos de Fermat distintos)
  const constructible = n => factores(n).every(([p, e]) => p === 2 || (FERMAT.includes(p) && e === 1));
  const motivo = n => { const ff = factores(n).filter(([p, e]) => p !== 2 && !(FERMAT.includes(p) && e === 1)); return ff.length ? ff[0] : null; };
  const cuerda = (R, n) => 2 * R * Math.sin(Math.PI / n);
  const ang = n => 180 * (n - 2) / n;
  // Las maneras de rodear un punto con polígonos regulares (de 3 a 42 lados) cuyos ángulos suman 360°
  function vertices() {
    const out = []; const rec = (ini, resto, cur) => { if (Math.abs(resto) < 1e-9) { out.push(cur.slice()); return; }
      for (let n = ini; n <= 42; n++) { const a = ang(n); if (a <= resto + 1e-9) { cur.push(n); rec(n, resto - a, cur); cur.pop(); } } };
    rec(3, 360, []); return out;
  }
  // Las 11 teselaciones por polígonos regulares (3 regulares y 8 semirregulares), por el orden de los polígonos alrededor de cada vértice
  const TESELAN = ['3.3.3.3.3.3', '4.4.4.4', '6.6.6', '3.3.3.3.6', '3.3.3.4.4', '3.3.4.3.4', '3.6.3.6', '3.4.6.4', '3.12.12', '4.8.8', '4.6.12'];
  const clave = a => a.slice().sort((x, y) => x - y).join('.');
  const tesela = a => TESELAN.filter(t => clave(t.split('.').map(Number)) === clave(a));
  // Giros que caben en una red de puntos: 2·cos(360°/k) tiene que ser un número entero (k = 1, 2, 3, 4 o 6)
  const entero = k => Math.abs(2 * Math.cos(2 * Math.PI / k) - Math.round(2 * Math.cos(2 * Math.PI / k))) < 1e-9;
  const ORDENES_RED = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12].filter(entero);   // → 1, 2, 3, 4, 6
  const divisores = n => { const d = []; for (let k = 1; k <= n; k++) if (n % k === 0) d.push(k); return d; };
  const cabenEn = n => divisores(n).filter(k => ORDENES_RED.includes(k) && k > 1);
  // Anchura entre lados opuestos de un polígono regular par, en lados: cot(180°/n)
  const anchura = n => 1 / Math.tan(Math.PI / n);

  // ---------- 1 · Dividir la circunferencia ----------
  const ST = { n: 7, R: 10, ns: 5, extendido: false, ejes: false, giros: 0, redGirada: false };
  function dividir() {
    return { t: T('Dividir la circunferencia: ¿qué se puede con regla y compás?', 'Dividing the circle: what can be done with ruler and compass?'),
      h: `<p>${T('Compara 5, 7 y 8 partes. ¿En qué casos puedes repartir los puntos exactamente con regla y compás?', 'Compare 5, 7 and 8 parts. In which cases can you space the points exactly with straightedge and compass?')}</p>
        <div class="mat-campo" role="group" aria-label="${T('Comparar divisiones', 'Compare divisions')}">
          ${[5, 7, 8].map(n => `<button type="button" data-mat-n="${n}" aria-pressed="${ST.n === n}">${T(`${n} partes`, `${n} parts`)}</button>`).join('')}
        </div>
        <div class="mat-campo" role="group" aria-label="${T('Número de partes', 'Number of parts')}"><button type="button" id="mat-n-menos" aria-label="${T('Una parte menos', 'One part fewer')}">−</button><output id="mat-n" aria-live="polite"></output><button type="button" id="mat-n-mas" aria-label="${T('Una parte más', 'One part more')}">+</button>
          <span class="mat-r"><label for="mat-R">${T('Radio (cm)', 'Radius (cm)')}</label> <input id="mat-R" type="number" inputmode="decimal" min="1" max="50" step="0.5" value="${ST.R}"></span></div>
        <div class="sab2-fila"><figure id="mat-fig"></figure><div id="mat-txt" aria-live="polite"></div></div>
        ${porQue(`<p>${T('El teorema de Gauss–Wantzel dice que la división exacta es posible si y solo si n es una potencia de 2 multiplicada por primos de Fermat distintos. Los que se conocen son 3, 5, 17, 257 y 65 537.', 'The Gauss–Wantzel theorem says that exact division is possible if and only if n is a power of 2 multiplied by distinct Fermat primes. The known ones are 3, 5, 17, 257 and 65,537.')}</p>
          <p>${T('La cuerda se obtiene al partir en dos el triángulo formado por dos radios y un lado del polígono. Cada mitad tiene hipotenusa R y ángulo central 180° / n, de modo que la cuerda mide 2 · R · sen(180° / n).', 'Bisect the triangle formed by two radii and a side of the polygon. Each half has hypotenuse R and central angle 180° / n, so the chord is 2 · R · sin(180° / n).')}</p>
          <p id="mat-lista"></p>`)}
        <div class="ops"><a class="btn" href="#aprender">${T('Ver las construcciones', 'See the constructions')}</a></div>` };
  }
  function pintarDivision() {
    const n = ST.n, R = ST.R, ok = constructible(n), c = [100, 100], r = 78;
    document.getElementById('mat-n').textContent = T(`${n} partes`, `${n} parts`);
    document.getElementById('mat-n-menos').disabled = n <= 3; document.getElementById('mat-n-mas').disabled = n >= 40;
    document.querySelectorAll('[data-mat-n]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.matN) === n));
    const P = Array.from({ length: n }, (_, k) => pol(c, r, 90 + 360 * k / n));
    const cuerpo = `<circle cx="100" cy="100" r="${r}" class="l2"/><polygon points="${P.map(PT).join(' ')}" class="${ok ? 'l1' : 'l1 sab2-mal'}"/>` +
      `<line x1="${f(P[0][0])}" y1="${f(P[0][1])}" x2="${f(P[1][0])}" y2="${f(P[1][1])}" class="l3"/>` + P.map(p => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="2.6" class="pt"/>`).join('') + `<circle cx="100" cy="100" r="2.4" class="pt"/>`;
    document.getElementById('mat-fig').innerHTML = svg('0 0 200 200', cuerpo, T(`${n} puntos iguales sobre una circunferencia, unidos en un polígono ${ok ? 'que se puede construir exacto' : 'que no se puede construir exacto'}`, `${n} equal points on a circle, joined into a polygon ${ok ? 'that can be built exactly' : 'that cannot be built exactly'}`), 200) +
      `<figcaption>${T('El lado grueso es la cuerda.', 'The thick side is the chord.')}</figcaption>`;
    const fac = factores(n).map(([p, e]) => p + (e > 1 ? `<sup>${e}</sup>` : '')).join(' × ');
    const m = motivo(n);
    const why = ok ? T('Todos sus factores primos distintos de 2 son primos de Fermat y no se repiten.', 'Every prime factor other than 2 is a Fermat prime and none repeats.')
      : (FERMAT.includes(m[0]) ? T(`El ${m[0]} aparece ${m[1]} veces: un primo de Fermat solo puede aparecer una.`, `${m[0]} appears ${m[1]} times: a Fermat prime can appear only once.`)
        : T(`El factor ${m[0]} no es un primo de Fermat (los únicos que se conocen son 3, 5, 17, 257 y 65 537).`, `The factor ${m[0]} is not a Fermat prime (the only known ones are 3, 5, 17, 257 and 65,537).`));
    document.getElementById('mat-txt').innerHTML = `<p><b>${n} = ${fac}</b></p><p>${ok ? '✓ ' + T('Se puede con regla y compás, exacto.', 'It can be done exactly with ruler and compass.') : '✗ ' + T('No se puede con regla y compás.', 'It cannot be done with ruler and compass.')} ${why}</p>` +
      `<p>${T('Con radio', 'With radius')} ${nf(R, 1)} cm: ${T('ángulo central', 'central angle')} ${nf(360 / n)}° · ${T('cuerda', 'chord')} ${nf(cuerda(R, n))} cm.` + (ok ? '' : ' ' + T('En el papel se divide por tanteo con esa abertura, repartiendo el error sobrante entre todas las divisiones.', 'On paper it is divided by trial with that opening, spreading the leftover error across all the divisions.')) + '</p>';
    const ex = [], no = []; for (let k = 3; k <= 24; k++) (constructible(k) ? ex : no).push(k);
    document.getElementById('mat-lista').textContent = T(`Exactas hasta 24: ${ex.join(', ')}. No exactas: ${no.join(', ')}.`, `Exact up to 24: ${ex.join(', ')}. Not exact: ${no.join(', ')}.`);
  }

  // ---------- 2 · Rodear un punto ----------
  const forma = (puntos, clase) => `<polygon points="${puntos.map(PT).join(' ')}" class="${clase}"/>`;
  const colorPieza = n => n === 4 ? 'sab2-b' : 'sab2-a';
  const formulaAngulos = lados => lados.map(n => nf(ang(n)) + '°').join(' + ') + ' = 360°';

  function dibujarOrden(orden) {
    let inicio = 90;
    const piezas = orden.map(n => {
      const exterior = 360 / n, c = [68, 62], puntos = [c];
      let a = inicio;
      for (let i = 1; i < n; i++, a += exterior) puntos.push(pol(puntos[i - 1], 29, a));
      inicio += ang(n);
      return forma(puntos, 'l1 ' + colorPieza(n));
    }).join('');
    const nombre = orden.join('.');
    return `<figure>${svg('0 0 136 124', piezas + '<circle cx="68" cy="62" r="2" class="pt"/>', T(`Orden de polígonos ${nombre} alrededor del vértice`, `Polygon order ${nombre} around the vertex`), 136)}
      <figcaption><b>${nombre}</b></figcaption></figure>`;
  }

  function pintarVertice() {
    const red = HANKIN.REDES.oct, base = red.pol(), [x, y] = base[0][0];
    const piezas = [];
    for (let i = -1; i <= 2; i++) for (let j = -1; j <= 1; j++) {
      for (const poligono of base) {
        const puntos = poligono.map(p => [p[0] + i * red.v1[0] - x, p[1] + j * red.v2[1] - y]);
        const indice = puntos.findIndex(p => Math.hypot(...p) < 1e-8);
        piezas.push({ puntos: puntos.map(p => p.map(v => 48 * v)), indice });
      }
    }
    const principales = piezas.filter(p => p.indice >= 0);
    const vecinas = ST.extendido ? piezas.filter(p => p.indice < 0).map(p => forma(p.puntos, 'l1 mat-vecina')).join('') : '';
    const figuras = principales.map(p => forma(p.puntos, 'l1 ' + colorPieza(p.puntos.length))).join('');
    const marcas = principales.map(({ puntos, indice }) => {
      const n = puntos.length;
      const radial = (j, r) => { const p = puntos[(indice + j + n) % n]; return p.map(v => v * r / Math.hypot(...p)); };
      const centro = puntos.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]);
      const [tx, ty] = centro.map(v => v * 31 / Math.hypot(...centro));
      return `<path d="M${PT(radial(1, 16))} A16 16 0 0 1 ${PT(radial(-1, 16))}" class="l1"/>
        <text x="${f(tx)}" y="${f(ty)}" class="tx mat-grados">${nf(ang(n))}°</text>`;
    }).join('');
    const nombre = ST.extendido
      ? T('Mosaico 4.8.8 extendido con el vértice inicial marcado', 'Extended 4.8.8 tiling with the original vertex marked')
      : T('Un cuadrado y dos octógonos alrededor de un vértice, con los ángulos interiores marcados', 'A square and two octagons around a vertex, with their interior angles marked');
    document.getElementById('mat-vertice').innerHTML = svg('-132 -124 264 224', vecinas + figuras + marcas + '<circle r="2.8" class="pt"/>', nombre, 320);
    document.getElementById('mat-extender').setAttribute('aria-pressed', ST.extendido);
    document.getElementById('mat-estado-vertice').textContent = nombre;
  }

  function rodear() {
    const V = vertices(), N = V.filter(v => tesela(v).length).length;
    const chips = V.map(v => {
      const t = tesela(v), nombre = v.join('.');
      const estado = t.length ? T('Forma una teselación uniforme', 'Forms a uniform tiling')
        : nombre === '3.3.4.12' ? T('Requiere otros tipos de vértice', 'Needs other vertex types')
          : T('No se puede prolongar', 'Cannot be extended');
      return `<li class="${t.length ? 'mat-si' : 'mat-no'}"><b>${t.length ? t.join(' · ') : nombre}</b><span>${estado}</span></li>`;
    }).join('');
    return { t: T('Rodear un punto: del vértice al mosaico', 'Surrounding a point: from vertex to tiling'),
      h: `<div class="mat-ejemplo">
          <div id="mat-vertice"></div>
          <div><h3>4.8.8</h3>
            <p>${T('Alrededor de este punto encajan un cuadrado y dos octógonos regulares del mismo lado.', 'A square and two regular octagons of equal side length fit around this point.')}</p>
            <p class="mat-suma">${formulaAngulos([4, 8, 8])}</p>
            <div class="ops">
              <button type="button" id="mat-extender" aria-pressed="false">${T('Extender el mosaico', 'Extend the tiling')}</button>
              <button type="button" data-mat-hankin>${T('Dibujar la estrella', 'Draw the star')}</button>
            </div>
            <span class="sr-only" id="mat-estado-vertice" role="status"></span>
          </div>
        </div>
        <details class="mat-porque"><summary>${T(`Ver las ${V.length} combinaciones de 360°`, `See all ${V.length} combinations that add up to 360°`)}</summary>
          <p>${T(`Los ángulos suman 360° en ${V.length} combinaciones de polígonos regulares, agrupadas por piezas. A veces las mismas piezas admiten varios órdenes. Al unir las piezas lado con lado, ${N} de estas combinaciones dan lugar a ${TESELAN.length} teselaciones uniformes. Sus simetrías permiten llevar cualquier vértice a cualquier otro.`, `The angles add up to 360° in ${V.length} combinations of regular polygons, grouped by the pieces used. Sometimes the same pieces can be arranged in several orders. Joining the pieces edge to edge, ${N} of these combinations produce ${TESELAN.length} uniform tilings. Their symmetries can carry any vertex to any other.`)}</p>
          <ul class="mat-chips">${chips}</ul>
          <p>${T('Tres triángulos y dos cuadrados dan dos mosaicos uniformes distintos según el orden de las piezas.', 'Three triangles and two squares give two different uniform tilings depending on the order of the pieces.')}</p>
          <div class="mat-comparacion">${[[3, 3, 3, 4, 4], [3, 3, 4, 3, 4]].map(dibujarOrden).join('')}</div>
          <p>${T('La combinación 3.3.4.12 puede aparecer en un mosaico que combine varios tipos de vértice. En 3.7.42 los ángulos suman 360°. Al extender el mosaico, el heptágono y la pieza de 42 lados tendrían que alternarse alrededor del triángulo, lo que es imposible con tres lados.', 'The 3.3.4.12 combination can appear in a tiling that mixes several vertex types. The angles of 3.7.42 add up to 360°. Extending the tiling would require alternating heptagons and 42-sided tiles around a triangle, which is impossible with three sides.')}</p>
          <div class="ops"><a class="btn" href="#saber">${T('Ver las redes dibujadas', 'See the nets drawn')}</a></div>
        </details>` };
  }

  // ---------- 3 · El ángulo de contacto ----------
  function hankin() {
    const H = typeof HANKIN !== 'undefined' ? HANKIN : null; if (!H) return { t: T('El ángulo de contacto', 'The contact angle'), h: '' };
    const dd = [H.FAM.cuatro.obtusa, H.FAM.cuatro.media, H.FAM.cuatro.aguda];
    const fig = th => `<figure><div class="sab-svg">${H.svg('oct', th, true)}</div><figcaption><b>θ = ${nf(th, 1)}°</b> · ${T('abertura', 'opening')} ${nf(180 - 2 * th, 1)}°</figcaption></figure>`;
    const fa = k => `${nf(180 - 2 * H.FAM[k].aguda, 0)}°, ${nf(180 - 2 * H.FAM[k].media, 0)}° ${T('y', 'and')} ${nf(180 - 2 * H.FAM[k].obtusa, 0)}°`;
    return { t: T('El ángulo de contacto: una sola cuenta para todas las estrellas', 'The contact angle: one calculation for every star'),
      h: `<p>${T('En el método de Hankin, sobre una red de polígonos, del punto medio de cada lado salen dos líneas que forman con el lado el mismo ángulo θ, el ángulo de contacto. Entre las dos queda una abertura de 180° − 2θ. Cambiar θ cambia toda la estrella: una sola cuenta describe todas las redes. Aquí, la red 4.8.8 con tres valores.',
        'In Hankin’s method, on a net of polygons, two lines leave the midpoint of each side making the same angle θ with it, the contact angle. Between them there is an opening of 180° − 2θ. Changing θ changes the whole star: one calculation describes every net. Here, the 4.8.8 net with three values.')}</p>
        <div class="sab-grid">${dd.map(fig).join('')}</div>
        <p>${T(`Jay Bonner clasifica los patrones por esa abertura: ${fa('reg')} en el sistema de polígonos regulares (redes de triángulos, hexágonos, dodecágonos) y ${fa('cuatro')} en los sistemas de cuatro (cuadrados y octógonos), según salgan estrellas agudas, medianas u obtusas.`,
        `Jay Bonner classifies patterns by that opening: ${fa('reg')} in the regular-polygon system (nets of triangles, hexagons, dodecagons) and ${fa('cuatro')} in the four-fold systems (squares and octagons), for acute, median or obtuse stars.`)}</p>
        <div class="ops"><button type="button" id="mat-hk" data-mat-hankin>${T('Explorar el ángulo', 'Explore the angle')}</button></div>` };
  }

  // ---------- 4 · Las razones del compás ----------
  function razones() {
    const H = typeof HANKIN !== 'undefined' ? HANKIN : null, celda = k => H && H.REDES[k] ? H.REDES[k].v1[0] : null;
    const fila = [[4, '1', 'cuad'], [6, '√3', 'hex'], [8, '1 + √2', 'oct'], [10, '√(5 + 2√5)', null], [12, '2 + √3', 't12']];
    const trs = fila.map(([n, ex, k]) => `<tr><th scope="row">${n}</th><td>${ex}</td><td>${nf(anchura(n), 3)}</td><td>${k && celda(k) != null ? nf(celda(k), 3) : '—'}</td></tr>`).join('');
    return { t: T('Las razones del compás: √2, √3, la plata y el oro', 'The numbers behind the compass: √2, √3, silver and gold'),
      h: `<p>${T('Si el lado del octógono mide 1, entre dos lados opuestos hay 1 + √2 unidades. Esa es la razón de plata y también la distancia entre los centros de dos octógonos vecinos de la red 4.8.8.',
        'If the octagon has side length 1, its opposite sides are 1 + √2 units apart. This is the silver ratio and also the distance between the centres of two neighbouring octagons in the 4.8.8 grid.')}</p>
        <table class="mat-tabla"><caption>${T('Polígonos regulares con lado 1', 'Regular polygons with side 1')}</caption><thead><tr><th scope="col">n</th><th scope="col">${T('Anchura (exacta)', 'Width (exact)')}</th><th scope="col">${T('Anchura (decimal)', 'Width (decimal)')}</th><th scope="col">${T('Celda de la red en la app', 'Net cell in the app')}</th></tr></thead><tbody>${trs}</tbody></table>
        <p>${T('En un pentágono regular, la razón áurea mide otra cosa: la diagonal equivale a φ = (1 + √5) / 2 ≈ 1,618 veces el lado.', 'In a regular pentagon, the golden ratio measures something different: the diagonal is φ = (1 + √5) / 2 ≈ 1.618 times the side length.')}</p>
        ${porQue(`<p>${T('Une el centro del polígono con el punto medio de un lado y con uno de sus extremos. El triángulo rectángulo tiene un ángulo de 180° / n en el centro y un cateto de medio lado. La anchura entre lados opuestos es el doble del otro cateto: 1 / tan(180° / n) cuando el lado mide 1.', 'Join the centre of the polygon to the midpoint and an endpoint of a side. The right triangle has an angle of 180° / n at the centre and a leg half a side long. The distance between opposite sides is twice the other leg: 1 / tan(180° / n) when the side length is 1.')}</p>`)}` };
  }

  // ---------- 5 · Giros y espejos ----------
  function simetria() {
    return { t: T('Giros y espejos: la simetría de una estrella', 'Turns and mirrors: the symmetry of a star'),
      h: `<p>${T('Gira la estrella y sigue la punta marcada. Después, muestra los ejes de espejo y prueba con otro número de puntas.', 'Rotate the star and follow the marked point. Then show the mirror axes and try a different number of points.')}</p>
        <div class="mat-campo" role="group" aria-label="${T('Número de puntas', 'Number of points')}"><button type="button" id="mat-s-menos" aria-label="${T('Una punta menos', 'One point fewer')}">−</button><output id="mat-s" aria-live="polite"></output><button type="button" id="mat-s-mas" aria-label="${T('Una punta más', 'One point more')}">+</button></div>
        <div class="ops"><button type="button" id="mat-girar"></button><label class="row mat-opcion"><input id="mat-ejes" type="checkbox"${ST.ejes ? ' checked' : ''}> ${T('Mostrar ejes', 'Show mirror axes')}</label></div>
        <div class="sab2-fila"><figure id="mat-sfig"></figure><div id="mat-stxt" aria-live="polite"></div></div>
        <p class="sr-only" id="mat-giro-estado" role="status"></p>
        ${porQue(`<p>${T('En una estrella regular de n puntas, las puntas se reparten por igual en una vuelta. Cada múltiplo de 360° / n lleva una punta a otra. Hay n giros, incluido el giro nulo, y n reflexiones. Las 2n simetrías forman el grupo diedral D<sub>n</sub>.', 'A regular n-pointed star spaces its points evenly around a full turn. Each multiple of 360° / n carries a point to another point. There are n rotations, including the zero turn, and n reflections. These 2n symmetries form the dihedral group D<sub>n</sub>.')}</p>`)}
        <p class="muted">${T('La última sección compara la simetría de una estrella con la del mosaico completo. En Teselador puedes explorar los 17 grupos de simetría del plano.', 'The last section compares the symmetry of a star with that of the whole tiling. You can explore all 17 plane symmetry groups in Teselador.')}</p>
        <div class="ops"><a class="btn" href="https://indalo-apps.github.io/teselador/">${T('Abrir Teselador', 'Open Teselador')}</a></div>` };
  }
  const puntosEstrella = (n, c, r, interior) => Array.from({ length: 2 * n }, (_, i) =>
    pol(c, i % 2 ? interior : r, 90 + 180 * i / n));
  function pintarSimetria() {
    const n = ST.ns, c = [100, 100], Re = 78, Ri = 40;
    document.getElementById('mat-s').textContent = T(`${n} puntas`, `${n} points`);
    document.getElementById('mat-s-menos').disabled = n <= 3; document.getElementById('mat-s-mas').disabled = n >= 16;
    let ejes = ''; for (let k = 0; k < n; k++) { const a = 90 + 180 * k / n, A = pol(c, 92, a), B = pol(c, 92, a + 180); ejes += `<line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" class="l2"/>`; }
    const a2 = 360 / n, S = pol(c, 24, 90), E = pol(c, 24, 90 + a2);
    const arco = `<path d="M${PT(S)} A24 24 0 ${a2 > 180 ? 1 : 0} 0 ${PT(E)}" class="l3"/>`;
    const estrella = forma(puntosEstrella(n, c, Re, Ri), 'l1 sab2-a');
    const dibujo = `<g id="mat-estrella-giro" class="mat-giratoria" style="transform:rotate(${-a2 * ST.giros}deg)">${estrella}<circle cx="100" cy="22" r="4" class="pt"/></g>
      <g id="mat-lineas-ejes"${ST.ejes ? '' : ' style="display:none"'}>${ejes}</g>${arco}<circle cx="100" cy="100" r="2.6" class="pt"/>`;
    document.getElementById('mat-sfig').innerHTML = svg('0 0 200 200', dibujo, T(`Estrella regular de ${n} puntas con una punta marcada`, `Regular ${n}-pointed star with one point marked`), 200) +
      `<figcaption>${T('El arco marca el giro mínimo. Los ejes aparecen como líneas a rayas.', 'The arc marks the smallest turn. The axes appear as dashed lines.')}</figcaption>`;
    document.getElementById('mat-girar').textContent = T(`Girar ${nf(a2)}°`, `Rotate ${nf(a2)}°`);
    const ejesPunta = n % 2 ? T(`cada eje pasa por una punta y por el hueco opuesto`, `each axis passes through one point and the opposite notch`)
      : T(`${n / 2} ejes pasan por dos puntas opuestas y otros ${n / 2} por dos huecos opuestos`, `${n / 2} axes pass through two opposite points and another ${n / 2} through two opposite notches`);
    document.getElementById('mat-stxt').innerHTML = `<ul class="sab2-lista"><li>${T('Giro mínimo', 'Smallest turn')}: 360° / ${n} = ${nf(a2)}°</li><li>${n} ${T('giros', 'turns')} (${T('múltiplos de ese ángulo', 'multiples of that angle')})</li><li>${n} ${T('ejes de espejo', 'mirror axes')}: ${ejesPunta}</li></ul>`;
  }

  // ---------- 6 · La restricción cristalográfica ----------
  function compararGiro() {
    const c = [100, 100], puntos = [49, 100, 151];
    const estrella = (centro, r, interior) => forma(puntosEstrella(5, centro, r, interior), 'l1 sab2-a');
    const red = puntos.flatMap(x => puntos.map(y => estrella([x, y], 17, 8))).join('');
    const guias = puntos.map(x => `<path d="M25 ${x}H175 M${x} 25V175" class="l2"/>`).join('');
    const marco = (id, dibujo) => `<g id="${id}" class="mat-giratoria">${dibujo}</g>`;
    const sola = T('Estrella aislada', 'Single star'), mosaico = T('Estrellas en una red cuadrada', 'Stars on a square grid');
    return `<div class="mat-comparacion">
      <figure>${svg('0 0 200 200', marco('mat-giro-sola', estrella(c, 71, 33)), sola, 200)}<figcaption>${sola}</figcaption></figure>
      <figure>${svg('0 0 200 200', guias + marco('mat-giro-red', red), mosaico, 200)}<figcaption>${mosaico}</figcaption></figure>
    </div>
    <div class="ops"><button type="button" id="mat-comparar" aria-pressed="false">${T('Girar ambas 72°', 'Rotate both 72°')}</button></div>
    <p id="mat-comparar-estado" role="status">${T('Las líneas a rayas marcan la posición inicial de la red.', 'The dashed lines mark the grid’s starting position.')}</p>`;
  }

  function pintarComparacion() {
    const girada = ST.redGirada;
    for (const id of ['mat-giro-sola', 'mat-giro-red']) {
      document.getElementById(id).style.transform = `rotate(${girada ? -72 : 0}deg)`;
    }
    document.getElementById('mat-comparar').setAttribute('aria-pressed', girada);
    document.getElementById('mat-comparar-estado').textContent = girada
      ? T('La estrella aislada coincide con su posición inicial. Las estrellas del mosaico ya no quedan sobre los cruces de la red original.', 'The single star matches its starting position. The stars in the tiling no longer lie on the crossings of the original grid.')
      : T('Las líneas a rayas marcan la posición inicial de la red.', 'The dashed lines mark the grid’s starting position.');
  }

  function restriccion() {
    const ks = [1, 2, 3, 4, 5, 6, 7, 8], tk = ks.map(k => {
      const v = 2 * Math.cos(2 * Math.PI / k);
      return `<tr><th scope="row">${k}</th><td>${entero(k) ? '' : '≈ '}${nf(v, 3)}</td><td>${entero(k) ? T('Sí', 'Yes') : T('No', 'No')}</td></tr>`;
    }).join('');
    const ns = [3, 4, 5, 6, 7, 8, 9, 10, 12, 16], tn = ns.map(n => {
      const k = cabenEn(n);
      return `<tr><th scope="row">${n}</th><td>${k.length ? k.join(', ') : T('Ninguno', 'None')}</td></tr>`;
    }).join('');
    return { t: T('¿Por qué un mosaico periódico no puede tener simetría de orden 5 o 7?', 'Why can’t a periodic tiling have five- or seven-fold symmetry?'),
      h: `<p>${T('Puedes repetir una estrella de cinco puntas como motivo de un mosaico periódico. Prueba si el mosaico completo conserva el giro de la estrella.', 'You can repeat a five-pointed star as a motif in a periodic tiling. Try the star’s rotation on the whole tiling.')}</p>
        ${compararGiro()}
        <p>${T('En un mosaico periódico del plano los únicos órdenes de giro posibles son 1, 2, 3, 4 y 6. El orden 1 es la vuelta completa. Algunas teselaciones de Penrose tienen simetría de orden 5 y son no periódicas: carecen de una celda que se repita por traslación.', 'The possible rotation orders of a periodic tiling of the plane are 1, 2, 3, 4 and 6. Order 1 is a full turn. Some Penrose tilings have five-fold symmetry and are nonperiodic: they have no cell that repeats by translation.')}</p>
        ${porQue(`<p>${T('Para conservar un mosaico periódico, el giro debe conservar su red de traslaciones. En una base de esa red la matriz del giro tiene entradas enteras, así que la suma de su diagonal, llamada traza, es un entero. Esa suma también vale 2·cos(360° / k). Entre −2 y 2 solo hay cinco enteros, que corresponden a los órdenes 1, 2, 3, 4 y 6.', 'A rotation that preserves a periodic tiling must preserve its translation lattice. In a basis of that lattice its matrix has integer entries, so the sum of its diagonal, called the trace, is an integer. The same sum is 2·cos(360° / k). The five integers from −2 to 2 give orders 1, 2, 3, 4 and 6.')}</p>
          <table class="mat-tabla"><caption>${T('Giro de 1/k de vuelta', 'Turn of 1/k of a full turn')}</caption><thead><tr><th scope="col">k</th><th scope="col">2·cos(360° / k)</th><th scope="col">${T('¿Posible en una red?', 'Possible on a lattice?')}</th></tr></thead><tbody>${tk}</tbody></table>
          <p>${T('Para que un giro de orden k alrededor del centro de una estrella sea una simetría del mosaico, k debe dividir su número de puntas y el resto del dibujo también debe conservarse. La tabla recoge los órdenes mayores que 1 que comparten la estrella regular y alguna red.', 'For an order-k rotation about the centre of a star to preserve the tiling, k must divide the number of points and the rest of the design must also stay the same. The table shows orders above 1 shared by the regular star and some lattice.')}</p>
          <table class="mat-tabla"><caption>${T('Estrellas regulares y red periódica', 'Regular stars and a periodic lattice')}</caption><thead><tr><th scope="col">${T('Puntas', 'Points')}</th><th scope="col">${T('Órdenes de giro compatibles', 'Compatible rotation orders')}</th></tr></thead><tbody>${tn}</tbody></table>`)}
        <div class="ops"><a class="btn" href="#saber">${T('Ver girih y teselaciones no periódicas', 'See girih and nonperiodic tilings')}</a></div>` };
  }

  const ORDEN = [dividir, rodear, hankin, razones, simetria, restriccion];
  const CLAVE = 'mosaicos-mates-v1';
  function pintar() {
    const el = document.getElementById('mates'); if (!el) return;
    let abiertas = {}; try { abiertas = JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch (e) { }
    el.innerHTML = [1, 0, 2, 3, 4, 5].map(i => {
      const s = ORDEN[i]();
      return `<details class="tarj sab2 mat" data-i="${i}"${(abiertas[i] ?? (i === 1)) ? ' open' : ''}><summary><h2 class="sab2-t">${s.t}</h2></summary><div class="sab2-c">${s.h}</div></details>`;
    }).join('');
    el.querySelectorAll('details.sab2').forEach(d => d.addEventListener('toggle', () => { abiertas[d.dataset.i] = d.open; try { localStorage.setItem(CLAVE, JSON.stringify(abiertas)); } catch (e) { } }));
    const mov = (clave, id, d, lo, hi, fn) => { document.getElementById(id).onclick = () => { ST[clave] = Math.min(hi, Math.max(lo, ST[clave] + d)); fn(); }; };
    mov('n', 'mat-n-menos', -1, 3, 40, pintarDivision); mov('n', 'mat-n-mas', 1, 3, 40, pintarDivision);
    const cambiarPuntas = () => {
      ST.giros = 0;
      document.getElementById('mat-giro-estado').textContent = '';
      pintarSimetria();
    };
    mov('ns', 'mat-s-menos', -1, 3, 16, cambiarPuntas); mov('ns', 'mat-s-mas', 1, 3, 16, cambiarPuntas);
    el.querySelectorAll('[data-mat-n]').forEach(b => b.onclick = () => { ST.n = Number(b.dataset.matN); pintarDivision(); });
    document.getElementById('mat-R').oninput = e => { const v = parseFloat(String(e.target.value).replace(',', '.')); if (v >= 1 && v <= 50) { ST.R = v; pintarDivision(); } };
    el.querySelectorAll('[data-mat-hankin]').forEach(b => b.onclick = () => HANKIN.abrir('oct'));
    document.getElementById('mat-extender').onclick = () => { ST.extendido = !ST.extendido; pintarVertice(); };
    document.getElementById('mat-comparar').onclick = () => { ST.redGirada = !ST.redGirada; pintarComparacion(); };
    document.getElementById('mat-ejes').onchange = e => {
      ST.ejes = e.target.checked;
      document.getElementById('mat-lineas-ejes').style.display = ST.ejes ? '' : 'none';
    };
    document.getElementById('mat-girar').onclick = () => {
      const n = ST.ns;
      ST.giros++;
      document.getElementById('mat-estrella-giro').style.transform = `rotate(${-360 * ST.giros / n}deg)`;
      const a = nf(360 * (ST.giros % n) / n);
      document.getElementById('mat-giro-estado').textContent = T(`Giro acumulado: ${a}°. El contorno coincide.`, `Total rotation: ${a}°. The outline matches.`);
    };
    pintarVertice(); pintarDivision(); pintarSimetria(); pintarComparacion();
  }
  return { pintar, constructible, factores, cuerda, vertices, tesela, TESELAN, ORDENES_RED, cabenEn, anchura, ang, FERMAT };
})();
if (typeof module !== 'undefined') module.exports = MATES;
