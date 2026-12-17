// 5.6.2 · Portada: del dibujo a lápiz al alicatado de verdad (portada-azulejo.webp, de herramientas/portada-azulejo.py).
// Comprueba: la foto del azulejo carga y va en la caché de sin conexión; sin animación (o con «reducir movimiento») se ve solo
// el azulejo y no las líneas; con animación, primero el dibujo y al final el azulejo, sin líneas encima; y las líneas del
// dibujo caen sobre la cinta del alicatado (sobre píxeles claros de la foto), para que el paso de uno a otro case.
// Uso: node pruebas/con-servidor.js pruebas/portada-562.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const U = process.env.BASE || 'http://127.0.0.1:8765/', RAIZ = path.join(__dirname, '..');
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const sw = fs.readFileSync(path.join(RAIZ, 'sw.js'), 'utf8');
  ok(/FIJOS = \["portada-azulejo\.webp"/.test(sw), 'sw.js: el azulejo de la portada va en FIJOS (sin conexión)');
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
  // Sin movimiento: solo el azulejo
  let p = await b.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', locale: 'es-ES' });
  await p.goto(U + 'index.html#inicio'); await p.waitForTimeout(1500);
  let r = await p.evaluate(async () => {
    const P = document.getElementById('portada'), im = P.querySelector('.esmalte image'), c = P.querySelector('.compas');
    const f = await fetch(im.getAttribute('href')); const bl = await f.blob(); const bm = await createImageBitmap(bl);
    return { tipo: bl.type, w: bm.width, h: bm.height, lineas: getComputedStyle(c).opacity, esm: getComputedStyle(P.querySelector('.esmalte')).opacity };
  });
  ok(r.tipo === 'image/webp' && r.w === 1600 && r.h === 832, `El azulejo carga (${r.tipo}, ${r.w} × ${r.h})`);
  ok(r.lineas === '0' && r.esm === '1', `Sin animación se ve el azulejo y no el dibujo (líneas ${r.lineas}, azulejo ${r.esm})`);
  // Las líneas del dibujo, sobre la cinta clara de la foto
  r = await p.evaluate(async () => {
    const P = document.getElementById('portada'), lz = P.querySelector('.compas .lazo'), im = P.querySelector('.esmalte image');
    const bm = await createImageBitmap(await (await fetch(im.getAttribute('href'))).blob());
    const cv = new OffscreenCanvas(bm.width, bm.height), cx = cv.getContext('2d'); cx.drawImage(bm, 0, 0);
    const d = cx.getImageData(0, 0, bm.width, bm.height).data, L = lz.getTotalLength(); let claros = 0, n = 0;
    for (let s = 0; s < L; s += L / 400) { const q = lz.getPointAtLength(s), x = Math.round((q.x + 200) * 4), y = Math.round((q.y + 104) * 4);
      if (x < 2 || y < 2 || x >= bm.width - 2 || y >= bm.height - 2) continue; n++;
      // junto a la línea (±3 px) hay cinta clara o junta de cal
      let m = 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const k = ((y + j) * bm.width + x + i) * 4; m = Math.max(m, d[k] + d[k + 1] + d[k + 2]); }
      if (m > 420) claros++; }
    return { claros, n };
  });
  ok(r.n > 100 && r.claros / r.n > 0.95, `Las líneas del dibujo caen sobre la cinta del alicatado (${r.claros} de ${r.n} puntos)`);
  await p.close();
  // Con animación: primero el dibujo, al final el azulejo
  p = await b.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference', locale: 'es-ES' });
  await p.goto(U + 'index.html#inicio'); await p.waitForTimeout(1600);
  const op = () => p.evaluate(() => { const P = document.getElementById('portada'); return { anim: P.classList.contains('anim'), l: +getComputedStyle(P.querySelector('.compas')).opacity, e: +getComputedStyle(P.querySelector('.esmalte')).opacity }; });
  const a = await op(); await p.waitForTimeout(4200); const z = await op();
  ok(a.anim && a.l > 0.9, `Al empezar se ve el dibujo a lápiz (líneas ${a.l.toFixed(2)})`);
  ok(z.l === 0 && z.e === 1, `Al terminar queda el azulejo sin líneas (líneas ${z.l}, azulejo ${z.e})`);
  await b.close();
  console.log(mal ? `\n${mal} fallos` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})();
