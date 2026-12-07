// 3.33 · Revisión de todos los alicatados con el criterio de la auditoría de la 3.27 (no debe volver a pasar).
// Uso: node pruebas/con-servidor.js pruebas/revision-alicatados.js
const { chromium } = require('playwright');
const URL0 = (process.env.BASE_L || 'http://localhost:8765/');
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const IDS = ['lazo8', 'zaguan', 'toledanos', 'cenador6', 'munecas17', 'cubos', 'alargadas', 'alfardones', 'octogonos', 'zaguan2', 'felipe', 'barca', 'arrayanes', 'taca', 'reyes28', 'reyes29', 'jambas31', 'damas36', 'damas37', 'mexuar'];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [], ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, locale: 'es-ES' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const conAviso = [], corta = [];
  for (const id of IDS) {
    await p.goto(URL0 + 'alicatados.html#e/' + id + '/colorear'); await p.waitForTimeout(900);
    const r = await p.evaluate(() => {
      const s = document.getElementById('dib'), R = s.getBoundingClientRect(), vb = s.viewBox.baseVal, k = Math.min(R.width / vb.width, R.height / vb.height);
      const verX = R.width / k / 2, verY = R.height / k / 2;   // lo que se ve, en unidades del dibujo (meet)
      let x = 0, y = 0; s.querySelectorAll('.cinta-g line').forEach(l => { x = Math.max(x, Math.abs(+l.getAttribute('x1')), Math.abs(+l.getAttribute('x2'))); y = Math.max(y, Math.abs(+l.getAttribute('y1')), Math.abs(+l.getAttribute('y2'))); });
      return { aviso: (document.getElementById('cc-aviso') || {}).textContent || '', cinta: s.querySelectorAll('.cinta-g line').length, x, y, verX, verY };
    });
    if (r.aviso) conAviso.push(id);
    if (r.cinta && (r.x < r.verX || r.y < r.verY)) corta.push(`${id} (${r.x.toFixed(2)} < ${r.verX.toFixed(2)})`);
  }
  // Con los colores del propio alicatado no se avisa de que una pieza se confunde con la cinta o las juntas
  ok(!conAviso.length, 'sin aviso de claridad con los colores del alicatado' + (conAviso.length ? ': ' + conAviso.join(', ') : ''));
  // La cinta (o las juntas) llega hasta el borde de lo que se ve, como las piezas
  ok(!corta.length, 'la cinta llega al borde del mosaico' + (corta.length ? ': ' + corta.join(', ') : ''));
  // Damas 36 con colores propios en las piezas: se compara con cada tipo de cinta (verde y azul), no con «todas las cintas»
  await p.goto(URL0 + 'alicatados.html#e/damas36/colorear'); await p.waitForTimeout(900);
  await p.evaluate(() => { const i = document.getElementById('cc-t0'); i.value = '#fbfaf5'; i.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(300);
  ok(/Se confunden con la cinta/.test(await p.textContent('#cc-aviso')), 'Damas 36: si una cinta se pone del color de las piezas, sí avisa');
  ok(!errs.length, 'sin errores en la página' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
