// 3.85 · «Obra terminada (PDF)» en «6 · Obra» y en «1 · Tu papel» (plan de obra): una sola página del tamaño de la hoja, con la obra en color y nada más
// 3.86: solo las líneas finales (vectoriales) para pintarla a la acuarela; en los alicatados de cinta, los dos bordes de la cinta.
// Ni título, ni regla de 5 cm, ni pie: el PDF no lleva texto.
// Uso: node pruebas/con-servidor.js pruebas/obra-terminada.js
const { chromium } = require('playwright');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [], p = await (await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', acceptDownloads: true })).newPage();
  p.on('pageerror', e => errs.push(e.message));
  for (const u of ['estrellas.html#e/fez/obra', 'alicatados.html#e/zaguan/obra', 'alicatados.html#e/damas37/obra']) {
    const n = u.split('.')[0];
    await p.goto(U + u); await p.waitForTimeout(1200);
    ok(await p.locator('#ob-fin').count() === 1, `${n}: está el botón «Obra terminada (PDF)»`);
    const [d] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }).catch(() => null), p.evaluate(() => document.getElementById('ob-fin').click())]);
    ok(!!d && /^obra-terminada-.*\.pdf$/.test(d.suggestedFilename()), `${n}: descarga ${d && d.suggestedFilename()}`);
    if (!d) continue;
    const buf = require('fs').readFileSync(await d.path()), s = buf.toString('latin1');
    const mb = (s.match(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/) || []).slice(1).map(Number);
    ok(s.startsWith('%PDF-1.4') && /%%EOF$/.test(s), `${n}: es un PDF completo`);
    ok((s.match(/\/Type \/Page\b/g) || []).length === 1, `${n}: una sola página`);
    ok(!/\bTj\b/.test(s), `${n}: sin texto (ni título, ni «5 cm», ni pie)`);
    ok(!/\/Subtype \/Image/.test(s) && (s.match(/ l S/g) || []).length > 50, `${n}: solo líneas vectoriales, sin imagen (${(s.match(/ l S/g) || []).length} líneas)`);
    ok(!/ h f\b/.test(s), `${n}: sin rellenos de color: es para pintarla`);
    // 3.91 · En los alicatados de cinta, los cruces van entrelazados: el borde de la cinta de encima cruza la de abajo, así que en
    // cada cruce cuatro esquinas de pieza reciben una tercera línea. Antes el cruce quedaba abierto (ninguna esquina con tres).
    if (/damas37/.test(u)) {
      const gr = new Map(); for (const [, a, b2, c, e] of s.matchAll(/([\d.]+) ([\d.]+) m ([\d.]+) ([\d.]+) l S/g)) for (const k of [Math.round(a * 10) + ',' + Math.round(b2 * 10), Math.round(c * 10) + ',' + Math.round(e * 10)]) gr.set(k, (gr.get(k) || 0) + 1);
      const tres = [...gr.values()].filter(v => v === 3).length;
      ok(tres > 100, `${n} (damas37): las cintas se entrelazan en los cruces (${tres} esquinas con el borde de la cinta de encima)`);
    }
    const wh = (d.suggestedFilename().match(/-([\d.]+)x([\d.]+)\.pdf$/) || []).slice(1).map(Number);
    ok(mb.length === 2 && wh.length === 2 && Math.abs(mb[0] / 72 * 2.54 - wh[0]) < 0.05 && Math.abs(mb[1] / 72 * 2.54 - wh[1]) < 0.05, `${n}: la página es la hoja de la obra (${mb.map(v => (v / 72 * 2.54).toFixed(1)).join(' × ')} cm)`);
  }
  // También en «1 · Tu papel» con el plan «Una obra para colgar», en la pestaña Exportar (3.88; antes, Diseño), para imprimirla directamente
  await p.goto(U + 'estrellas.html#e/fez/proyecto'); await p.waitForTimeout(1200);
  await p.click('#plan [data-v="obra"]'); await p.waitForTimeout(800); await p.click('[data-pp="mas"]'); await p.waitForTimeout(200);
  ok(await p.isVisible('#ob-fin'), 'Empezar (obra): el botón «Obra terminada (PDF)» se ve en la pestaña Más (6.0: Exportar solo en la última etapa)');
  const [d4] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }).catch(() => null), p.click('#ob-fin')]);
  ok(!!d4 && /^obra-terminada-fez-.*\.pdf$/.test(d4.suggestedFilename()), 'Tu papel (obra): descarga ' + (d4 && d4.suggestedFilename()));
  // 3.87 · El tono de la línea junto al botón: «Gris suave» se marca, se recuerda y aclara la línea del PDF
  await p.click('#ob-tono [data-v="suave"]'); await p.waitForTimeout(200);
  ok(await p.getAttribute('#ob-tono [data-v="suave"]', 'aria-pressed') === 'true', 'Tu papel (obra): «Gris suave» queda marcado');
  const [d5] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }).catch(() => null), p.click('#ob-fin')]);
  const s5 = d5 ? require('fs').readFileSync(await d5.path()).toString('latin1') : '';
  ok(/0\.7 G/.test(s5) && !/0\.35 G/.test(s5), 'Tu papel (obra): con «Gris suave», el PDF sale con la línea suave');
  await p.goto(U + 'estrellas.html#e/fez/obra'); await p.waitForTimeout(1200);
  ok(await p.getAttribute('#ob-tono [data-v="suave"]', 'aria-pressed') === 'true', 'Obra: se recuerda «Gris suave» elegido en Tu papel');
  ok(errs.length === 0, 'Sin errores de página' + (errs.length ? ': ' + errs[0] : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
