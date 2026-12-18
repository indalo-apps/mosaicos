// 3.27 · Lo que encontró la auditoría visual de la 3.26 (no debe volver a pasar).
// Uso: node pruebas/con-servidor.js pruebas/auditoria-visual.js
const { chromium } = require('playwright'); require('./abrir-plegables')(chromium);
const URL0 = (process.env.BASE_L || 'http://localhost:8765/');
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, locale: 'es-ES' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 1500) => { await p.goto(URL0 + u); await p.waitForTimeout(ms); };

  // 1 · Una dirección de etapa que no existe (o la página sola) no abre la lista antigua de «Alicatados»
  await ir('alicatados.html#e/zaguan/calcar'); ok(/#e\/zaguan\/papel$/.test(p.url()), '«calcar» lleva a la etapa Calcar');
  await ir('alicatados.html#e/zaguan/pintar'); ok(/#e\/zaguan\/colorear$/.test(p.url()), '«pintar» lleva a la etapa Pintar');
  await ir('alicatados.html'); ok(await p.evaluate(() => !/\d+ pasos|En papel de Estrellas/.test(document.body.innerText)), 'la lista de alicatados.html no da pasos que no son los del libro (6.3: la dificultad sí, calculada con los pasos del libro)');
  await ir('alicatados.html#e/no-existe/teselar'); await p.waitForURL(/index\.html#inicio$/, { timeout: 6000 }).catch(() => {}); ok(/index\.html#inicio$/.test(p.url()), 'un dibujo que no existe lleva a la portada');
  ok(await p.evaluate(() => !document.body.innerText.includes('1 pasos')), 'nunca «1 pasos»');

  // 4 · Calcar: la medida de una pieza rectangular, con sus dos lados
  await ir('alicatados.html#e/zaguan/papel'); ok(/pieza de 6,0 × 12,0 cm/.test(await p.textContent('#cc-res')), 'Calcar dice «pieza de 6,0 × 12,0 cm»');
  // y la vista del papel no se queda en un sello
  ok(await p.evaluate(() => document.querySelector('#vista svg').getBoundingClientRect().height > 450), 'la vista del papel ocupa su columna');
  // 7 · Marcas para calcar: en los alicatados, «pieza mayor», no «roseta»
  ok(await p.evaluate(() => /centro de cada pieza mayor/.test(document.getElementById('etapa').innerText)), 'Calcar habla de piezas mayores, no de rosetas');

  // 5 y 6 · Teselar: «¿Por qué así?» sin cuartos de vuelta si el dibujo solo gira media; la pieza resaltada, la del centro
  await ir('alicatados.html#e/zaguan/teselar');
  const ts = await p.evaluate(() => { const t = [...document.querySelectorAll('section,details')].map(e => e.innerText).find(x => /Por qué así/.test(x)) || '';
    const s = document.getElementById('dib'), r = s.querySelector('.ts-pieza').getBBox(), todas = [...s.querySelectorAll('.borde,.ts-pieza')].map(e => e.getBBox());
    const cx = todas.reduce((a, q) => a + q.x + q.width / 2, 0) / todas.length, cy = todas.reduce((a, q) => a + q.y + q.height / 2, 0) / todas.length;
    return { t, d: Math.hypot(r.x + r.width / 2 - cx, r.y + r.height / 2 - cy), w: r.width, h: r.height }; });
  ok(!/centros de giro de cuarto de vuelta/.test(ts.t) && /solo vuelve a coincidir con media vuelta/.test(ts.t), '«¿Por qué así?» no se contradice (Zaguán: media vuelta)');
  ok(ts.d < Math.max(ts.w, ts.h), 'la pieza resaltada en Teselar es la del centro');

  // 8 y 9 · Pintar con los colores de origen: sin aviso de juntas; la tanda de la cinta dice «la cinta»
  await ir('alicatados.html#e/zaguan/colorear');
  ok(await p.evaluate(() => !(document.getElementById('cc-aviso') || {}).textContent), 'sin aviso de cinta con los colores del Alcázar');
  ok(await p.evaluate(() => /Tanda 1 · 1\. [^|]*· la cinta/.test([...document.querySelectorAll('#tandas li')].map(l => l.textContent).join('|'))), 'la tanda de la cinta dice «la cinta»');

  // 3 · Mapa: los marcadores (individuales o agrupados) respetan la posición y los rótulos quedan dentro
  await ir('index.html#lugares'); await p.click('[data-z="oeste"]'); await p.waitForTimeout(400);
  const mp = await p.evaluate(() => { const s = document.querySelector('#lug-mapa'), R = s.getBoundingClientRect(), T = [...s.querySelectorAll('.lug-rotulo:not([hidden])')].map(t => ({ n: t.textContent, r: t.getBoundingClientRect() }));
    const pis = []; T.forEach((a, i) => T.slice(i + 1).forEach(c => { const x = a.r, y = c.r; if (x.left < y.right - 1 && x.right > y.left + 1 && x.top < y.bottom - 1 && x.bottom > y.top + 1) pis.push(a.n + '/' + c.n); }));
    const fuera = T.filter(t => t.r.left < R.left - 1 || t.r.right > R.right + 1 || t.r.top < R.top - 1 || t.r.bottom > R.bottom + 1).map(t => t.n);
    const marcador = ciudad => [...s.querySelectorAll('button.lug-p')].find(t => t.getAttribute('aria-label').includes(ciudad));
    const L = marcador('Lisboa'), Rb = marcador('Rabat');
    return { pis, fuera, rotulos: T.length, sep: L && Rb ? Rb.getBoundingClientRect().top - L.getBoundingClientRect().top : 0 }; });
  ok(mp.sep > 20, 'Lisboa se sitúa al norte de Rabat en marcadores distintos');
  ok(mp.rotulos >= 3, 'la vista regional identifica varias ciudades');
  ok(!mp.pis.length, 'los nombres no se pisan' + (mp.pis.length ? ': ' + mp.pis.join(', ') : ''));
  ok(!mp.fuera.length, 'ningún nombre se sale del mapa' + (mp.fuera.length ? ': ' + mp.fuera.join(', ') : ''));
  await ctx.close();

  // 2 · Las etapas caben en el móvil (también en Trazar, que es otra página)
  for (const w of [360, 375]) {
    const c = await b.newContext({ viewport: { width: w, height: 760 }, locale: 'es-ES', hasTouch: true, isMobile: true });
    const q = await c.newPage(); q.on('pageerror', e => errs.push(e.message));
    for (const u of ['index.html#c/tri-lado', 'alicatados.html#e/zaguan/obra']) {
      await q.goto(URL0 + u); await q.waitForTimeout(1500);
      const cort = await q.evaluate(() => [...document.querySelectorAll('.etapas button')].filter(x => x.offsetParent && x.scrollWidth > x.clientWidth + 1).map(x => x.textContent));
      ok(!cort.length, `a ${w} px, las etapas de ${u.split('#')[0]} caben` + (cort.length ? ': ' + cort.join(', ') : ''));
    }
    await c.close();
  }
  ok(!errs.length, 'sin errores en la página' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
