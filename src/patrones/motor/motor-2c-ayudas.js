  // ===== 7.1 · Ayudas para dibujar (análisis de Trazar de la 6.3, puntos 13, 14 y 21) =====
  // 1) «Línea a línea»: las líneas del paso, de una en una, con «Siguiente línea». Las que van con la misma posición de la regla
  //    (tramos alineados) cuentan como una. 2) Los puntos que se unen, numerados en el orden en que se usan.
  // 3) «Cómo hacer la red» de los alicatados, con las medidas de tu papel.
  const VISTA_NUM = 1.3;   // rosetones sueltos: algo más de aire alrededor para los números de la circunferencia
  const LL_MAX = 60;   // con más líneas, de una en una no ayuda (repasar un alicatado entero)
  const recta = (a, b) => { let t = Math.atan2(b.y - a.y, b.x - a.x); if (t < 0) t += Math.PI; if (t > Math.PI - 1e-4) t = 0; return [Math.round(t * 2e3), Math.round((a.x * Math.sin(t) - a.y * Math.cos(t)) * 500)]; };
  const mismaRecta = (r, s) => Math.abs(r[0] - s[0]) <= 1 && Math.abs(r[1] - s[1]) <= 1;
  // Las líneas de un paso de Estrellas y Rosetas: [{ tipo: 'cons' | 'tinta', e: [trozos], pts: [puntos], txt }]
  const llCache = new Map();
  function lineasPaso(pat, i) {
    const clave = pat.id + '|' + i; if (llCache.has(clave)) return llCache.get(clave);
    const p = pat.pasos[i] || {}, L = [], rot = [];
    if (!p.fin && !p.rep) for (const tipo of ['cons', 'tinta']) for (const e of p[tipo] || []) {
      if (e.t === 'x') { rot.push(e); continue; }
      if (e.t === 'c' || e.t === 'k') { L.push({ tipo, e: [e] }); continue; }
      const T = e.t === 'l' ? [[e.a, e.b]] : e.v.flatMap((a, k) => k < e.v.length - 1 || e.z ? [[a, e.v[(k + 1) % e.v.length]]] : []);
      for (const [a, b] of T) {
        if (GEO.dist(a, b) < 1e-6) continue;
        const r = recta(a, b), g = L.find(x => x.r && x.tipo === tipo && mismaRecta(x.r, r)), t = { t: 'l', a, b };
        if (g) g.e.push(t); else L.push({ tipo, r, e: [t], deFigura: e.t === 'p' });
      }
    }
    // Los puntos: los cruces marcados del paso que caen en la línea; en una figura (o al repasar), los extremos de cada tramo
    const P = [], num = q => { let k = P.findIndex(x => GEO.dist(x, q) < 1e-3); if (k < 0) { P.push(q); k = P.length - 1; } return k + 1; };
    const marcados = (p.cuadros || []).map(c => c && c.x != null ? c : c && c.p).filter(Boolean);
    for (const g of L) {
      g.n = [];
      if (!g.r) { const c = g.e[0].c; if ((p.compas || []).some(q => GEO.dist(q, c) < 1e-3)) { g.n = [num(c)]; g.txt = tx(`pincha el compás en el ${g.n[0]}`, `put the compass point on ${g.n[0]}`); } continue; }
      const u = GEO.sub(g.e[0].b, g.e[0].a), en = q => GEO.dot(q, u);
      if (g.tipo === 'cons' && marcados.length) {
        const M = marcados.filter(q => g.e.some(e => sobre(e, q))).sort((a, b) => en(a) - en(b)); g.n = M.map(num);
        g.txt = !g.n.length ? '' : g.n.length === 1 ? tx(`pasa por el ${g.n[0]}`, `it goes through ${g.n[0]}`) : g.n.length === 2 ? tx(`une el ${g.n[0]} con el ${g.n[1]}`, `join ${g.n[0]} and ${g.n[1]}`)
          : tx(`pasa por ${g.n.slice(0, -1).join(', ')} y ${g.n[g.n.length - 1]}`, `it goes through ${g.n.slice(0, -1).join(', ')} and ${g.n[g.n.length - 1]}`);
      } else if (g.tipo === 'tinta' || g.deFigura) {
        // Tramos seguidos de la misma recta: de punta a punta
        const S = g.e.map(e => en(e.a) <= en(e.b) ? [e.a, e.b] : [e.b, e.a]).sort((x, y) => en(x[0]) - en(y[0])), J = [];
        for (const s of S) { const z = J[J.length - 1]; if (z && en(s[0]) <= en(z[1]) + 1e-4) { if (en(s[1]) > en(z[1])) z[1] = s[1]; } else J.push(s.slice()); }
        const N = J.map(([a, b]) => [num(a), num(b)]); g.n = N.flat();
        const lista = f => N.map(f).join(tx(' y ', ' and '));
        g.txt = g.tipo === 'tinta' ? tx(`repasa ${lista(([a, b]) => `del ${a} al ${b}`)}`, `go over it ${lista(([a, b]) => `from ${a} to ${b}`)}`) : tx(`une ${lista(([a, b]) => `el ${a} con el ${b}`)}`, `join ${lista(([a, b]) => `${a} and ${b}`)}`);
      }
    }
    const r = { L, P, rot }; llCache.set(clave, r); return r;
  }
  const hayLineas = (pat, i) => { const n = lineasPaso(pat, i).L.length; return n > 1 && n <= LL_MAX ? n : 0; };
  // Los números, hacia fuera del dibujo (si no caben, hacia dentro), con el borde del papel alrededor para que se lean sobre las líneas
  function numerosSvg(P, cuales, h) {
    const k = Math.min(h, 1.5) / 1.17, t = 0.165 * k, L = P.map((q, i) => {
      const r = Math.hypot(q.x, q.y), u = r < 1e-6 ? GEO.P(-0.7, -0.7) : GEO.mul(q, 1 / r), pon = d => GEO.add(q, GEO.mul(u, d)), cabe = s => Math.abs(s.x) < h - t * .45 && Math.abs(s.y) < h - t * .45;
      let s = pon(t * .8); if (!cabe(s)) s = pon(-t * .8); return { i, s };
    }).filter(x => !cuales || cuales.includes(x.i + 1));
    // Todos a la vez solo si se pueden leer: como mucho 16 y sin pisarse
    if (!cuales && (L.length > 16 || L.some((a, i) => L.some((b, j) => j > i && GEO.dist(a.s, b.s) < t * 1.05)))) return '';
    return `<g class="num-pt" aria-hidden="true">${L.map(({ i, s }) => `<text x="${f(s.x)}" y="${f(-s.y + t * .34)}" font-size="${f(t)}" stroke-width="${f(t * .3)}">${i + 1}</text>`).join('')}</g>`;
  }
  // El dibujo del paso i con sus líneas hasta la j: las anteriores, ya hechas; la j, resaltada, con sus puntos
  function capasLinea(pat, i, j, anim, numeros, h) {
    const { L, P, rot } = lineasPaso(pat, i), p = pat.pasos[i], g = L[j], de = (X, t) => X.filter(x => x.tipo === t).flatMap(x => x.e), antes = L.slice(0, j);
    const pasos = pat.pasos.slice(0, i).concat({ cons: [...rot, ...de(antes, 'cons')], tinta: de(antes, 'tinta') }, { cons: de([g], 'cons'), tinta: de([g], 'tinta'),
      cuadros: (p.cuadros || []).filter(q => q && (!g.r || g.e.some(e => sobre(e, q.x != null ? q : q.p)))), compas: g.r ? [] : (p.compas || []).filter(q => GEO.dist(q, g.e[0].c) < 1e-3) });
    return capasDe(pasos, i + 1, { anim }) + (numeros ? numerosSvg(P, g.n, h) : '');
  }
  const LL_HTML = () => `<div class="ll" id="ll" hidden><button type="button" id="ll-on" aria-pressed="false">${tx('Línea a línea', 'Line by line')}</button><p id="ll-txt" aria-live="polite"></p></div>`;
  function ponerLL(n, j, txt) {
    const c = $('ll'); if (!c) return; c.hidden = !n; if (!n) return;
    const on = !!EST.lineaALinea; $('ll-on').setAttribute('aria-pressed', String(on));
    $('ll-txt').textContent = on ? tx(`Línea ${j + 1} de ${n}`, `Line ${j + 1} of ${n}`) + (txt ? ': ' + txt : '') + '.' : tx(`${n} líneas, de una en una.`, `${n} lines, one at a time.`);
  }

  // ---- Alicatados: las líneas del paso se sacan de su dibujo (el grupo «actual» del SVG del libro) ----
  function lineasLibro(raiz) {
    const sv = raiz.querySelector('svg'), hoja = sv && sv.querySelector(':scope > rect'); if (!hoja) return [];
    const c = hoja.getBoundingClientRect(), L = [];
    for (const g of raiz.querySelectorAll('.actual')) for (const e of g.querySelectorAll('line,path,circle,polygon,polyline,rect')) {
      const b = e.getBoundingClientRect(); if (b.right < c.left - .5 || b.left > c.right + .5 || b.bottom < c.top - .5 || b.top > c.bottom + .5) continue;   // lo que cae fuera de la hoja no cuenta
      if (e.tagName !== 'line') { L.push({ e: [e] }); continue; }
      const v = k => +e.getAttribute(k), a = GEO.P(v('x1'), v('y1')), d = GEO.P(v('x2'), v('y2')), u = GEO.dist(a, d); if (u < 1e-6) continue;
      const w = (sv.viewBox.baseVal.width || 24) / 2.4, r = recta(GEO.mul(a, 1 / w), GEO.mul(d, 1 / w)), y = L.find(x => x.r && x.pa === e.parentNode && mismaRecta(x.r, r));
      if (y) y.e.push(e); else L.push({ r, pa: e.parentNode, e: [e] });
    }
    return L.length > 1 && L.length <= LL_MAX ? L : [];
  }
  // 8.2 · Qué línea toca (antes, «Línea 3 de 7» y nada más): recta, circunferencia o arco, con su dirección o su radio y dónde queda
  function descLineaLibro(raiz, g, k) {
    try {
      const sv = raiz.querySelector('svg'), hoja = sv.querySelector(':scope > rect'), e = g.e[0], inv = sv.getScreenCTM().inverse(), m = inv.multiply(e.getScreenCTM()), h = hoja.getBBox();
      const P = (x, y) => { const q = new DOMPoint(x, y).matrixTransform(m); return GEO.P(q.x, q.y); }, C = GEO.P(h.x + h.width / 2, h.y + h.height / 2), esc = Math.hypot(m.a, m.b), v = a => +e.getAttribute(a);
      const c1 = u => { const t = String(+(u * k).toFixed(1)); return tx(t.replace('.', ','), t) + ' cm'; }, enC = d => d < h.width * .012;
      const partes = g.e.length > 1 ? tx(`; son ${g.e.length} tramos: no muevas la regla`, `; it has ${g.e.length} parts: keep the ruler still`) : '';
      if (e.tagName === 'line') {
        const a = P(v('x1'), v('y1')), b = P(v('x2'), v('y2')), an = Math.atan2(-(b.y - a.y), b.x - a.x) * 180 / Math.PI, t = Math.round(((an % 180) + 180) % 180) % 180, d = Math.abs(GEO.crs(GEO.sub(b, a), GEO.sub(C, a))) / (GEO.dist(a, b) || 1);
        const dir = t === 0 ? tx('recta horizontal', 'horizontal line') : t === 90 ? tx('recta vertical', 'vertical line') : tx(`recta inclinada ${t < 90 ? t : 180 - t}° ${t < 90 ? 'que sube hacia la derecha' : 'que baja hacia la derecha'}`, `line at ${t < 90 ? t : 180 - t}° ${t < 90 ? 'going up to the right' : 'going down to the right'}`);
        return dir + (enC(d) ? tx(', por el centro', ', through the centre') : k ? tx(`, a ${c1(d)} del centro`, `, ${c1(d)} from the centre`) : '') + partes;
      }
      if (e.tagName === 'circle' && v('r') * esc < h.width * .012) return tx('un punto marcado', 'a marked point');
      if (e.tagName === 'circle') { const q = P(v('cx'), v('cy')), d = GEO.dist(q, C); return tx('circunferencia', 'circle') + (k ? tx(` de ${c1(v('r') * esc)} de radio`, ` with a ${c1(v('r') * esc)} radius`) : '') + (enC(d) ? tx(', desde el centro', ', from the centre') : ''); }
      const A = e.tagName === 'path' && (e.getAttribute('d') || '').match(/A\s*([\d.]+)/);
      if (A) {
        // El centro del arco sale de tres de sus puntos: dónde se pincha el compás, visto desde el centro del dibujo
        const n = e.getTotalLength(), [p, q, s] = [0, .5, 1].map(u => { const z = e.getPointAtLength(n * u); return P(z.x, z.y); });
        const D = 2 * (p.x * (q.y - s.y) + q.x * (s.y - p.y) + s.x * (p.y - q.y)), n2 = z => z.x * z.x + z.y * z.y; let donde = '';
        if (Math.abs(D) > 1e-9) { const o = GEO.P((n2(p) * (q.y - s.y) + n2(q) * (s.y - p.y) + n2(s) * (p.y - q.y)) / D, (n2(p) * (s.x - q.x) + n2(q) * (p.x - s.x) + n2(s) * (q.x - p.x)) / D), d = GEO.dist(o, C);
          const x = Math.abs(o.x - C.x) < h.width * .012 ? '' : o.x > C.x ? tx('a la derecha', 'to the right') : tx('a la izquierda', 'to the left'), y = Math.abs(o.y - C.y) < h.width * .012 ? '' : o.y < C.y ? tx('arriba', 'above') : tx('abajo', 'below');
          donde = !x && !y ? tx('; pincha en el centro', '; compass on the centre') : tx(`; pincha ${[y, x].filter(Boolean).join(' y ')}`, `; compass ${[y, x].filter(Boolean).join(' and ')}`) + (k ? tx(`, a ${c1(d)} del centro`, `, ${c1(d)} from the centre`) : ''); }
        return tx('arco', 'arc') + (k ? tx(` de ${c1(+A[1] * esc)} de radio`, ` with a ${c1(+A[1] * esc)} radius`) : '') + donde;
      }
      return tx('el contorno marcado en azul', 'the outline marked in blue');
    } catch (x) { return ''; }
  }
  function verLineaLibro(raiz, L, j) {
    raiz.querySelectorAll('.draw').forEach(g => g.classList.remove('draw')); raiz.querySelectorAll('.fade').forEach(g => g.classList.remove('fade'));
    L.forEach((g, k) => g.e.forEach(e => { e.style.visibility = k > j ? 'hidden' : ''; if (k < j) { e.setAttribute('stroke', '#a7a196'); } else if (k === j) { e.setAttribute('stroke', '#1d4ed8'); const w = parseFloat(e.getAttribute('stroke-width') || getComputedStyle(e).strokeWidth); if (w) e.setAttribute('stroke-width', +(w * 1.7).toFixed(3)); } }));
  }

  // ---- «Cómo hacer la red» ----
  // cuad: cuadrícula (giro: girada 45°); tri: red de triángulos (eje de la familia de rectas de partida: v, vertical; h, horizontal);
  // mod: un cuadrado dividido en n × n. diag: diagonales que lleva la red de partida.
  const REDES = { lazo8: { t: 'cuad' }, zaguan: { t: 'cuad', giro: 1 }, toledanos: { t: 'tri', eje: 'v' }, cenador6: { t: 'tri', eje: 'h' }, munecas17: { t: 'mod', n: 3, diag: 2 }, cubos: { t: 'cuad', diag: 1 },
    alargadas: { t: 'cuad', diag: 2, circ: 1 }, alfardones: { t: 'cuad' }, octogonos: { t: 'cuad', diag: 2, circ: .5 }, zaguan2: { t: 'mod', n: 8 }, barca: { t: 'mod', n: 8 } };
  function redHTML(pat, P, metB) {
    const D = !metB && REDES[P.id]; if (!D || !pat.cinta) return '';
    const M = medidas(pat); if (!M.ok) return '';
    const u = (P.k || 1) * M.R * pat.cinta.k, c2 = v => tx(String(+v.toFixed(2)).replace('.', ','), String(+v.toFixed(2))), cm2 = v => c2(v) + ' cm';
    const serie = v => [1, 2, 3, 4].map(k => c2(k * v)).join(' · ') + '…', W = M.w - 2 * M.m, H = M.h - 2 * M.m, L = [], nn = (d, v) => Math.floor(d / 2 / v + 1e-6);
    const centro = tx(`Marca el centro de la hoja: a ${cm2(M.w / 2)} del borde izquierdo y a ${cm2(M.h / 2)} del de arriba. Empezando por él, los márgenes salen iguales.`, `Mark the centre of the sheet: ${cm2(M.w / 2)} from the left edge and ${cm2(M.h / 2)} from the top. Starting there, the margins come out even.`);
    if (D.t === 'mod') {
      L.push(tx(`Dibuja un cuadrado de ${cm2(D.n * u)} de lado. Comprueba que las dos diagonales miden lo mismo: ${cm2(D.n * u * Math.SQRT2)}.`, `Draw a square with ${cm2(D.n * u)} sides. Check that both diagonals measure the same: ${cm2(D.n * u * Math.SQRT2)}.`));
      L.push(tx(`Pon marcas en los cuatro lados cada ${cm2(u)}, sin mover la regla: ${serie(u)}`, `Put marks on the four sides every ${cm2(u)}, without moving the ruler: ${serie(u)}`));
      L.push(tx(`Une las marcas de enfrente: salen ${D.n} × ${D.n} cuadros.`, `Join opposite marks: you get ${D.n} × ${D.n} squares.`));
    } else if (D.t === 'tri') {
      const v = D.eje === 'v', alto = u * Math.sqrt(3) / 2;
      L.push(centro, v ? tx(`Traza por el centro una línea vertical y pon en ella marcas cada ${cm2(u)}, hacia arriba y hacia abajo, sin mover la regla: ${serie(u)} Caben ${nn(H, u)} a cada lado.`, `Draw a vertical line through the centre and put marks on it every ${cm2(u)}, up and down, without moving the ruler: ${serie(u)} ${nn(H, u)} fit on each side.`)
        : tx(`Traza por el centro una línea horizontal y pon en ella marcas cada ${cm2(u)}, a izquierda y derecha, sin mover la regla: ${serie(u)} Caben ${nn(W, u)} a cada lado.`, `Draw a horizontal line through the centre and put marks on it every ${cm2(u)}, left and right, without moving the ruler: ${serie(u)} ${nn(W, u)} fit on each side.`));
      L.push(tx(`Por cada marca, traza dos rectas a 60° de esa línea, una hacia cada lado, con el cartabón. Sin cartabón: abre el compás ${cm2(u)}, pincha en dos marcas seguidas y une cada marca con el cruce de los dos arcos.`, `Through each mark, draw two lines at 60° to that line, one each way, with the 30-60 set square. Without one: open the compass ${cm2(u)}, set it on two marks in a row and join each mark to where the arcs cross.`));
      L.push(tx(`Por los cruces, traza paralelas a la primera línea. Quedan a ${cm2(alto)} una de otra.`, `Through the crossings, draw parallels to the first line. They are ${cm2(alto)} apart.`));
    } else if (D.giro) {
      const d = u * Math.SQRT2;
      L.push(centro, tx(`Traza por el centro una línea horizontal y otra vertical. Pon marcas en las dos cada ${cm2(d)} (la diagonal de un cuadro), sin mover la regla: ${serie(d)}`, `Draw a horizontal and a vertical line through the centre. Put marks on both every ${cm2(d)} (the diagonal of a square), without moving the ruler: ${serie(d)}`));
      L.push(tx('Por cada marca, traza las dos rectas a 45° con la escuadra. Las de las dos líneas coinciden: si no, repasa las marcas.', 'Through each mark, draw both 45° lines with the set square. Those from the two lines match: if not, check the marks.'));
      L.push(tx(`Comprueba un cuadro: su lado mide ${cm2(u)}.`, `Check one square: its side measures ${cm2(u)}.`));
    } else {
      L.push(centro, tx(`Traza por el centro una línea horizontal y otra vertical. Pon marcas en las dos cada ${cm2(u)}, sin mover la regla: ${serie(u)} Caben ${nn(W, u)} a cada lado y ${nn(H, u)} hacia arriba y hacia abajo.`, `Draw a horizontal and a vertical line through the centre. Put marks on both every ${cm2(u)}, without moving the ruler: ${serie(u)} ${nn(W, u)} fit to each side and ${nn(H, u)} up and down.`));
      L.push(tx('Por cada marca, traza una paralela a la otra línea, con escuadra y cartabón.', 'Through each mark, draw a parallel to the other line, with two set squares.'));
    }
    if (D.diag) L.push(D.diag === 1 ? tx('Traza en cada cuadro la diagonal que baja de izquierda a derecha. Cada recta atraviesa muchos cuadros: trázala de una vez.', 'Draw in each square the diagonal going down from left to right. Each line crosses many squares: draw it in one go.') : tx('Traza las diagonales en las dos direcciones. Cada recta atraviesa muchos cuadros: trázala de una vez.', 'Draw the diagonals both ways. Each line crosses many squares: draw it in one go.'));
    if (D.circ) L.push(tx(`Abre el compás ${cm2(D.circ * u)} para las circunferencias y no cambies la abertura.`, `Open the compass ${cm2(D.circ * u)} for the circles and keep it at that opening.`));
    const fina = u < 1 ? `<p class="aviso">${tx(`Con ${cm2(u)} la red es muy menuda y cuesta que salga exacta. En «Empezar» puedes hacer la pieza más grande.`, `At ${cm2(u)} the grid is very small and hard to draw accurately. In «Start» you can make the tile larger.`)}</p>` : '';
    return `<details class="red-como mt" id="red-como" open><summary>${tx('Cómo hacer la red en tu papel', 'How to draw the grid on your paper')}</summary><p class="muted">${esc(nombrePapel(M))} · ${D.t === 'tri' ? tx(`triángulos de ${cm2(u)} de lado`, `triangles with ${cm2(u)} sides`) : tx(`cuadros de ${cm2(u)}`, `${cm2(u)} squares`)}</p>${fina}<ol>${L.map(t => `<li>${t}</li>`).join('')}</ol></details>`;
  }
