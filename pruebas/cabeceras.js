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
    const h1 = [...document.querySelectorAll('h1')].find(vis), sub = h1 && (h1.querySelector('.sub') || document.querySelector('.ficha a.mapa'))  /* 5.4: la ficha común (lugar con icono) */, et = document.querySelector('.etapas');
    return { B, alto: Math.round(c.getBoundingClientRect().height), h1: h1 && getComputedStyle(h1).fontSize, sub: sub && sub.textContent, subFs: sub && getComputedStyle(sub).fontSize, mapa: !!(sub && (sub.matches('a.mapa') || sub.querySelector('a.mapa-l'))), etY: et && Math.round(et.getBoundingClientRect().top) };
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
    const gA = A.B.find(x => x.t === 'Glosario'); // 3.51: con «‹ volver», el libro (con su nombre para el lector de pantalla), igual en todas
    ok(g && gA && g.h >= 44 && Math.abs(g.w - gA.w) <= 1, `${pg.split('.')[0]}: «Glosario» se llama así y tiene el mismo aspecto que en los alicatados (${g && g.w} y ${gA && gA.w} px)`);
    ok(E.h1 === A.h1, `${pg.split('.')[0]}: el título del dibujo del mismo tamaño en el móvil (${E.h1})`);
  }

  // 3.44 · Ninguna pestaña cortada ni pisada (barra de etapas y pestañas de cada etapa), a 320 y 390 px, en castellano e inglés.
  // Y el subtítulo del lugar, igual en Trazar y en las demás etapas también en inglés, sin «(ver en Google Maps)» a la vista.
  for (const [loc, w] of [['es-ES', 320], ['es-ES', 390], ['en-GB', 320], ['en-GB', 390]]) {
    const c2 = await b.newContext({ viewport: { width: w, height: 844 }, locale: loc }), q = await c2.newPage();
    const malas = [];
    for (const u of ['index.html#a/zaguan/trazar', 'alicatados.html#e/zaguan/colorear', 'alicatados.html#e/zaguan/papel', 'estrellas.html#e/fez/obra', 'estrellas.html#e/fez/colorear', 'rosetas.html#e/malaga/obra']) {
      await q.goto(U + u); await q.waitForTimeout(1200);
      malas.push(...await q.evaluate(u => [...document.querySelectorAll('.etapas button, .pp-pest button, [role=tablist] button')].filter(x => x.offsetParent)
        .filter(x => x.scrollWidth > x.clientWidth + 1 || [...x.parentNode.children].some(y => y !== x && y.offsetParent && (() => { const A = x.getBoundingClientRect(), B = y.getBoundingClientRect(); return A.left < B.right - 1 && B.left < A.right - 1 && A.top < B.bottom - 1 && B.top < A.bottom - 1; })()))
        .map(x => u.split('#')[1] + ': ' + x.textContent.trim()), u));
    }
    ok(!malas.length, `${loc} a ${w} px: ninguna pestaña cortada ni pisada${malas.length ? ' (' + malas.slice(0, 4).join(' · ') + ')' : ''}`);
    if (w === 390) {
      const sub = async u => { await q.goto(U + u); await q.waitForTimeout(1200); return q.evaluate(() => { const s = [...document.querySelectorAll('h1 .sub')].find(x => x.offsetParent); if (!s) return ''; const c = s.cloneNode(true), o = s.querySelector('.sr-only'); c.querySelectorAll('.sr-only').forEach(x => x.remove()); return (o && getComputedStyle(o).position !== 'absolute' ? 'VISIBLE ' : '') + c.textContent.replace(/\s+/g, ' ').trim(); }); };
      const s1 = await sub('index.html#a/zaguan/trazar'), s2 = await sub('alicatados.html#e/zaguan/colorear');
      ok(s1 === s2 && !/VISIBLE/.test(s1 + s2), `${loc}: el lugar igual en Trazar y en Pintar («${s1}» · «${s2}»)`);
    }
    await c2.close();
  }

  // El código común va aparte: las páginas lo piden con ?r=versión, y cabe sin conexión
  const v = (fs.readFileSync(path.join(__dirname, '..', 'src/plantilla.html'), 'utf8').match(/app-version" content="([^"]+)"/) || [])[1];
  { const h = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');   // 5.2: index.html usa comun/libro.js en vez de una copia
    ok(h.includes(`comun/libro.js?r=${v}`) && !h.includes('const PATRONES') && h.length < 800 * 1024, `index.html: con comun/libro.js?r=${v} y sin copia de los patrones (pesa ${Math.round(h.length / 1024)} KB; antes, 1.000)`); }
  for (const f of ['estrellas.html', 'rosetas.html', 'alicatados.html']) {
    const h = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    ok((h.match(/(?:src|href)="comun\/[\w.]+\?r=([\d.]+)"/g) || []).length === (f === 'alicatados.html' ? 7 : 6) && !h.includes('?r=@V') && h.includes(`comun/motor.js?r=${v}`), `${f}: los archivos comunes (seis; siete en alicatados.html, con libro.js), con ?r=${v}`);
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
