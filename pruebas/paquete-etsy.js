// 4.0 · Paquete para vender en Etsy (Calcar › Exportar): un ZIP con la lámina en A4 y Carta, la numerada (con colores),
// los SVG para Cricut y láser, el marcapáginas, dos imágenes de 2000 px y el LEEME con la licencia.
// Uso: node pruebas/con-servidor.js pruebas/paquete-etsy.js
const { chromium } = require('playwright');
const fs = require('fs');
const ZIP = require('../src/patrones/zip.js');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
// Lee un ZIP sin comprimir: nombre → bytes, comprobando el CRC de cada archivo y el directorio central
function leerZip(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), out = {}; let i = 0, crcBien = true;
  while (v.getUint32(i, true) === 0x04034b50) {
    const crc = v.getUint32(i + 14, true), n = v.getUint32(i + 18, true), ln = v.getUint16(i + 26, true), le = v.getUint16(i + 28, true);
    const nombre = Buffer.from(b.subarray(i + 30, i + 30 + ln)).toString('utf8'), dat = b.subarray(i + 30 + ln + le, i + 30 + ln + le + n);
    if (ZIP.crc32(dat) !== crc) crcBien = false; out[nombre] = dat; i += 30 + ln + le + n;
  }
  const fin = b.length - 22, total = v.getUint32(fin, true) === 0x06054b50 ? v.getUint16(fin + 10, true) : -1;
  return { archivos: out, crcBien, central: total === Object.keys(out).length };
}
const empieza = (d, s) => Buffer.from(d.subarray(0, s.length)).toString('latin1') === s;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [], p = await (await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', acceptDownloads: true })).newPage();
  p.on('pageerror', e => errs.push(e.message));
  const bajar = async () => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }).catch(() => null), p.click('#etsy-zip')]); return d; };
  for (const [u, id, clave] of [['alicatados.html', 'zaguan', 'alicatados-v1'], ['estrellas.html', 'cordoba', null], ['rosetas.html', 'malaga', null]]) {
    const n = u.split('.')[0];
    await p.goto(U + u); await p.evaluate(() => localStorage.clear()); await p.goto(U + u + `#e/${id}/obra`); await p.waitForTimeout(1000);
    await p.click('[data-pp="exportar"]'); await p.waitForTimeout(200); await p.evaluate(() => document.querySelectorAll('#pp-exportar details.plegable').forEach(d => { d.open = true; }));
    ok(await p.isVisible('#etsy-tarj') && await p.isVisible('#etsy-zip'), `${n}: la tarjeta del paquete para Etsy está en Obra › Exportar (5.7)`);
    let d = await bajar();
    ok(!!d && d.suggestedFilename() === `etsy-${id}.zip`, `${n}: descarga etsy-${id}.zip` + (d ? '' : ' (no hubo descarga)'));
    if (!d) continue;
    let Z = leerZip(new Uint8Array(fs.readFileSync(await d.path()))), A = Z.archivos, nom = Object.keys(A);
    ok(Z.crcBien && Z.central, `${n}: el ZIP se lee bien (CRC y directorio central)`);
    const sin = ['LEEME-README.txt', 'lamina-A4.pdf', 'lamina-Carta.pdf', 'anuncio-entera.png', 'anuncio-cuadrada.png'].filter(x => !A[x]);
    ok(!sin.length, `${n}: lleva LEEME, láminas A4 y Carta e imágenes` + (sin.length ? ' (faltan ' + sin.join(', ') + ')' : ''));
    ok(nom.some(x => /^cricut-rotulador-A4\.svg$/.test(x)) && nom.some(x => /^corte-laser-celosia-A4\.svg$/.test(x)), `${n}: lleva los SVG de Cricut y láser`);
    ok(nom.filter(x => x.endsWith('.pdf')).every(x => empieza(A[x], '%PDF')) && nom.filter(x => x.endsWith('.png')).every(x => empieza(A[x], '\x89PNG')) && nom.filter(x => x.endsWith('.svg')).every(x => /<svg[^>]+width="[\d.]+mm"/.test(Buffer.from(A[x]).toString('utf8'))), `${n}: PDF, PNG y SVG (en mm) válidos`);
    const png = x => { const v = Buffer.from(A[x]); return [v.readUInt32BE(16), v.readUInt32BE(20)]; };
    const [qw, qh] = png('anuncio-cuadrada.png'), [ew, eh] = png('anuncio-entera.png');
    ok(qw === 2000 && qh === 2000 && Math.max(ew, eh) === 2000, `${n}: imágenes de 2000 px (cuadrada ${qw} × ${qh}, entera ${ew} × ${eh})`);
    let L = Buffer.from(A['LEEME-README.txt']).toString('utf8');
    ok(/Estudio Otto · Almería/.test(L) && /Solo para uso personal/.test(L) && /Personal use only/.test(L) && /100 %/.test(L), `${n}: el LEEME lleva firma, licencia personal y cómo imprimir, en los dos idiomas`);
    ok(nom.every(x => x === 'LEEME-README.txt' || L.includes(x)), `${n}: el LEEME nombra cada archivo del paquete`);
    // Licencia comercial, otra firma y colores: sale la numerada y se recuerda la elección
    await p.click('#etsy-lic [data-v="comercial"]'); await p.fill('#etsy-firma', 'Taller de prueba');
    await p.goto(U + u + `#e/${id}/colorear`); await p.waitForTimeout(900);
    const hay = await p.evaluate(() => { for (let i = 0; i < localStorage.length; i++) { try { const e = JSON.parse(localStorage.getItem(localStorage.key(i))); if (e && e.p) for (const k in e.p) if (e.p[k].colores && Object.values(e.p[k].colores).some(Boolean)) return true; } catch (x) { } } return false; });
    await p.goto(U + u + `#e/${id}/obra`); await p.waitForTimeout(900); await p.click('[data-pp="exportar"]'); await p.waitForTimeout(200); await p.evaluate(() => document.querySelectorAll('#pp-exportar details.plegable').forEach(d => { d.open = true; }));
    ok(await p.getAttribute('#etsy-lic [data-v="comercial"]', 'aria-pressed') === 'true' && await p.inputValue('#etsy-firma') === 'Taller de prueba', `${n}: se recuerdan la licencia y la firma`);
    d = await bajar(); Z = leerZip(new Uint8Array(fs.readFileSync(await d.path()))); A = Z.archivos; L = Buffer.from(A['LEEME-README.txt']).toString('utf8');
    ok(/Taller de prueba/.test(L) && /vender los objetos que hagas a mano/.test(L) && /sell the items you make/.test(L), `${n}: el LEEME lleva la firma nueva y la licencia comercial`);
    ok(!hay || (A['numerada-A4.pdf'] && A['numerada-Carta.pdf']), `${n}: con colores, lleva la numerada en A4 y Carta` + (hay ? '' : ' (sin colores al abrir Pintar)'));
  }
  // El ZIP con nombres acentuados (UTF-8)
  const z = await p.evaluate(async () => { const b = await ZIP.crear([{ nombre: 'lámina.txt', datos: 'año' }]); return [...new Uint8Array(await b.arrayBuffer())]; });
  const R = leerZip(new Uint8Array(z));
  ok(R.crcBien && Buffer.from(R.archivos['lámina.txt'] || []).toString('utf8') === 'año', 'ZIP: nombres y textos con tildes');
  ok(errs.length === 0, 'Sin errores de página' + (errs.length ? ': ' + errs[0] : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
