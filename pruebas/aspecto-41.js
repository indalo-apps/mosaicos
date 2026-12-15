// 4.1 · Mejoras de aspecto: lo elegido se marca igual en toda la app, el título pesa más que el encabezado del paso,
// lo de este paso va más grueso, «Mis dibujos» enseña las etapas, la pantalla vacía lleva su dibujo, «Verla» tiene el cuadro de cerca
// y en oscuro el papel del Alcázar no va en blanco puro.
// Uso: node pruebas/con-servidor.js pruebas/aspecto-41.js
const { chromium } = require('playwright');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const abrir = async esq => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', hasTouch: true, isMobile: true, colorScheme: esq, serviceWorkers: 'block' }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); return p; };
  const p = await abrir('light'), ir = async (u, ms = 900) => { await p.goto(U + u); await p.waitForTimeout(ms); };
  const fondo = s => p.evaluate(s => { const e = document.querySelector(s); return e ? getComputedStyle(e).backgroundColor : ''; }, s);
  const px = s => p.evaluate(s => parseFloat(getComputedStyle(document.querySelector(s)).fontSize), s);

  // 1 · Mis dibujos vacío: su dibujo y el enlace al recorrido
  await ir('index.html#mis');
  ok(await p.isVisible('#lista-mis .vacio svg.vacio-dib') && await p.isVisible('#lista-mis .vacio a[href="#recorrido"]'), 'Mis dibujos vacío: dibujo de la estrella y enlace al recorrido');

  // 2 · Lo elegido, del color de la app en las cuatro páginas
  await ir('index.html#a/toledanos/trazado');
  const etapa = await fondo('#t-trazado');
  ok(await fondo('.dots button.on') === etapa && await fondo('#tab-trazado button.on') === etapa, `Mosaicos: el paso y la vista elegidos, como la etapa elegida (${etapa})`);
  ok(await px('#steph') < await px('h1'), `Mosaicos · Trazar: el título (${await px('h1')} px) pesa más que el encabezado del paso (${await px('#steph')} px)`);
  ok(!/^(Objetivo|Goal)$/.test((await p.textContent('#stepn')).trim()), 'Mosaicos · Trazar: «Objetivo» no sale dos veces');
  await ir('estrellas.html');
  ok(await fondo('button.on') === etapa, 'Estrellas: «Lista» elegida, del color de la app');
  await ir('estrellas.html#e/fez/trazar');
  ok(await fondo('.etapas button[aria-selected="true"]') === etapa && await px('#paso-t') < await px('h1'), 'Estrellas · Trazar: etapa del mismo color y título por encima del paso');
  for (let i = 0; i < 4; i++) { await p.click('#sig'); await p.waitForTimeout(150); }
  const g = await p.evaluate(() => { const w = s => { const e = document.querySelector('#dib ' + s); return e ? parseFloat(getComputedStyle(e).strokeWidth) : 0; }; return { c0: w('.c0'), t0: w('.t0'), c1: w('.c1'), t1: w('.t1') }; });
  ok((g.c1 || g.t1) > Math.max(g.c0, g.t0), `Estrellas · Trazar: lo de este paso, más grueso que lo ya trazado (${JSON.stringify(g)})`);

  // 3 · Mis dibujos con un dibujo pintado: las tres etapas, con ✓ en la hecha
  await ir('estrellas.html#e/bagdad/colorear');
  await p.evaluate(() => { const B = [...document.querySelectorAll('#pp-paletas button')].filter(x => x.offsetParent); (B[1] || B[0]).click(); }); await p.waitForTimeout(400);
  await ir('index.html#mis');
  const E = await p.evaluate(() => [...document.querySelectorAll('#lista-mis .mis-et')].map(s => [...s.children].map(x => x.textContent.trim().replace(/\s+/g, ' ') + (x.classList.contains('h') ? ' [h]' : ''))));
  ok(E.length >= 1 && E[0].length >= 3 && E[0].some(t => /^✓ Pintar \(hecho\) \[h\]$/.test(t)) && E[0].some(t => /^○ En papel \(pendiente\)$/.test(t)), `Mis dibujos: cada tarjeta enseña sus etapas (${JSON.stringify(E[0])})`);

  // 4 · Verla: el cuadro de cerca, tomado del de la pared
  await ir('alicatados.html#e/zaguan/obra');
  await p.click('[role=tab]:has-text("Verla")'); await p.waitForTimeout(700);
  ok(await p.evaluate(() => { const u = document.querySelector('#pa-vista .ob-cerca use'); return !!u && !!document.querySelector('#pa-vista .ob-pared ' + u.getAttribute('href')) && document.querySelector('#pa-vista .ob-cerca svg').getBoundingClientRect().height > 200; }), 'Verla: «De cerca» enseña el cuadro de la pared, ampliado');
  await p.context().close();

  // 5 · En oscuro, el papel del Alcázar va apagado (y en claro, no)
  const q = await abrir('dark');
  await q.goto(U + 'index.html#a/toledanos/trazado'); await q.waitForTimeout(900);
  ok(/brightness/.test(await q.evaluate(() => getComputedStyle(document.getElementById('tzsvg')).filter)), 'Oscuro: el papel de Trazar no va en blanco puro');
  await q.evaluate(() => { document.documentElement.dataset.tema = 'claro'; });
  ok(await q.evaluate(() => getComputedStyle(document.getElementById('tzsvg')).filter) === 'none', 'Con el tema claro elegido, el papel va sin apagar');

  ok(!errs.length, 'Sin errores en la consola' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
