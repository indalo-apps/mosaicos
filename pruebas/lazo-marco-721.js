// 7.2.1 · Fallos que vio Carlos (el 3, al arreglar los otros) en Cintas verdes y azules (Damas 36), «En un marco» con «Lazo»:
// 1) en las esquinas, donde se cruzan tres cintas, quedaban picos y bordes a medias (la hoja se arregló en la 7.0.1, la obra y Pintar no):
//    los bordes de la cinta que enseña la hoja tienen que verse en el mismo sitio en la obra;
// 2) salía marcado el marco 20 × 25 y la hoja era un A3.
// 3) en Pintar, la cinta azul se volvía verde en cada cruce en que pasa por encima de la verde.
// Uso: node pruebas/con-servidor.js pruebas/lazo-marco-721.js
const { chromium } = require('playwright'); require('./abrir-ajustar')(chromium);
const U = process.env.BASE || 'http://127.0.0.1:8765/', K = 'alicatados-v1';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), errs = [];
  const p = await (await b.newContext({ viewport: { width: 1440, height: 1200 }, serviceWorkers: 'block', locale: 'es-ES' })).newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async () => { await p.goto('about:blank'); await p.goto(U + 'alicatados.html#e/damas36/proyecto'); await p.waitForTimeout(1000); };
  await p.goto(U + 'alicatados.html'); await p.evaluate(() => localStorage.clear()); await ir();
  await p.click('#acabado-ops [data-acabado="lazo"]'); await p.click('#pn [data-n="1"]'); await p.waitForTimeout(600);
  // Los bordes de la hoja, con una pieza, de 0 a 1 a lo ancho y a lo alto
  const S = await p.evaluate(() => { const L = [...document.querySelector('#vista .lazo-papel').getAttribute('d').matchAll(/M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)/g)].map(m => m.slice(1).map(Number)), X = L.flatMap(s => [s[0], s[2]]), Y = L.flatMap(s => [s[1], s[3]]), x = Math.min(...X), y = Math.min(...Y), w = Math.max(...X) - x, h = Math.max(...Y) - y; return L.map(s => [(s[0] - x) / w, (s[1] - y) / h, (s[2] - x) / w, (s[3] - y) / h]); });
  await p.click('#plan [data-v="obra"]'); await p.waitForTimeout(700); await p.click('#rep-ops [data-rn="1"]'); await p.waitForTimeout(500); await p.$eval('#ob-forma [data-v="cuadrado"]', x => x.click()); await p.waitForTimeout(700);
  const r = await p.evaluate(async S => {
    const s = document.querySelector('#ob-vista svg'), q = s.querySelector('clipPath rect'), n = k => +q.getAttribute(k), c = s.cloneNode(true), N = 1600;
    c.setAttribute('viewBox', [n('x'), n('y'), n('width'), n('height')].join(' ')); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', N); c.setAttribute('height', N); c.removeAttribute('style');
    // la imagen no lleva los estilos de la página: el grosor de la cinta, a mano
    c.querySelectorAll('.cinta-g').forEach(g => { const v = g.style; g.setAttribute('fill', 'none'); g.querySelectorAll('*').forEach(e => { e.style.cssText = `fill:none;stroke:${v.getPropertyValue('--d-tinta')};stroke-width:${v.getPropertyValue('--cw')};stroke-linecap:round;stroke-linejoin:round`; }); });
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c)); await im.decode();
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, N, N); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, N, N).data;
    const osc = (a, b) => { const A = Math.round(a), B = Math.round(b); for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const u = A + i, v = B + j; if (u >= 0 && v >= 0 && u < N && v < N && D[(v * N + u) * 4] < 110) return true; } return false; };
    // en las cuatro esquinas de la pieza (donde se cruzan las tres cintas), sin contar las puntas, que en la obra van redondeadas
    let tot = 0, falta = 0; for (const [a, b, d, e] of S) { const L = Math.hypot(d - a, e - b) * N; if (L < 40) continue; for (let t = 25; t <= L - 25; t += 6) { const u = a + (d - a) * t / L, v = b + (e - b) * t / L; if (Math.min(u, 1 - u) > .2 || Math.min(v, 1 - v) > .2 || Math.min(u, v, 1 - u, 1 - v) < .006) continue; tot++; if (!osc(u * N, v * N)) falta++; } }
    return { tot, falta };
  }, S);
  ok(r.tot > 200 && r.falta === 0, `En las esquinas, la obra lleva todos los bordes de cinta de la hoja (faltan ${r.falta} de ${r.tot})`);
  // 7.2.2 · Los dobleces de la cinta, en ángulo vivo (antes, redondeados por fuera): la punta de cada pico de la hoja está también en la obra
  const pic = await p.evaluate(() => { const s = document.querySelector('#ob-vista svg'), g = s.querySelector('.cinta-g'), t = [...g.querySelectorAll('.t0')], c = getComputedStyle(t[0]); return { j: c.strokeLinejoin, c: c.strokeLinecap, n: t.length > 1 ? (t[t.length - 1].getAttribute('d').match(/M/g) || []).length : 0 }; });
  ok(pic.j === 'miter' && pic.c === 'butt' && pic.n > 50, `Los dobleces de la cinta van en ángulo vivo (${pic.j}, ${pic.n} dobleces)`);
  // El marco marcado es el que da la hoja
  const marcado = () => p.$$eval('#mk-t [aria-pressed="true"], #mk-t2 [aria-pressed="true"], #mk-t3 [aria-pressed="true"]', x => x.map(y => y.dataset.v).join());
  await p.evaluate(K => { const s = JSON.parse(localStorage.getItem(K)); s.p.damas36.obra = { p: 'A3', o: 'v', n: 1, forma: 'cuadrado', mkSel: { t: '20x25', pas: 'ikea' } }; localStorage.setItem(K, JSON.stringify(s)); }, K); await ir();
  ok(await marcado() === '' && /29,7 × 42/.test(await p.textContent('#plan-tarj')), 'Con un A3 guardado y un marco sin usar, no sale ningún marco marcado');
  await p.click('#mk-t [data-v="20x25"]'); await p.waitForTimeout(500); ok(await marcado() === '20x25' && /18 × 23/.test(await p.textContent('#plan-tarj')), 'Al tocar 20 × 25, se marca y la hoja pasa a 18 × 23 cm');
  await ir(); ok(await marcado() === '20x25', 'Al volver a entrar, sigue marcado');
  await p.$eval('#ob-p [data-v="A3"]', x => x.click()); await p.waitForTimeout(400); ok(await marcado() === '', 'Al elegir después otra hoja en «Ajustar», se desmarca');
  // En Pintar, cada cruce lleva el color de la cinta que pasa por encima: un poco más allá del cruce, a un lado o al otro, sigue esa misma cinta
  await p.evaluate(() => localStorage.clear()); await p.goto('about:blank'); await p.goto(U + 'alicatados.html#e/damas36/colorear'); await p.waitForTimeout(1500);
  // (algún cruce justo en un doblez queda sin poder medirse: por eso no se pide el 100 %)
  const col = await p.evaluate(() => {
    const s = document.querySelector('#dib .puentes').closest('svg'), G = [...s.querySelectorAll('.cinta-g')].slice(1), de = c => G.filter(g => g.style.getPropertyValue('--d-tinta').trim().toLowerCase() === c.toLowerCase()).flatMap(g => [...g.querySelectorAll('path,line,polyline')]);
    const Z = [...s.querySelectorAll('.puente')], cols = Z.slice(0, -1).map(e => e.getAttribute('fill')); let n = 0, bien = 0;
    for (const e of Z.slice(0, -1)) { const L = de(e.getAttribute('fill')); for (const q of (e.getAttribute('d').match(/M[^MZ]+Z/g) || []).slice(0, 60)) { const P = q.slice(1, -1).split('L').map(x => x.trim().split(/[\s,]+/).map(Number)); if (P.length !== 4) continue; const cx = P.reduce((a, b) => a + b[0], 0) / 4, cy = P.reduce((a, b) => a + b[1], 0) / 4, dx = P[1][0] - P[0][0], dy = P[1][1] - P[0][1]; n++;
      if ([-.8, .8].some(k => { const pt = new DOMPoint(cx + dx * k, cy + dy * k); return L.some(x => x.isPointInStroke(pt)); })) bien++; } }
    return { n, bien, cols: new Set(cols).size };
  });
  ok(col.cols === 2 && col.n > 60 && col.bien >= col.n * .97, `En Pintar, la cinta de encima conserva su color en el cruce (${col.bien} de ${col.n}, ${col.cols} colores)`);
  ok(!errs.length, 'Sin errores de JavaScript ' + errs.join(' | '));
  await b.close(); console.log(mal ? `\n${mal} fallo(s)` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
