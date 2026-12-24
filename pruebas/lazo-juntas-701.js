// 7.0.1 · El lazo de los alicatados de cinta doble (lo que dibuja la Cricut, y la hoja de «Empezar» con «Lazo») sale limpio:
// ningún borde suelto (Damas 36: en las esquinas de la pieza, donde tres cintas se cruzan casi en el mismo punto, quedaban bordes
// a medias y cintas cortadas), ninguna línea que atraviese a otra (Patio de Felipe: dos dobleces punta con punta hacían un nudo)
// y ningún tramo dibujado dos veces (la Cricut pasaba dos veces por el mismo sitio).
// Uso: node pruebas/con-servidor.js pruebas/lazo-juntas-701.js
const { chromium } = require('playwright');
require('./abrir-ajustar')(chromium);   // 7.1: lo plegado en «Ajustar», a la vista
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const IDS = ['lazo8', 'zaguan2', 'felipe', 'barca', 'arrayanes', 'damas36', 'damas37'];

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const p = await (await b.newContext({ viewport: { width: 1024, height: 1366 }, locale: 'es-ES' })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(U + 'alicatados.html'); await p.evaluate(() => localStorage.clear());
  for (const id of IDS) {
    await p.goto(U + 'alicatados.html#e/' + id + '/proyecto'); await p.waitForTimeout(1200);
    await p.click('#acabado-ops [data-acabado="lazo"]'); await p.waitForTimeout(700);
    const r = await p.evaluate(() => {
      const el = document.querySelector('#vista .lazo-papel'); if (!el) return null;
      const S = []; for (const m of (el.getAttribute('d') || '').matchAll(/M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)/g)) S.push(m.slice(1).map(Number));
      const xs = S.flatMap(s => [s[0], s[2]]), ys = S.flatMap(s => [s[1], s[3]]), X0 = Math.min(...xs), X1 = Math.max(...xs), Y0 = Math.min(...ys), Y1 = Math.max(...ys);
      const E = 0.06, C = 3, rej = new Map(), K = (i, j) => i + ',' + j;
      S.forEach((s, i) => { const ks = new Set(); for (let t = 0; t <= 1; t += 0.05) ks.add(K(Math.floor((s[0] + (s[2] - s[0]) * t) / C), Math.floor((s[1] + (s[3] - s[1]) * t) / C))); for (const k of ks) { if (!rej.has(k)) rej.set(k, []); rej.get(k).push(i); } });
      const cerca = (x, y) => { const o = new Set(), i = Math.floor(x / C), j = Math.floor(y / C); for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (const k of rej.get(K(i + a, j + c)) || []) o.add(k); return o; };
      const dSeg = (x, y, s) => { const dx = s[2] - s[0], dy = s[3] - s[1], L2 = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (y - s[1]) * dy) / L2)); return Math.hypot(x - s[0] - t * dx, y - s[1] - t * dy); };
      let sueltos = 0, cruzan = 0, dobles = 0;
      S.forEach((s, i) => {
        for (const [x, y] of [[s[0], s[1]], [s[2], s[3]]]) { if (Math.min(x - X0, X1 - x, y - Y0, Y1 - y) < E) continue; let b = false; for (const j of cerca(x, y)) if (j !== i && dSeg(x, y, S[j]) < E) { b = true; break; } if (!b) sueltos++; }
        const mx = (s[0] + s[2]) / 2, my = (s[1] + s[3]) / 2, L = Math.hypot(s[2] - s[0], s[3] - s[1]);
        for (const j of cerca(mx, my)) { if (j <= i) continue; const t = S[j], rx = s[2] - s[0], ry = s[3] - s[1], sx = t[2] - t[0], sy = t[3] - t[1], den = rx * sy - ry * sx, Lt = Math.hypot(sx, sy);
          if (Math.abs(den) > 1e-9) { const a = ((t[0] - s[0]) * sy - (t[1] - s[1]) * sx) / den, c = ((t[0] - s[0]) * ry - (t[1] - s[1]) * rx) / den; if (a > .02 && a < .98 && c > .02 && c < .98 && Math.min(a * L, (1 - a) * L, c * Lt, (1 - c) * Lt) > .03) cruzan++; /* 7.2.2: más de 0,03 mm (en un tramo de 0,2 mm, el redondeo a la centésima ya pasaba del 2 %) */ }
          if (Math.abs(den) / (L * Lt) < 0.02 && dSeg(mx, my, t) < 0.05 && dSeg((t[0] + t[2]) / 2, (t[1] + t[3]) / 2, s) < 0.05 && Math.min(L, Lt) > 0.1) dobles++; }
      });
      return { n: S.length, sueltos, cruzan, dobles };
    });
    ok(r && r.n > 500, `${id}: la hoja enseña el lazo (${r ? r.n : 0} tramos)`);
    if (!r) continue;
    ok(r.sueltos === 0, `${id}: ningún borde de cinta suelto (${r.sueltos})`);
    ok(r.cruzan === 0, `${id}: ninguna línea atraviesa a otra (${r.cruzan})`);
    ok(r.dobles === 0, `${id}: ningún tramo dibujado dos veces (${r.dobles})`);
  }
  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close();
  console.log(mal ? `\n${mal} fallo(s)` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})();
