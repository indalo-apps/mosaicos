// 4.2 · Una sola forma de «elegido» y un solo botón principal en Trazar:
// las vistas (etapas, pestañas, pasos, Mosaico/Módulo) van rellenas del color de la app; los objetos (paleta, colección), con borde grueso y ✓;
// y en Trazar «Mosaico/Módulo» es un selector pequeño al pie del dibujo, de modo que el único bloque grande relleno es «Empezar».
// Uso: node pruebas/con-servidor.js pruebas/aspecto-42.js
const { chromium } = require('playwright');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  for (const [ancho, loc, esq] of [[390, 'es-ES', 'light'], [320, 'en-US', 'dark']]) {
    const ctx = await b.newContext({ viewport: { width: ancho, height: 844 }, locale: loc, hasTouch: true, isMobile: true, colorScheme: esq, serviceWorkers: 'block' });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    const ir = async (u, ms = 900) => { await p.goto(U + u); await p.waitForTimeout(ms); }, et = `${ancho} ${loc} ${esq}`;
    const est = s => p.evaluate(s => { const e = [...document.querySelectorAll(s)].find(x => x.offsetParent); if (!e) return null; const c = getComputedStyle(e), r = e.getBoundingClientRect(); return { f: c.backgroundColor, t: c.color, b: c.borderTopColor, s: c.boxShadow, p: +c.fontWeight, an: r.width, al: r.height }; }, s);

    // 1 · Pestañas de dentro de la etapa: rellenas como la etapa elegida
    for (const u of ['alicatados.html#e/toledanos/colorear', 'alicatados.html#e/toledanos/obra', 'estrellas.html#e/bagdad/colorear', 'rosetas.html#e/malaga/colorear']) {
      await ir(u);
      const e = await est('.etapas button[aria-selected="true"]'), t = await est('.pp-pest button[aria-selected="true"]'), o = await est('.pp-pest button[aria-selected="false"]');
      ok(e && t && o && t.f === e.f && t.t === e.t && t.f !== o.f && t.p >= 700 && o.p < 700, `${et} ${u}: la pestaña elegida, rellena y en negrita como la etapa`);
      ok(await p.evaluate(() => [...document.querySelectorAll('.pp-pest button')].every(x => x.scrollWidth <= x.clientWidth + 1)), `${et} ${u}: ninguna pestaña cortada`);
    }
    // 2 · Paleta elegida: fondo de tarjeta (no rellena), borde del color de la app y más grueso, con ✓
    await ir('alicatados.html#e/toledanos/colorear');
    const e = await est('.etapas button[aria-selected="true"]'), pa = await est('.paletas button[aria-pressed="true"]');
    ok(pa && pa.f !== e.f && pa.b === e.f && /inset/.test(pa.s), `${et} Pintar: la paleta elegida lleva borde grueso, no relleno`);
    // 3 · Estrellas: la colección elegida, como la paleta (borde grueso y ✓), y Lista/Cuadrícula, rellena
    await ir('estrellas.html');
    const lb = await est('.libros-sel button[aria-pressed="true"]'), li = await est('.vista-lista button[aria-pressed="true"]');
    ok(lb && lb.f !== e.f && lb.b === e.f && /0px 0px 0px 1\.5px inset/.test(lb.s), `${et} Estrellas: la colección elegida lleva borde grueso todo alrededor (no raya debajo)`);
    ok(await p.evaluate(() => /✓/.test(getComputedStyle(document.querySelector('.libros-sel button[aria-pressed="true"] .lb-n'), '::after').content)), `${et} Estrellas: la colección elegida lleva ✓`);
    ok(li && li.f === e.f, `${et} Estrellas: «Lista» elegida, rellena`);
    // 4 · Trazar: Mosaico/Módulo pequeño, dentro del marco del dibujo y sin taparlo; «Empezar» es el único bloque grande relleno
    await ir('alicatados.html#e/toledanos/trazar');   // 5.0: el Trazar de los alicatados, en el motor común
    const g = await p.evaluate(() => { const v = document.getElementById('vista-obj'), r = v.getBoundingClientRect(), s = document.querySelector('#tzsvg svg').getBoundingClientRect(), n = document.getElementById('sig').getBoundingClientRect(), bs = [...v.querySelectorAll('button')];
      return { dentro: !!v.closest('#lz'), bajo: r.top >= s.bottom - 1, an: r.width, al: r.height, nan: n.width, nal: n.height, toque: bs.every(x => { const a = getComputedStyle(x, '::after'), h = x.getBoundingClientRect().height - parseFloat(a.top) - parseFloat(a.bottom); return h >= 44; }), on: getComputedStyle(v.querySelector('.on')).backgroundColor, off: getComputedStyle(v.querySelector('button:not(.on)')).backgroundColor }; });
    ok(g.dentro && g.bajo, `${et} Trazar: Mosaico/Módulo va dentro del marco, al pie del dibujo y sin taparlo`);
    ok(g.al < g.nal && g.an < g.nan, `${et} Trazar: Mosaico/Módulo (${Math.round(g.an)} × ${Math.round(g.al)}) es más pequeño que «Empezar» (${Math.round(g.nan)} × ${Math.round(g.nal)})`);
    ok(g.toque, `${et} Trazar: cada parte del selector responde al toque en 44 px de alto`);
    ok(g.on === (await est('#et-trazar')).f && g.on !== g.off, `${et} Trazar: la vista elegida, rellena como la etapa`);
    const grandes = await p.evaluate(() => { const ac = getComputedStyle(document.getElementById('et-trazar')).backgroundColor; return [...document.querySelectorAll('#etapa button')].filter(x => x.offsetParent && getComputedStyle(x).backgroundColor === ac && x.getBoundingClientRect().width > 150 && x.getBoundingClientRect().height >= 44).map(x => x.id); });
    ok(grandes.length === 1 && grandes[0] === 'sig', `${et} Trazar: un solo bloque grande relleno (${grandes.join(', ')})`);
    await p.click('[data-vo=modulo]'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => document.querySelector('[data-vo=modulo]').getAttribute('aria-pressed') === 'true' && document.querySelector('[data-vo=modulo]').classList.contains('on')), `${et} Trazar: «Módulo» se elige al tocarlo`);
    await p.click('#sig'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => document.getElementById('vista-obj').hidden && !document.getElementById('vista-obj').offsetParent), `${et} Trazar: fuera del objetivo el selector se esconde`);
    await ctx.close();
  }
  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
