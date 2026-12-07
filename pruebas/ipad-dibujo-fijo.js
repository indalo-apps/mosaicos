// 3.47 · En el iPad (dos columnas) el dibujo se queda fijo al bajar por los controles (antes «.lienzo{position:relative}» anulaba el sticky).
// Uso: node pruebas/con-servidor.js pruebas/ipad-dibujo-fijo.js
const { chromium } = require('playwright');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  for (const [nom, vp] of [['iPad vertical', { width: 820, height: 1180 }], ['iPad horizontal', { width: 1180, height: 820 }]]) {
    const p = await (await b.newContext({ viewport: vp, hasTouch: true, isMobile: true, locale: 'es-ES' })).newPage();
    for (const u of ['estrellas.html#e/fez/colorear', 'estrellas.html#e/fez/obra', 'alicatados.html#e/damas36/teselar', 'rosetas.html#e/malaga/colorear']) {
      await p.goto(U + u); await p.waitForTimeout(1200);
      const r = await p.evaluate(async () => {
        const lz = document.querySelector('.cz>.lienzo'); if (!lz) return null;
        const pos = getComputedStyle(lz).position, alto = document.documentElement.scrollHeight;
        const col = [...lz.parentElement.children].find(k => k !== lz).getBoundingClientRect(); scrollTo(0, Math.max(0, scrollY + col.bottom - innerHeight - 20)); /* bajar hasta el final de los controles, no hasta el pie */ await new Promise(r => setTimeout(r, 250));
        const q = lz.getBoundingClientRect();
        return { pos, top: Math.round(q.top), bajo: Math.round(q.bottom), vh: innerHeight, scroll: Math.round(scrollY) };
      });
      ok(r && r.pos === 'sticky' && (r.scroll < 50 || (r.top >= 0 && r.bajo <= r.vh + 2)), `${nom} · ${u}: dibujo fijo y entero a la vista al bajar (${JSON.stringify(r)})`);
    }
  }
  await b.close(); process.exit(mal ? 1 : 0);
})();
