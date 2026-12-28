// 8.2.2 · Con «Lazo» en Empezar, la Cricut dibuja la cinta entrelazada también en Rosetas, en las losetas y en las estrellas sueltas
// (antes, el eje de cada cinta), y la «Numerada para pintar» lleva la cinta. Las rectas de la Cricut se comparan, punto a punto y en los
// dos sentidos, con la cinta que enseña la hoja.
// Uso: node pruebas/con-servidor.js pruebas/lazo-cricut-822.js
const { chromium } = require('playwright'), fs = require('fs'); require('./abrir-ajustar')(chromium);
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), errs = [];
  const p = await (await b.newContext({ viewport: { width: 1024, height: 1366 }, serviceWorkers: 'block', locale: 'es-ES', acceptDownloads: true })).newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async u => { await p.goto('about:blank'); await p.goto(U + u); await p.waitForTimeout(700); };
  const pulsa = async s => { await p.$eval(s, x => x.click()); await p.waitForTimeout(350); };
  let n = 0;
  for (const [pag, uno] of [['rosetas', 'malaga'], ['estrellas', 'fez'], ['alicatados', 'damas36']]) {
    await ir(`${pag}.html#e/${uno}/proyecto`); const ids = await p.evaluate(() => window.COLECCION.patrones.map(x => x.id));
    for (const id of ids) {
      await ir(`${pag}.html#e/${id}/proyecto`); if (!await p.$('#acabado-ops')) continue;
      await pulsa('#acabado-ops [data-acabado="lazo"]');
      const svg = await p.evaluate(() => { const s = document.querySelector('#vista svg').cloneNode(true); s.querySelectorAll('*').forEach(e => e.removeAttribute('filter')); return { t: s.outerHTML, vb: s.getAttribute('viewBox') }; });
      await ir(`${pag}.html#e/${id}/cricut`); n++;
      const r = await p.evaluate(async svg => {
        // La vista de la hoja (300 unidades en el lado mayor) a mucha resolución, con el mismo SVG puesto en la página para que tenga los estilos
        const L = window.MOSAICOS_CRI.L, caja = document.createElement('div'); caja.innerHTML = svg.t; document.body.appendChild(caja);
        const s = caja.querySelector('svg'), o = [s, ...s.querySelectorAll('*')]; o.forEach(e => { const c = getComputedStyle(e); for (const k of ['fill', 'stroke', 'stroke-width', 'stroke-linejoin', 'stroke-linecap', 'vector-effect']) e.style.setProperty(k, c.getPropertyValue(k)); });
        const vb = svg.vb.split(/[\s,]+/).map(Number), E = 8, W = Math.round(vb[2] * E), H = Math.round(vb[3] * E); s.removeAttribute('class'); s.setAttribute('width', W); s.setAttribute('height', H); s.style.width = s.style.height = ''; s.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s)); await im.decode(); caja.remove();
        const lienzo = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); return x; };
        const A = lienzo(); A.drawImage(im, 0, 0, W, H);
        const M = { w: window.MOSAICOS_CRI.w, h: window.MOSAICOS_CRI.h }, k = 300 / Math.max(M.w, M.h) * E, B = lienzo(); B.translate(-vb[0] * E, -vb[1] * E); B.lineWidth = 6; B.beginPath(); L.forEach(([a, b, c, d]) => { B.moveTo(a * k, b * k); B.lineTo(c * k, d * k); }); B.stroke();
        const DA = A.getImageData(0, 0, W, H).data, DB = B.getImageData(0, 0, W, H).data, osc = (D, u, v, r) => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const x = u + i, y = v + j; if (x >= 0 && y >= 0 && x < W && y < H && D[(y * W + x) * 4] < 140) return true; } return false; };
        // zona: el dibujo, sin el borde de la hoja ni el margen a trazos
        const X = L.flatMap(l => [l[0], l[2]]), Y = L.flatMap(l => [l[1], l[3]]), z = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)].map((v, i) => Math.round((v * k) - vb[i < 2 ? 0 : 1] * E)), g = 12;
        let sob = 0, tot = 0, falta = 0, neg = 0;
        for (let y = z[2] + g; y < z[3] - g; y += 2) for (let x = z[0] + g; x < z[1] - g; x += 2) { const i = (y * W + x) * 4; if (DB[i] < 100) { tot++; if (!osc(DA, x, y, 6)) sob++; } if (DA[i] < 100) { neg++; if (!osc(DB, x, y, 9)) falta++; } }
        return { sob: sob / tot, falta: falta / neg, n: L.length, tot };
      }, svg);
      const txt = await p.textContent('#cri-lazo-t');
      ok(r.tot > 500 && r.sob < .004 && r.falta < .004 && /Lazo/.test(txt), `${pag} · ${id}: la Cricut dibuja el lazo de la hoja (${r.n} rectas; de más ${(r.sob * 100).toFixed(2)} %, faltan ${(r.falta * 100).toFixed(2)} %)`);
    }
  }
  ok(n >= 24, `Probados ${n} patrones con lazo`);
  // (en los hexagonales las piezas llegan al borde del hexágono, donde no hay líneas: se miran contra el margen del papel)
  // La numerada: con «Lazo», la cinta y ningún número encima de una línea; con los dos acabados, las piezas en gris no se salen del dibujo
  for (const [u, pz] of [['alicatados.html#e/damas36', 2], ['rosetas.html#e/lisboa-rabat', 2], ['rosetas.html#e/malaga', 2], ['estrellas.html#e/shah-jahan', 1], ['estrellas.html#e/fez', 0]]) for (const ac of ['lazo', 'alicatado']) {
    await ir(u + '/proyecto'); await pulsa(`#acabado-ops [data-acabado="${ac}"]`); if (pz) await pulsa(`#pn [data-n="${pz}"]`);
    await ir(u + '/colorear'); await ir(u + '/papel'); await pulsa('#pq [data-v="numerada"]'); if (!await p.isChecked('#pnum-gris')) await pulsa('#pnum-gris');
    const r = await p.evaluate(() => { const s = document.querySelector('#vista svg'), T = [...s.querySelectorAll('text')].filter(t => /^\d+$/.test(t.textContent)), l = s.querySelector('path.lazo-papel'), L = l ? [...l.getAttribute('d').matchAll(/M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)/g)].map(m => m.slice(1).map(Number)) : [];
      const d = (x, y, [a, b, c, e]) => { const u = c - a, v = e - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1))); return Math.hypot(a + u * t - x, b + v * t - y); };
      let pisa = 0; if (L.length) T.forEach(t => { const x = +t.getAttribute('x'), y = +t.getAttribute('y'); if (L.some(q => d(x, y, q) < .4)) pisa++; });
      const caja = P => P.reduce((c, b) => [Math.min(c[0], b.x), Math.min(c[1], b.y), Math.max(c[2], b.x + b.width), Math.max(c[3], b.y + b.height)], [1e9, 1e9, -1e9, -1e9]);
      const G = caja([...s.querySelectorAll('path[fill^="rgb("]')].map(e => e.getBBox())), m = s.querySelector('rect[stroke-dasharray]'), hex = /malaga|shah-jahan|fez/.test(location.hash), D = caja(hex ? [m.getBBox()] : [...s.querySelectorAll('path[fill="none"]')].map(e => e.getBBox()));
      return { n: T.length, pisa, lazo: !!l, G, D }; });
    const fuera = Math.max(r.D[0] - r.G[0], r.D[1] - r.G[1], r.G[2] - r.D[2], r.G[3] - r.D[3]);
    ok(r.n > 5 && r.lazo === (ac === 'lazo') && r.pisa === 0 && fuera < 1, `${u} · numerada, ${ac}: ${r.n} números, ${r.pisa} sobre una línea; las piezas ${fuera < 1 ? 'no se salen' : 'SE SALEN ' + fuera.toFixed(1)}`);
    await pulsa('#pnum-gris');
  }
  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(mal ? `\n${mal} fallo(s)` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
