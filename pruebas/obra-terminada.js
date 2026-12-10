// 3.85 · «Obra terminada (PDF)» en «6 · Obra» y en «1 · Tu papel» (plan de obra): una sola página del tamaño de la hoja, con la obra en color y nada más
// (ni título, ni regla de 5 cm, ni pie: el PDF no lleva texto). Kit 1.16: PDFS.foto y DIBUJO.imagen con px y fondo.
// Uso: node pruebas/con-servidor.js pruebas/obra-terminada.js
const { chromium } = require('playwright');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [], p = await (await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', acceptDownloads: true })).newPage();
  p.on('pageerror', e => errs.push(e.message));
  for (const u of ['estrellas.html#e/fez/obra', 'alicatados.html#e/zaguan/obra']) {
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
    ok(/\/Filter \/DCTDecode/.test(s) && /\/Im1 Do/.test(s), `${n}: lleva la obra como imagen`);
    const sinFoto = s.replace(/stream\n[\s\S]*?\nendstream/g, m => m.includes('Do Q') ? m : '');
    ok(!/\/Font|\bTj\b/.test(sinFoto), `${n}: sin texto (ni título, ni «5 cm», ni pie)`);
    const W = +(s.match(/\/Width (\d+)/) || [])[1], H = +(s.match(/\/Height (\d+)/) || [])[1];
    ok(mb.length === 2 && Math.abs(mb[0] / mb[1] - W / H) < 0.01, `${n}: la imagen llena la página sin deformarse (${W}×${H} px en ${mb.map(v => (v / 72 * 2.54).toFixed(1)).join(' × ')} cm)`);
    const ppp = W / (mb[0] / 72);
    ok(ppp > 150 && W * H <= 16.1e6, `${n}: resolución para imprimir (${Math.round(ppp)} ppp) sin pasar de 16 Mpx`);
    // La imagen, con fondo blanco y sin el borde gris de la hoja: la esquina es blanca
    const esq = await p.evaluate(async b64 => {
      const im = await createImageBitmap(new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], { type: 'image/jpeg' }));
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      return [...x.getImageData(1, 1, 1, 1).data];
    }, (() => { const i = buf.indexOf('stream\n', buf.indexOf('/DCTDecode')) + 7, L = +(s.match(/\/DCTDecode \/Length (\d+)/) || [])[1]; return buf.subarray(i, i + L).toString('base64'); })());
    ok(esq[0] > 245 && esq[1] > 245 && esq[2] > 245, `${n}: el borde de la hoja sale blanco, sin línea gris (${esq.slice(0, 3)})`);
  }
  // También en «1 · Tu papel» con el plan «Una obra para colgar», en la pestaña Diseño, para imprimirla directamente
  await p.goto(U + 'estrellas.html#e/fez/proyecto'); await p.waitForTimeout(1200);
  await p.click('#plan [data-v="obra"]'); await p.waitForTimeout(800);
  ok(await p.isVisible('#ob-fin'), 'Tu papel (obra): el botón «Obra terminada (PDF)» se ve en la pestaña Diseño');
  const [d4] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }).catch(() => null), p.click('#ob-fin')]);
  ok(!!d4 && /^obra-terminada-fez-.*\.pdf$/.test(d4.suggestedFilename()), 'Tu papel (obra): descarga ' + (d4 && d4.suggestedFilename()));
  ok(/Pintar/.test(await p.textContent('#ob-msg')), 'Tu papel (obra): sin pintar, avisa de que sale solo con las líneas');
  ok(errs.length === 0, 'Sin errores de página' + (errs.length ? ': ' + errs[0] : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
