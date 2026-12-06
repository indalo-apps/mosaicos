// 3.42 · Las cuatro páginas iguales arriba (Trazar y las demás etapas) y el código común aparte (comun/), también sin conexión.
// Uso: node pruebas/con-servidor.js pruebas/cabeceras.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const U = process.env.BASE || 'http://127.0.0.1:8765/', UL = process.env.BASE_L || U;
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(p.url() + ': ' + e.message));
  const ir = async (u, ms = 1400) => { await p.goto(U + u); await p.waitForTimeout(ms); };
  const cab = () => p.evaluate(() => {
    const c = document.getElementById('cab'), vis = x => x.offsetParent !== null;
    const B = [...c.querySelectorAll('a,button')].filter(vis).map(x => ({ t: (x.textContent.trim() || x.getAttribute('aria-label') || '').replace(/^‹\s*/, ''), w: Math.round(x.getBoundingClientRect().width), h: Math.round(x.getBoundingClientRect().height) }));
    const h1 = [...document.querySelectorAll('h1')].find(vis), sub = h1 && h1.querySelector('.sub'), et = document.querySelector('.etapas');
    return { B, alto: Math.round(c.getBoundingClientRect().height), h1: h1 && getComputedStyle(h1).fontSize, sub: sub && sub.textContent, subFs: sub && getComputedStyle(sub).fontSize, mapa: !!(sub && sub.querySelector('a.mapa-l')), etY: et && Math.round(et.getBoundingClientRect().top) };
  });
  await ir('index.html#a/zaguan/trazar'); const T = await cab();
  await ir('alicatados.html#e/zaguan/colorear'); const A = await cab();
  ok(T.alto === A.alto, `Trazar y Pintar: la cabecera mide lo mismo (${T.alto} y ${A.alto} px)`);
  ok(T.B.map(x => x.t).join('|') === A.B.map(x => x.t).join('|'), `Trazar y Pintar: los mismos botones (${T.B.map(x => x.t).join(', ')})`);
  ok(T.B.every(x => x.h >= 44) && A.B.every(x => x.h >= 44), 'Botones de la cabecera de 44 px de alto o más');
  ok(T.sub === A.sub && T.mapa && A.mapa, `El mismo subtítulo, con el enlace al mapa («${(T.sub || '').slice(0, 50)}»)`);
  ok(T.h1 === A.h1 && T.subFs === A.subFs, `Mismo tamaño de título y subtítulo (${T.h1}/${T.subFs} y ${A.h1}/${A.subFs})`);
  ok(Math.abs(T.etY - A.etY) <= 8, `La barra de etapas casi a la misma altura (${T.etY} y ${A.etY} px)`);
  for (const pg of ['estrellas.html#e/fez/colorear', 'rosetas.html#e/malaga/colorear']) {
    await ir(pg); const E = await cab(), g = E.B.find(x => x.t === 'Glosario');
    ok(g && g.w > 60 && g.h >= 44, `${pg.split('.')[0]}: «Glosario» con su nombre escrito, como en las demás`);
    ok(E.h1 === A.h1, `${pg.split('.')[0]}: el título del dibujo del mismo tamaño en el móvil (${E.h1})`);
  }

  // El código común va aparte: las páginas lo piden con ?r=versión, y cabe sin conexión
  const v = (fs.readFileSync(path.join(__dirname, '..', 'src/plantilla.html'), 'utf8').match(/app-version" content="([^"]+)"/) || [])[1];
  for (const f of ['estrellas.html', 'rosetas.html', 'alicatados.html']) {
    const h = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    ok((h.match(/(?:src|href)="comun\/[\w.]+\?r=([\d.]+)"/g) || []).length === 6 && !h.includes('?r=@V') && h.includes(`comun/motor.js?r=${v}`), `${f}: los seis archivos comunes, con ?r=${v}`);
    ok(h.length < 600 * 1024, `${f}: pesa ${Math.round(h.length / 1024)} KB (antes, de 800 a 1.200)`);
  }
  const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
  ok(sw.includes('comun/motor.js') && sw.includes('"?r=" + CACHE.replace("mosaicos-", "")') && (sw.match(/const CACHE = "mosaicos-([\d.]+)"/) || [])[1] === v, 'sw.js guarda el código común con la versión de la app');
  // Sin conexión (con el service worker, en localhost)
  const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES' }), q = await c2.newPage(); const e2 = []; q.on('pageerror', e => e2.push(e.message));
  await q.goto(UL + 'index.html'); await q.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(() => {});
  await q.waitForTimeout(2500);
  await c2.setOffline(true);
  for (const f of ['estrellas.html#e/fez/obra', 'alicatados.html#e/zaguan/papel']) {
    await q.goto(UL + f).catch(() => {}); await q.waitForTimeout(1500);
    ok(await q.evaluate(() => typeof TERMINAR !== 'undefined' && typeof DIBUJO !== 'undefined' && !!document.querySelector('.etapas')), `Sin conexión: ${f.split('#')[0]} abre con su código común`);
  }
  ok(!e2.length, 'Sin errores sin conexión' + (e2.length ? ': ' + e2.slice(0, 2).join(' | ') : ''));
  await c2.close();

  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
