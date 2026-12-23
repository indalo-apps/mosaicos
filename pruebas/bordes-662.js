// 6.6.2 · Casilla «Mostrar el borde de las piezas (a trazos)» en Empezar (pedida tras la 6.5.2, con Damas 37 en 10 × 10).
// De partida está marcada, como antes. Si se quita, el borde de cada pieza no sale en la vista ni en la plantilla en PDF
// («Mosaico repetido» y la lámina); los SVG de Cricut y láser nunca lo llevan. Se guarda (st.sinBordes).
// Uso: node pruebas/con-servidor.js pruebas/bordes-662.js
const { chromium } = require('playwright'), fs = require('fs');
require('./abrir-ajustar')(chromium);   // 7.1: lo plegado en «Ajustar», a la vista
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1024, height: 1366 }, locale: 'es-ES', acceptDownloads: true });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 1300) => { await p.goto(U + u); await p.waitForTimeout(ms); };
  const axe = async sel => p.evaluate(async ([a, s]) => { if (!window.axe) eval(a); const r = await axe.run(document.querySelector(s), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }); return r.violations.map(v => v.id + ': ' + v.nodes.length); }, [AXE, sel]);
  const bordes = () => p.evaluate(() => document.querySelectorAll('#vista .borde-pieza').length);
  // La plantilla en PDF («Mosaico repetido»): cuántas veces pone rayas (operador «d» con un patrón)
  const rayasPDF = async () => {
    const [dl] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => document.getElementById('pdf').click())]);
    const t = fs.readFileSync(await dl.path(), 'latin1'); return (t.match(/\[[\d. ]+\] *\d* *d\b/g) || []).filter(x => !/^\[\s*\]/.test(x)).length;
  };

  await ir('alicatados.html'); await p.evaluate(() => localStorage.clear());
  await ir('alicatados.html#e/damas37/proyecto');
  await p.getByRole('button', { name: 'A medida', exact: true }).first().click(); await p.waitForTimeout(200);
  for (const n of ['Ancho (cm)', 'Alto (cm)']) { const i = p.getByLabel(n).filter({ visible: true }).first(); await i.fill('10'); await i.press('Tab'); }
  await p.waitForTimeout(400);
  ok(await p.isVisible('#pt-bordes'), 'Empezar: la casilla «Mostrar el borde de las piezas»');
  ok(await p.isChecked('#pt-bordes'), 'De partida está marcada');
  ok(await bordes() > 0, `Marcada: la vista enseña el borde de las piezas (${await bordes()} tramos)`);
  await p.uncheck('#pt-bordes'); await p.waitForTimeout(300);
  ok(await bordes() === 0, 'Sin marcar: la vista no tiene ningún borde de pieza');
  ok(!/rayas gruesas/.test(await p.textContent('#pt-txt')), 'El texto ya no habla de las rayas del borde');
  ok((await axe('#etapa')).length === 0, 'axe sin avisos en Empezar');
  await ir('alicatados.html#e/damas37/proyecto');
  ok(!(await p.isChecked('#pt-bordes')) && await bordes() === 0, 'Se recuerda al volver a Empezar');

  // Calcar › «Mosaico repetido»: el PDF sin rayas; y con la casilla marcada, con rayas
  await ir('alicatados.html#e/damas37/calcar');
  await p.evaluate(() => { const b = document.querySelector('#pq-m [data-v="calcar"]') || document.querySelector('#pq [data-v="mosaico"]'); if (b) b.click(); });
  await p.waitForTimeout(400);
  ok(await bordes() === 0, 'Calcar: la vista tampoco tiene el borde');
  ok(!/rayas finas/.test(await p.textContent('#pmos-t')), 'Calcar: el texto de la plantilla no habla del borde');
  const sin = await rayasPDF();
  ok(sin === 0, `Calcar: el PDF de la plantilla no tiene líneas a trazos (${sin})`);
  await ir('alicatados.html#e/damas37/proyecto'); await p.check('#pt-bordes'); await p.waitForTimeout(300);
  await ir('alicatados.html#e/damas37/calcar');
  const con = await rayasPDF();
  ok(con > 0, `Con la casilla marcada, el PDF sí lleva el borde a trazos (${con})`);

  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close();
  console.log(mal ? `\n${mal} fallo(s)` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
