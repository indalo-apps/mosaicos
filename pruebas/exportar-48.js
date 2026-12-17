// 4.8 · Calcar › Exportar: certificado de autenticidad (PDF A5), plantillas de estarcido por colores (ZIP de SVG) y
// vídeo de cómo se dibuja (Estrellas y Rosetas; no en los alicatados, que aún trazan en Mosaicos).
// Uso: node pruebas/con-servidor.js pruebas/exportar-48.js
const { chromium } = require('playwright');
const fs = require('fs');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
function leerZip(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), out = {}; let i = 0;
  while (i + 4 <= b.length && v.getUint32(i, true) === 0x04034b50) { const n = v.getUint32(i + 18, true), ln = v.getUint16(i + 26, true), le = v.getUint16(i + 28, true);
    out[Buffer.from(b.subarray(i + 30, i + 30 + ln)).toString('utf8')] = b.subarray(i + 30 + ln + le, i + 30 + ln + le + n); i += 30 + ln + le + n; }
  return out;
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [], p = await (await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', acceptDownloads: true })).newPage();
  p.on('pageerror', e => errs.push(e.message));
  const bajar = async (sel, ms = 30000) => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: ms }).catch(() => null), p.click(sel)]); return d; };
  const exportar = async (u, id) => { await p.goto(U + u + `#e/${id}/obra`); await p.waitForTimeout(900); await p.click('[data-pp="exportar"]'); await p.waitForTimeout(200); await p.evaluate(() => document.querySelectorAll('#pp-exportar details.plegable').forEach(d => { d.open = true; })); };
  for (const [u, id, video] of [['estrellas.html', 'cordoba', true], ['rosetas.html', 'malaga', true], ['alicatados.html', 'zaguan', false]]) {
    const n = u.split('.')[0];
    await p.goto(U + u); await p.evaluate(() => localStorage.clear());
    await exportar(u, id);
    ok(await p.isVisible('#cert-tarj') && await p.isVisible('#est-tarj'), `${n}: certificado y estarcido en Obra › Exportar (5.7)`);
    ok((await p.isVisible('#vid-tarj')) === video, `${n}: la tarjeta del vídeo ${video ? 'está' : 'no está (alicatado)'}`);
    // Sin colores: el estarcido avisa y no deja descargar
    ok(await p.isDisabled('#est-zip') && /Pintar/.test(await p.textContent('#est-info')), `${n}: sin colores, el estarcido pide pintar antes`);
    // Certificado
    await p.fill('#cert-tit', 'Obra de prueba'); await p.fill('#cert-n', '7'); await p.fill('#cert-de', '50'); await p.dispatchEvent('#cert-de', 'change');
    let d = await bajar('#cert-pdf');
    ok(!!d && d.suggestedFilename() === `certificado-${id}-7.pdf`, `${n}: descarga certificado-${id}-7.pdf`);
    if (d) { const t = fs.readFileSync(await d.path()).toString('latin1');
      ok(t.startsWith('%PDF') && /CERTIFICADO DE AUTENTICIDAD/.test(t) && /Obra de prueba/.test(t) && /n\\272 7 de 50/.test(t) && /Estudio Otto/.test(t) && /Sello en seco/.test(t) && /MediaBox \[0 0 419\.53 595\.28\]/.test(t), `${n}: el PDF es A5 y lleva título, número, firma y sello`); }
    // Colores (al abrir Pintar) y estarcido
    await p.goto(U + u + `#e/${id}/colorear`); await p.waitForTimeout(900);
    await exportar(u, id);
    ok(await p.inputValue('#cert-n') === '7', `${n}: el certificado recuerda el número`);
    if (await p.isDisabled('#est-zip')) { ok(true, `${n}: (sin colores al abrir Pintar: estarcido sin probar)`); }
    else {
      await p.click('#est-p [data-v="2"]');
      const nInfo = +((await p.textContent('#est-info')).match(/^(\d+)/) || [])[1];
      d = await bajar('#est-zip'); ok(!!d && d.suggestedFilename() === `estarcido-${id}.zip`, `${n}: descarga estarcido-${id}.zip`);
      if (d) { const A = leerZip(new Uint8Array(fs.readFileSync(await d.path()))), svgs = Object.keys(A).filter(x => x.endsWith('.svg'));
        ok(svgs.length === nInfo && nInfo > 0, `${n}: una plantilla por color (${svgs.length} de ${nInfo})`);
        ok(svgs.every(x => /^estarcido-\d+-[a-z0-9-]+\.svg$/.test(x)) && svgs.every(x => { const s = Buffer.from(A[x]).toString('utf8'); return /width="[\d.]+mm"/.test(s) && (s.match(/A/g) || []).length >= 8 && /Z M?[\d.]+,|ZM[\d.]+,/.test(s); }), `${n}: SVG en mm, con marcas de las esquinas y huecos`);
        const L = Buffer.from(A['LEEME-README.txt'] || []).toString('utf8'); ok(/de claro a oscuro/.test(L) && /2 mm/.test(L) && /HOW TO PAINT/.test(L), `${n}: el LEEME lleva el orden, el puente y cómo pintar`); }
      ok(await p.getAttribute('#est-p [data-v="2"]', 'aria-pressed') === 'true', `${n}: se marca el puente elegido`);
    }
    if (video) {
      await p.evaluate(() => { window.MOSAICOS_VIDEO_S = 6; });
      ok(!(await p.isDisabled('#vid-grabar')), `${n}: el navegador puede grabar el vídeo`);
      d = await bajar('#vid-grabar', 40000);
      ok(!!d && /^video-.+\.(webm|mp4)$/.test(d.suggestedFilename()) && fs.statSync(await d.path()).size > 20000, `${n}: graba el vídeo (${d ? d.suggestedFilename() + ', ' + fs.statSync(await d.path()).size + ' bytes' : 'sin descarga'})`);
    }
  }
  ok(errs.length === 0, 'Sin errores de página' + (errs.length ? ': ' + errs[0] : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
