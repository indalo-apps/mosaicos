// 8.2.3 · Con «Lazo» en Empezar, también lo llevan el paquete de Etsy, el certificado, el estarcido, la obra terminada y el vídeo; el paquete
// se prepara en las estrellas sueltas (antes fallaba) y «Guardar imagen» en Pintar no sale en blanco (el borde de la hoja lo tapaba todo).
// Uso: node pruebas/con-servidor.js pruebas/lazo-etsy-823.js
const { chromium } = require('playwright'), fs = require('fs'); require('./abrir-ajustar')(chromium);
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const leerZip = b => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength), o = {}; let i = 0; while (v.getUint32(i, true) === 0x04034b50) { const n = v.getUint32(i + 18, true), ln = v.getUint16(i + 26, true), le = v.getUint16(i + 28, true); o[Buffer.from(b.subarray(i + 30, i + 30 + ln)).toString('utf8')] = Buffer.from(b.subarray(i + 30 + ln + le, i + 30 + ln + le + n)); i += 30 + ln + le + n; } return o; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), errs = [];
  const p = await (await b.newContext({ viewport: { width: 1024, height: 1366 }, serviceWorkers: 'block', locale: 'es-ES', acceptDownloads: true })).newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async u => { await p.goto('about:blank'); await p.goto(U + u); await p.waitForTimeout(800); };
  const pulsa = async s => { await p.$eval(s, x => x.click()); await p.waitForTimeout(350); };
  const baja = async s => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 45000 }).catch(() => null), p.$eval(s, x => x.click())]); return d ? fs.readFileSync(await d.path()) : Buffer.alloc(0); };
  // Cuántos colores y qué parte de la imagen no es el fondo
  const mira = png => p.evaluate(async d => { const im = new Image(); im.src = 'data:image/png;base64,' + d; try { await im.decode(); } catch (e) { return { lleno: 0, col: 0 }; } const c = document.createElement('canvas'), W = c.width = 400, H = c.height = Math.round(400 * im.height / im.width), x = c.getContext('2d'); x.drawImage(im, 0, 0, W, H); const D = x.getImageData(0, 0, W, H).data, S = new Map(); let n = 0; for (let i = 0; i < D.length; i += 4) { if (D[i] < 225 || D[i + 1] < 225 || D[i + 2] < 200) n++; const k = (D[i] >> 5) + ',' + (D[i + 1] >> 5) + ',' + (D[i + 2] >> 5); S.set(k, (S.get(k) || 0) + 1); } return { lleno: n / (W * H), col: [...S.values()].filter(v => v > W * H * .01).length }; }, png.toString('base64'));
  const huecos = Z => Object.keys(Z).filter(k => k.endsWith('.svg')).reduce((t, k) => t + (Z[k].toString('utf8').match(/Z/g) || []).length - 5, 0);
  const trazos = pdf => (pdf.toString('latin1').match(/ l\b/g) || []).length;
  for (const [u, plan] of [['alicatados.html#e/damas36', 'pieza'], ['rosetas.html#e/lisboa-rabat', 'pieza'], ['rosetas.html#e/lisboa-rabat', 'obra'], ['estrellas.html#e/shah-jahan', 'pieza'], ['estrellas.html#e/fez', 'pieza']]) {
    const R = {};
    for (const ac of ['alicatado', 'lazo']) {
      await ir(u + '/proyecto'); await pulsa(`#plan [data-v="${plan}"]`); await pulsa(`#acabado-ops [data-acabado="${ac}"]`);
      const vista = await p.evaluate(() => { const s = document.querySelector('.lazo-papel'); return s ? 1 : 0; });
      await ir(u + '/colorear'); const g = await mira(await baja('#bajar'));
      ok(g.lleno > .05 && g.col >= 3, `${u} · ${plan}, ${ac}: «Guardar imagen» no sale en blanco (${Math.round(g.lleno * 100)} % pintado, ${g.col} colores)`);
      await ir(u + '/obra'); const Z = leerZip(await baja('#etsy-zip')), cert = await baja('#cert-pdf'), fin = await baja('#ob-fin'), est = await p.isDisabled('#est-zip') ? null : leerZip(await baja('#est-zip'));
      const an = Z['anuncio-entera.png'] ? await mira(Z['anuncio-entera.png']) : { lleno: 0, col: 0 };
      R[ac] = { g, Z, cert, fin, est, an, vista };
      ok(Z['LEEME-README.txt'] && Object.keys(Z).filter(k => /^(lamina|numerada).*\.pdf$/.test(k)).every(k => trazos(Z[k]) > 20) && an.lleno > .05 && an.col >= 3, `${u} · ${plan}, ${ac}: el paquete de Etsy sale completo (${Object.keys(Z).length} archivos)`);
    }
    if (plan === 'obra') ok(R.lazo.g.col !== R.alicatado.g.col || Math.abs(R.lazo.g.lleno - R.alicatado.g.lleno) > .02, `${u} · obra: Pintar enseña el lazo`);
    const A = R.alicatado, L = R.lazo, lam = Object.keys(L.Z).find(k => /^lamina/.test(k)), num = Object.keys(L.Z).find(k => /^numerada/.test(k));
    const dif = (x, y) => x && y && trazos(x) > 20 && trazos(x) !== trazos(y);
    ok(dif(L.Z[lam], A.Z[lam]), `${u} · ${plan}: la lámina de Etsy lleva el lazo (${trazos(L.Z[lam] || Buffer.alloc(0))} rectas; alicatado, ${trazos(A.Z[lam] || Buffer.alloc(0))})`);
    ok(dif(L.Z[num], A.Z[num]), `${u} · ${plan}: la numerada de Etsy lleva el lazo`);
    ok(dif(L.cert, A.cert), `${u} · ${plan}: el certificado lleva el lazo`);
    ok(/damas36/.test(u) ? trazos(L.fin) > 20 : dif(L.fin, A.fin), `${u} · ${plan}: la obra terminada lleva el lazo`);
    ok(!L.Z['anuncio-entera.png'] || !A.Z['anuncio-entera.png'].equals(L.Z['anuncio-entera.png']), `${u} · ${plan}: la imagen del anuncio es la del lazo`);
    ok(L.est && huecos(L.est) > 3 && /LA CINTA:/.test(L.est['LEEME-README.txt'].toString('utf8')) && !/LA CINTA:/.test(A.est['LEEME-README.txt'].toString('utf8')), `${u} · ${plan}: el estarcido deja libre la cinta y el LEEME lo dice (${L.est ? huecos(L.est) : 0} huecos)`);
  }
  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(mal ? `\n${mal} fallo(s)` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
