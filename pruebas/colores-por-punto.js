// 4.0 · Los colores se guardan también por un punto dentro de cada pieza (st.ptos). Si las piezas cambian de número u orden
// (como pasó en Fez y Sultán Hasán), cada color vuelve a la pieza que contiene su punto, sin migraciones a medida.
// Uso: node pruebas/con-servidor.js pruebas/colores-por-punto.js
const { chromium } = require('playwright');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES' })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  for (const [pag, clave, id] of [['rosetas.html', 'rosetas-v1', 'malaga'], ['alicatados.html', 'alicatados-v1', 'zaguan']]) {
    await p.goto(U + pag); await p.evaluate(() => localStorage.clear());
    await p.goto(U + pag + '#e/' + id + '/colorear'); await p.waitForTimeout(1200);
    // Pinta dos piezas (la 0 y la 3) con colores conocidos y guarda
    await p.evaluate(([clave, id]) => { const e = JSON.parse(localStorage.getItem(clave)); e.p[id].colores = { 0: '#111111', 3: '#ee2222' }; localStorage.setItem(clave, JSON.stringify(e)); }, [clave, id]);
    await p.reload(); await p.waitForTimeout(1200);
    await p.click('[data-pp="pincel"]').catch(() => {}); await p.waitForTimeout(200);
    await p.evaluate(() => document.querySelector('.cara[data-i="5"]') && document.querySelector('.cara[data-i="5"]').dispatchEvent(new MouseEvent('click', { bubbles: true })));
    await p.waitForTimeout(400);
    const e1 = await p.evaluate(([clave, id]) => JSON.parse(localStorage.getItem(clave)).p[id], [clave, id]);
    ok(!!e1.ptos && !!e1.ptos[0] && !!e1.ptos[3], `${pag}: guarda un punto de cada pieza pintada (${Object.keys(e1.ptos || {}).join(',')})`);
    // Simula una versión que numera las piezas de otra forma: los colores y sus puntos, con otros números
    await p.evaluate(([clave, id]) => { const e = JSON.parse(localStorage.getItem(clave)), s = e.p[id];
      s.colores = { 40: s.colores[0], 41: s.colores[3] }; s.ptos = { 40: s.ptos[0], 41: s.ptos[3] }; localStorage.setItem(clave, JSON.stringify(e)); }, [clave, id]);
    await p.reload(); await p.waitForTimeout(1500);
    const e2 = await p.evaluate(([clave, id]) => JSON.parse(localStorage.getItem(clave)).p[id], [clave, id]);
    ok(e2.colores[0] === '#111111' && e2.colores[3] === '#ee2222' && e2.colores[40] == null, `${pag}: al abrir, cada color vuelve a su pieza por el punto (${JSON.stringify(e2.colores).slice(0, 80)})`);
  }
  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs[0] : ''));
  await b.close(); console.log(mal ? `\n${mal} mal` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})();
