// 3.20 · El diálogo de Explorar el ángulo, en inglés también en Mosaicos (index.html), y las fichas en PDF de Saber más.
// Uso: node pruebas/con-servidor.js pruebas/hankin-ingles.js
const { chromium } = require('playwright');
// 5 puntas: sí se divide de forma exacta (pentágono); el aviso solo sale con 7, 9, 11, 13 y 14
const ES = /\b(el|la|los|las|del|que|con|una?|por|para|cada|lado|ángulo|puntas|red|de)\b|[áéíóúñ¿¡]/i;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), p = await b.newPage({ locale: 'en-US', acceptDownloads: true });
  const errores = []; p.on('pageerror', e => errores.push(e.message));
  await p.addInitScript(() => localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: 'en' })));
  await p.goto((process.env.BASE || 'http://127.0.0.1:8765/') + 'index.html#saber'); await p.waitForTimeout(600); await p.evaluate(() => document.querySelectorAll('#v-saber details').forEach(d => d.open = true));   // 3.94: Saber más sale plegado
  let ok = 0, mal = 0; const comp = (c, m) => c ? ok++ : (mal++, console.log('✗ ' + m));
  const restos = async () => p.evaluate(re => { const d = document.getElementById('dlg-hankin'), out = new Set();
    const w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const v = n.nodeValue.trim(); if (v && n.parentElement.closest('[hidden]') == null && new RegExp(re, 'i').test(v)) out.add(v); }
    d.querySelectorAll('[aria-label],[aria-valuetext]').forEach(e => ['aria-label', 'aria-valuetext'].forEach(a => { const v = e.getAttribute(a); if (v && new RegExp(re, 'i').test(v)) out.add(a + ': ' + v); }));
    return [...out]; }, ES.source);
  const vistos = new Set();
  await p.evaluate(() => HANKIN.abrir()); await p.waitForTimeout(300);
  comp(/angle of stars/i.test(await p.textContent('#hk-tit')), 'el título del diálogo sigue en español');
  for (const r of await p.$$eval('#hk-red [data-r]', L => L.map(x => x.dataset.r))) {
    await p.click(`#hk-red [data-r="${r}"]`); await p.waitForTimeout(80);
    for (const f of await p.$$eval('#hk-fam [data-f]', L => L.map(x => x.dataset.f)).catch(() => [])) { if (await p.isVisible(`#hk-fam [data-f="${f}"]`)) { await p.click(`#hk-fam [data-f="${f}"]`); await p.waitForTimeout(60); (await restos()).forEach(x => vistos.add(x)); } }
    (await restos()).forEach(x => vistos.add(x));
  }
  for (const v of [20, 50, 80]) { await p.$eval('#hk-th', (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v); await p.waitForTimeout(60); (await restos()).forEach(x => vistos.add(x)); }
  comp(vistos.size === 0, 'textos del diálogo sin traducir:\n  ' + [...vistos].join('\n  '));
  // Fichas en PDF: el texto va en inglés
  await p.evaluate(() => { const d = document.getElementById('dlg-hankin'); if (window.cerrarDlg) cerrarDlg('dlg-hankin'); else d.hidden = true; });
  for (const n of ['primaria', 'eso']) { const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#ficha-' + n)]);
    const t = require('fs').readFileSync(await dl.path(), 'latin1');
    comp(/worksheet/i.test(dl.suggestedFilename()) && /worksheet/i.test(t) && !/Nombre:|Ficha de/.test(t), `ficha ${n}: no sale en inglés (${dl.suggestedFilename()})`); }
  // Y en español sigue en español
  await p.evaluate(() => localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: 'es' })));
  const q = await b.newPage({ locale: 'es-ES' }); await q.goto((process.env.BASE || 'http://127.0.0.1:8765/') + 'index.html#saber'); await q.waitForTimeout(500); await q.evaluate(() => document.querySelectorAll('#v-saber details').forEach(d => d.open = true));
  await q.evaluate(() => HANKIN.abrir()); await q.waitForTimeout(200);
  comp(/ángulo de las estrellas/.test(await q.textContent('#hk-tit')), 'en español, el título cambió');
  comp(!errores.length, 'errores: ' + errores.join(' | '));
  console.log(`hankin-ingles: ${ok} bien, ${mal} mal`); await b.close(); process.exit(mal ? 1 : 0);
})();
