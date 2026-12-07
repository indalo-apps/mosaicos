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
  const SUP = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);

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
  const ST = { n: 7, R: 10, ns: 5 };
  function dividir() {
    return { t: T('Dividir la circunferencia: ¿qué se puede con regla y compás?', 'Dividing the circle: what can be done with ruler and compass?'),
      h: `<p>${T('Una estrella de n puntas empieza repartiendo n puntos iguales sobre la circunferencia. Con regla y compás eso solo se consigue exacto para algunos n. Gauss (1796) demostró que se puede cuando n es una potencia de 2 por primos de Fermat distintos (3, 5, 17, 257, 65 537), y Wantzel (1837) que en ningún otro caso. Por eso hay estrellas de 5, 8, 10, 12 o 16 puntas en los libros, y ninguna de 7 o de 9 construida con exactitud.',
        'A star with n points starts by marking n equal points on the circle. With ruler and compass that is exact only for some n. Gauss (1796) proved it can be done when n is a power of 2 times distinct Fermat primes (3, 5, 17, 257, 65,537), and Wantzel (1837) that it cannot in any other case. That is why books have stars of 5, 8, 10, 12 or 16 points, and none of 7 or 9 built exactly.')}</p>
        <div class="mat-campo" role="group" aria-label="${T('Número de partes', 'Number of parts')}"><button type="button" id="mat-n-menos" aria-label="${T('Una parte menos', 'One part fewer')}">−</button><output id="mat-n" aria-live="polite"></output><button type="button" id="mat-n-mas" aria-label="${T('Una parte más', 'One part more')}">+</button>
          <span class="mat-r"><label for="mat-R">${T('Radio (cm)', 'Radius (cm)')}</label> <input id="mat-R" type="number" inputmode="decimal" min="1" max="50" step="0.5" value="${ST.R}"></span></div>
        <div class="sab2-fila"><figure id="mat-fig"></figure><div id="mat-txt" aria-live="polite"></div></div>
        <p class="muted" id="mat-lista"></p>
        <p class="muted">${T('La abertura del compás para dar la vuelta a la circunferencia es la cuerda: 2 · R · sen(180° / n).', 'The compass opening to step round the circle is the chord: 2 · R · sin(180° / n).')}</p>
        <div class="ops"><a class="btn" href="#aprender">${T('Ver las construcciones', 'See the constructions')}</a></div>` };
  }
  function pintarDivision() {
    const n = ST.n, R = ST.R, ok = constructible(n), c = [100, 100], r = 78;
    document.getElementById('mat-n').textContent = T(`${n} partes`, `${n} parts`);
    document.getElementById('mat-n-menos').disabled = n <= 3; document.getElementById('mat-n-mas').disabled = n >= 40;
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
  function rodear() {
    const V = vertices(), N = V.filter(v => tesela(v).length).length;
    const chips = V.map(v => { const t = tesela(v); return `<li class="${t.length ? 'mat-si' : 'mat-no'}"><b>${t.length ? t.join(' · ') : v.join('.')}</b> <span>${t.length ? '✓ ' + T('tesela', 'tiles') : '✗ ' + T('no sigue', 'stops')}</span></li>`; }).join('');
    return { t: T('Rodear un punto: las 17 maneras de sumar 360°', 'Surrounding a point: the 17 ways to add up to 360°'),
      h: `<p>${T(`Si se juntan en un vértice polígonos regulares de lados iguales, sus ángulos interiores (60° el triángulo, 90° el cuadrado, 108° el pentágono, 120° el hexágono…) tienen que sumar 360°. Buscándolo con todos los polígonos de 3 a 42 lados salen ${V.length} combinaciones. Pero cerrar un vértice no basta: solo ${N} se pueden seguir hasta cubrir todo el plano (con ${TESELAN.length} teselaciones, porque 3.3.3.4.4 y 3.3.4.3.4 llevan los mismos polígonos en distinto orden). Con ✓ las que teselan.`,
        `If regular polygons with equal sides meet at a vertex, their interior angles (60° the triangle, 90° the square, 108° the pentagon, 120° the hexagon…) must add up to 360°. Searching with every polygon from 3 to 42 sides gives ${V.length} combinations. But closing one vertex is not enough: only ${N} can be continued to cover the whole plane (making ${TESELAN.length} tilings, since 3.3.3.4.4 and 3.3.4.3.4 use the same polygons in a different order). Those that tile are marked ✓.`)}</p>
        <ul class="mat-chips">${chips}</ul>
        <p class="muted">${T('Los que llevan un pentágono, un heptágono, un eneágono o un polígono de 24, 42… cierran el vértice pero no se pueden prolongar. Por eso las estrellas de cinco y de siete puntas no nacen de una red de polígonos regulares.', 'Those with a pentagon, heptagon, enneagon or a 24- or 42-gon close the vertex but cannot be continued. That is why five- and seven-pointed stars do not come from a net of regular polygons.')}</p>
        <div class="ops"><a class="btn" href="#saber">${T('Ver las redes dibujadas', 'See the nets drawn')}</a></div>` };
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
        <div class="ops"><button type="button" id="mat-hk">${T('⭐ Explorar el ángulo', '⭐ Explore the angle')}</button></div>` };
  }

  // ---------- 4 · Las razones del compás ----------
  function razones() {
    const H = typeof HANKIN !== 'undefined' ? HANKIN : null, celda = k => H && H.REDES[k] ? H.REDES[k].v1[0] : null;
    const fila = [[4, '1', 'cuad'], [6, '√3', 'hex'], [8, '1 + √2', 'oct'], [10, '√(5 + 2√5)', null], [12, '2 + √3', 't12']];
    const trs = fila.map(([n, ex, k]) => `<tr><th scope="row">${n}</th><td>${ex}</td><td>${nf(anchura(n), 3)}</td><td>${k && celda(k) != null ? nf(celda(k), 3) : '—'}</td></tr>`).join('');
    return { t: T('Las razones del compás: √2, √3, la plata y el oro', 'The numbers behind the compass: √2, √3, silver and gold'),
      h: `<p>${T('Cada familia de estrellas lleva su propio número. La anchura de un polígono regular par (distancia entre dos lados opuestos), medida en lados, es 1 / tan(180° / n). Sale 1 en el cuadrado, √3 ≈ 1,732 en el hexágono, 1 + √2 ≈ 2,414 en el octógono (la razón de plata) y 2 + √3 ≈ 3,732 en el dodecágono. En el pentágono la diagonal mide φ = (1 + √5) / 2 ≈ 1,618 lados (la razón áurea), el número del pentágono y del decágono. Ninguno de estos números se puede medir exacto con una regla, pero el compás los saca todos.',
        'Each family of stars has its own number. The width of an even regular polygon (distance between two opposite sides), measured in sides, is 1 / tan(180° / n). It is 1 for the square, √3 ≈ 1.732 for the hexagon, 1 + √2 ≈ 2.414 for the octagon (the silver ratio) and 2 + √3 ≈ 3.732 for the dodecagon. In the pentagon the diagonal measures φ = (1 + √5) / 2 ≈ 1.618 sides (the golden ratio), the number of the pentagon and the decagon. None of these numbers can be measured exactly with a ruler, but the compass produces them all.')}</p>
        <table class="mat-tabla"><caption>${T('Polígonos regulares con lado 1', 'Regular polygons with side 1')}</caption><thead><tr><th scope="col">n</th><th scope="col">${T('Anchura (exacta)', 'Width (exact)')}</th><th scope="col">${T('Anchura (decimal)', 'Width (decimal)')}</th><th scope="col">${T('Celda de la red en la app', 'Net cell in the app')}</th></tr></thead><tbody>${trs}</tbody></table>
        <p class="muted">${T('La última columna sale de las redes de «Explorar el ángulo»: el lado de la celda de la red cuadrada (1), la hexagonal (√3), la de octógonos y cuadrados (1 + √2) y la de dodecágonos y triángulos (2 + √3) coincide con la anchura del polígono mayor. El dibujo de las redes 4.8.8 y 3.12.12 está hecho con esos números.', 'The last column comes from the nets in “Explore the angle”: the cell side of the square net (1), the hexagonal (√3), octagons and squares (1 + √2) and dodecagons and triangles (2 + √3) equals the width of the largest polygon. The 4.8.8 and 3.12.12 nets are drawn with those numbers.')}</p>` };
  }

  // ---------- 5 · Giros y espejos ----------
  function simetria() {
    return { t: T('Giros y espejos: la simetría de una estrella', 'Turns and mirrors: the symmetry of a star'),
      h: `<p>${T('Una estrella de n puntas se queda igual al girarla 360° / n (n giros distintos, contando el giro nulo) y al reflejarla en n ejes. Son 2n simetrías: es el grupo diedral D<sub>n</sub>. Cuando se conoce el número de puntas se sabe todo lo demás: el ángulo del giro mínimo y cuántos ejes de espejo hay. Elige n.',
        'A star with n points looks the same when turned by 360° / n (n different turns, counting the zero turn) and when reflected in n axes. That is 2n symmetries: the dihedral group D<sub>n</sub>. Once the number of points is known, everything else follows: the smallest turn and how many mirror axes there are. Choose n.')}</p>
        <div class="mat-campo" role="group" aria-label="${T('Número de puntas', 'Number of points')}"><button type="button" id="mat-s-menos" aria-label="${T('Una punta menos', 'One point fewer')}">−</button><output id="mat-s" aria-live="polite"></output><button type="button" id="mat-s-mas" aria-label="${T('Una punta más', 'One point more')}">+</button></div>
        <div class="sab2-fila"><figure id="mat-sfig"></figure><div id="mat-stxt" aria-live="polite"></div></div>
        <p class="muted">${T('Esta simetría es de la estrella sola. En un mosaico, que se repite en una red, solo pueden sobrevivir los giros que caben en ella (ver el último tema). Los 17 grupos de simetría del plano están en la app Teselador.', 'This symmetry belongs to the star alone. In a mosaic, which repeats on a net, only the turns that fit the net can survive (see the last topic). The 17 symmetry groups of the plane are in the Teselador app.')}</p>
        <div class="ops"><a class="btn" href="https://indalo-apps.github.io/teselador/">${T('Abrir Teselador', 'Open Teselador')}</a></div>` };
  }
  function pintarSimetria() {
    const n = ST.ns, c = [100, 100], Re = 78, Ri = 40;
    document.getElementById('mat-s').textContent = T(`${n} puntas`, `${n} points`);
    document.getElementById('mat-s-menos').disabled = n <= 3; document.getElementById('mat-s-mas').disabled = n >= 16;
    const pts = []; for (let k = 0; k < n; k++) { pts.push(pol(c, Re, 90 + 360 * k / n)); pts.push(pol(c, Ri, 90 + 360 * (k + 0.5) / n)); }
    let ejes = ''; for (let k = 0; k < n; k++) { const a = 90 + 180 * k / n, A = pol(c, 92, a), B = pol(c, 92, a + 180); ejes += `<line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" class="l2"/>`; }
    const a2 = 360 / n, S = pol(c, 24, 90), E = pol(c, 24, 90 + a2);
    const arco = `<path d="M${PT(S)} A24 24 0 ${a2 > 180 ? 1 : 0} 0 ${PT(E)}" class="l3"/>`;
    document.getElementById('mat-sfig').innerHTML = svg('0 0 200 200', ejes + `<polygon points="${pts.map(PT).join(' ')}" class="l1 sab2-a"/>` + arco + `<circle cx="100" cy="100" r="2.6" class="pt"/>`, T(`Estrella de ${n} puntas con sus ${n} ejes de espejo (a rayas) y el arco del giro mínimo`, `${n}-pointed star with its ${n} mirror axes (dashed) and the arc of the smallest turn`), 200) + `<figcaption>${T('A rayas, los ejes; el arco grueso, el giro mínimo.', 'Dashed: the axes. The thick arc: the smallest turn.')}</figcaption>`;
    const ejesPunta = n % 2 ? T(`cada eje pasa por una punta y por el hueco opuesto`, `each axis passes through one point and the opposite notch`)
      : T(`${n / 2} ejes pasan por dos puntas opuestas y otros ${n / 2} por dos huecos opuestos`, `${n / 2} axes pass through two opposite points and another ${n / 2} through two opposite notches`);
    document.getElementById('mat-stxt').innerHTML = `<p><b>D<sub>${n}</sub></b> · ${2 * n} ${T('simetrías', 'symmetries')}</p><ul class="sab2-lista"><li>${T('Giro mínimo', 'Smallest turn')}: 360° / ${n} = ${nf(a2)}°</li><li>${n} ${T('giros', 'turns')} (${T('múltiplos de ese ángulo', 'multiples of that angle')})</li><li>${n} ${T('ejes de espejo', 'mirror axes')}: ${ejesPunta}</li></ul>`;
  }

  // ---------- 6 · La restricción cristalográfica ----------
  function restriccion() {
    const ks = [2, 3, 4, 5, 6, 7, 8], tk = ks.map(k => { const v = 2 * Math.cos(2 * Math.PI / k), ok = entero(k); return `<tr><th scope="row">${k}</th><td>${nf(v, 3)}</td><td>${ok ? '✓ ' + T('cabe', 'fits') : '✗ ' + T('no cabe', 'does not fit')}</td></tr>`; }).join('');
    const ns = [3, 4, 5, 6, 7, 8, 9, 10, 12, 16], tn = ns.map(n => { const k = cabenEn(n); return `<tr><th scope="row">${n}</th><td>${k.length ? k.join(', ') : T('ninguno', 'none')}</td><td>${k.length ? '✓' : '✗'}</td></tr>`; }).join('');
    return { t: T('Por qué no hay mosaicos con simetría de cinco o de siete', 'Why there are no mosaics with five- or seven-fold symmetry'),
      h: `<p>${T('Un mosaico se repite en una red de puntos. Los giros que dejan una red igual a sí misma solo pueden ser de 1/2, 1/3, 1/4 o 1/6 de vuelta: es la restricción cristalográfica. La razón: en una base de la red, un giro se escribe con números enteros, y su traza, 2·cos(360° / k), tiene que ser entera. Mira cuándo ocurre.',
        'A mosaic repeats on a net of points. The turns that leave a net looking the same can only be 1/2, 1/3, 1/4 or 1/6 of a full turn: the crystallographic restriction. The reason: in a basis of the net, a turn is written with whole numbers, and its trace, 2·cos(360° / k), has to be a whole number. See when that happens.')}</p>
        <table class="mat-tabla"><caption>${T('Giro de 1/k de vuelta', 'Turn of 1/k of a full turn')}</caption><thead><tr><th scope="col">k</th><th scope="col">2·cos(360° / k)</th><th scope="col">${T('¿En una red?', 'In a net?')}</th></tr></thead><tbody>${tk}</tbody></table>
        <p>${T('Una estrella de n puntas cabe en una red si el giro de alguna de las redes posibles (k = 2, 3, 4 o 6) divide a n. La estrella conserva sus n giros en su centro, pero el mosaico entero solo conserva los de la red.', 'A star with n points fits in a net if the turn of one of the possible nets (k = 2, 3, 4 or 6) divides n. The star keeps its n turns at its centre, but the whole mosaic keeps only those of the net.')}</p>
        <table class="mat-tabla"><caption>${T('Estrellas de n puntas', 'Stars with n points')}</caption><thead><tr><th scope="col">n</th><th scope="col">${T('Giros de red que dividen a n', 'Net turns dividing n')}</th><th scope="col">${T('¿Cabe?', 'Fits?')}</th></tr></thead><tbody>${tn}</tbody></table>
        <p class="muted">${T('Sí hay teselaciones con giros de cinco o de diez que no se repiten nunca: las de teselas girih y de Penrose, que no tienen una celda que se repita por traslación (ver «Saber más»). Para el 10, en una red solo cabe el giro de media vuelta (celda rectangular o en rombo).', 'There are tilings with five- or ten-fold turns that never repeat: those made of girih tiles and Penrose tiles, which have no cell repeating by translation (see “Learn more”). For 10, a net admits only the half turn (a rectangular or rhombic cell).')}</p>
        <div class="ops"><a class="btn" href="#saber">${T('Girih y teselas que no se repiten', 'Girih and tilings that never repeat')}</a></div>` };
  }

  const ORDEN = [dividir, rodear, hankin, razones, simetria, restriccion];
  const CLAVE = 'mosaicos-mates-v1';
  function pintar() {
    const el = document.getElementById('mates'); if (!el) return;
    let abiertas = {}; try { abiertas = JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch (e) { }
    el.innerHTML = ORDEN.map((fn, i) => { const s = fn(); return `<details class="tarj sab2 mat" data-i="${i}"${abiertas[i] ? ' open' : ''}><summary><h2 class="sab2-t">${s.t}</h2></summary><div class="sab2-c">${s.h}</div></details>`; }).join('');
    el.querySelectorAll('details.sab2').forEach(d => d.addEventListener('toggle', () => { abiertas[d.dataset.i] = d.open; try { localStorage.setItem(CLAVE, JSON.stringify(abiertas)); } catch (e) { } }));
    const mov = (clave, id, d, lo, hi, fn) => { document.getElementById(id).onclick = () => { ST[clave] = Math.min(hi, Math.max(lo, ST[clave] + d)); fn(); }; };
    mov('n', 'mat-n-menos', -1, 3, 40, pintarDivision); mov('n', 'mat-n-mas', 1, 3, 40, pintarDivision);
    mov('ns', 'mat-s-menos', -1, 3, 16, pintarSimetria); mov('ns', 'mat-s-mas', 1, 3, 16, pintarSimetria);
    document.getElementById('mat-R').oninput = e => { const v = parseFloat(String(e.target.value).replace(',', '.')); if (v >= 1 && v <= 50) { ST.R = v; pintarDivision(); } };
    const hk = document.getElementById('mat-hk'); if (hk && typeof HANKIN !== 'undefined') hk.onclick = () => HANKIN.abrir('oct');
    pintarDivision(); pintarSimetria();
  }
  return { pintar, constructible, factores, cuerda, vertices, tesela, TESELAN, ORDENES_RED, cabenEn, anchura, ang, FERMAT };
})();
if (typeof module !== 'undefined') module.exports = MATES;
