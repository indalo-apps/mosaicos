// 3.75 · Guardar imagen en PNG o JPG, con fondo de papel o transparente (kit 1.14): DIBUJO.imagen en tres páginas y en la obra.
// Uso: node pruebas/con-servidor.js pruebas/imagen-formato.js
const { chromium } = require('playwright');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [], p = await (await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES' })).newPage();
  p.on('pageerror', e => errs.push(e.message));
  // Lee el blob: tipo y alfa de la esquina y del centro
  const probar = (o) => p.evaluate(async o => {
    const blob = await DIBUJO.imagen('<circle cx="0" cy="0" r="0.5" fill="#c33"/>', '-1 -1 2 2', o);
    const im = await createImageBitmap(blob), c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    return { tipo: blob.type, esq: [...x.getImageData(2, 2, 1, 1).data], cen: [...x.getImageData(im.width >> 1, im.height >> 1, 1, 1).data], w: im.width };
  }, o);
  for (const u of ['alicatados.html#e/zaguan/colorear', 'estrellas.html#e/fez/colorear', 'rosetas.html#e/malaga/colorear']) {
    await p.evaluate(() => localStorage.clear()).catch(() => {}); await p.goto(U + u); await p.waitForTimeout(900);
    const n = u.split('.')[0];
    ok(await p.isVisible('#img-op-f') || await p.locator('#img-op-f').count() === 1, `${n}: hay listas de formato y fondo junto a «Guardar imagen»`);
    const a = await probar({}), t = await probar({ transparente: true }), j = await probar({ jpg: true, transparente: true });
    ok(a.tipo === 'image/png' && a.esq[3] === 255, `${n}: PNG con fondo de papel, opaco`);
    ok(t.tipo === 'image/png' && t.esq[3] === 0 && t.cen[3] === 255, `${n}: PNG transparente (esquina sin color, dibujo opaco)`);
    ok(j.tipo === 'image/jpeg' && j.w === a.w, `${n}: JPG (aunque se pida transparente) y del mismo tamaño`);
  }
  // Las listas: JPG apaga «Fondo» y se recuerda
  await p.goto(U + 'estrellas.html#e/fez/colorear'); await p.waitForTimeout(800);
  await p.click('[data-pp="exportar"]'); await p.waitForTimeout(200); await p.selectOption('#img-op-t', 'transparente');
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('mosaicos-imagen-v1')).transparente === true), 'Se recuerda «Transparente»');
  await p.selectOption('#img-op-f', 'jpg');
  ok(await p.isDisabled('#img-op-t') && /no admite transparencia/.test(await p.textContent('#img-op-n')), 'Con JPG, «Fondo» se desactiva y lo explica');
  const [d] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }).catch(() => null), p.click('#bajar')]);
  ok(!!d && /\.jpg$/.test(d.suggestedFilename()), 'El botón descarga un .jpg: ' + (d && d.suggestedFilename()));
  await p.selectOption('#img-op-f', 'png');
  const [d2] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }).catch(() => null), p.click('#bajar')]);
  ok(!!d2 && /\.png$/.test(d2.suggestedFilename()), 'Y un .png: ' + (d2 && d2.suggestedFilename()));
  // La obra para colgar: mismas listas y descarga en JPG
  await p.goto(U + 'estrellas.html#e/fez/obra'); await p.waitForSelector('.ob-dib', { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(500);
  ok(await p.locator('#ob-imgop-f').count() === 1, 'Obra: hay listas de formato y fondo');
  await p.evaluate(() => { document.querySelectorAll('details').forEach(d => d.open = true); document.querySelectorAll('[hidden]').forEach(() => 0); });
  await p.evaluate(() => { const s = document.getElementById('ob-imgop-f'); s.value = 'jpg'; s.dispatchEvent(new Event('change')); });
  const [d3] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }).catch(() => null), p.evaluate(() => document.getElementById('ob-img').click())]);
  ok(!!d3 && /^obra-fez\.jpg$/.test(d3.suggestedFilename()), 'Obra: descarga ' + (d3 && d3.suggestedFilename()));
  ok(errs.length === 0, 'Sin errores de página' + (errs.length ? ': ' + errs[0] : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
