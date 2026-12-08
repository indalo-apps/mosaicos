// 3.40 · Pintar en pestañas (Paletas · Mis acuarelas · Pincel · Plan; desde la 3.72, Mis acuarelas antes que Pincel), debajo del dibujo fijo (no debe volver atrás).
// Uso: node pruebas/con-servidor.js pruebas/pintar-pestanas.js     (sin «abrir-plegables»: aquí se prueban las pestañas de verdad)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 900) => { await p.goto(U + u); await p.waitForTimeout(ms); };
  const estado = () => p.evaluate(() => ({
    tabs: [...document.querySelectorAll('.pp-pest [role=tab]')].map(x => ({ t: x.textContent, s: x.getAttribute('aria-selected'), ti: x.tabIndex, c: x.getAttribute('aria-controls') })),
    vis: [...document.querySelectorAll('.pp-panel')].filter(d => !d.hidden).map(d => d.id),
    tarj: Object.fromEntries([...document.querySelectorAll('.pp-panel')].map(d => [d.id, [...d.querySelectorAll(':scope > section.tarj')].map(s => (s.querySelector('h2,h3') || {}).textContent.trim())])),
    sueltas: document.querySelectorAll('#etapa .panel > section.tarj').length
  }));

  for (const u of ['alicatados.html#e/zaguan/colorear', 'estrellas.html#e/fez/colorear', 'rosetas.html#e/malaga/colorear']) {
    await p.evaluate(() => localStorage.clear()).catch(() => {});
    await ir(u);
    const e = await estado(), n = u.split('.')[0];
    ok(e.tabs.map(x => x.t).join() === 'Paletas,Mis acuarelas,Pincel,Plan', `${n}: cuatro pestañas`);
    ok(e.tabs.every(x => x.c && x.ti === (x.s === 'true' ? 0 : -1)) && e.tabs.filter(x => x.s === 'true').length === 1, `${n}: una sola pestaña elegida y en el orden del tabulador`);
    ok(e.vis.join() === 'pp-paletas', `${n}: empieza en Paletas`);
    ok(e.sueltas === 0, `${n}: ninguna tarjeta queda fuera de las pestañas`);
    ok(/^Paletas/.test(e.tarj['pp-paletas'][0]) && /^Retocar/.test(e.tarj['pp-pincel'][0]) && e.tarj['pp-pincel'].some(t => /Más opciones/.test(t)), `${n}: Paletas en Paletas; Retocar y Más opciones en Pincel`);
    ok(/^Carta de acuarela/.test(e.tarj['pp-acuarelas'][0]) && e.tarj['pp-acuarelas'].some(t => /Cuánta mezcla/.test(t)), `${n}: carta y mezclas en Mis acuarelas`);
    ok(['Orden para pintar', 'Tandas de pintura', 'Al pintar con acuarela'].every(t => e.tarj['pp-plan'].some(x => x.startsWith(t))) && /Tu dibujo en fotos/.test(e.tarj['pp-plan'].slice(-1)[0]), `${n}: orden, tandas, consejos y fotos (al final) en el Plan`);
  }

  // El aviso de las paletas, encima de las pestañas (se ve desde todas)
  await p.evaluate(() => localStorage.clear()); await ir('alicatados.html#e/zaguan/colorear');
  ok(await p.evaluate(() => { const m = document.getElementById('col-msg'), t = document.querySelector('.pp-pest'); return !!m && m.previousElementSibling === t && /Empieza con los colores/.test(m.textContent) && m.getBoundingClientRect().height > 0; }), 'El aviso «Empieza con los colores…» sale bajo las pestañas');

  // Cambiar con el dedo y con el teclado; se recuerda al volver
  await p.click('[data-pp="acuarelas"]'); await p.waitForTimeout(200);
  ok((await estado()).vis.join() === 'pp-acuarelas' && await p.isVisible('#cartas'), 'Al tocar «Mis acuarelas» salen las cartas');
  await p.focus('[data-pp="acuarelas"]'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150);
  ok((await estado()).vis.join() === 'pp-pincel', 'Flecha derecha desde Mis acuarelas: al Pincel');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150);
  ok((await estado()).vis.join() === 'pp-plan' && await p.evaluate(() => document.activeElement.dataset.pp === 'plan'), 'Flecha derecha: al Plan, con el foco');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150);
  ok((await estado()).vis.join() === 'pp-paletas', 'Flecha derecha en la última: vuelve a la primera');
  await p.keyboard.press('End'); await p.waitForTimeout(150);
  ok((await estado()).vis.join() === 'pp-plan', 'Fin: la última');
  await p.reload(); await p.waitForTimeout(900);
  ok((await estado()).vis.join() === 'pp-plan', 'Al volver a Pintar, se abre la última pestaña');

  // Al tocar una pieza del dibujo se pasa a Pincel
  await p.evaluate(() => document.querySelector('#dib .cara[data-i]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(200);
  ok((await estado()).vis.join() === 'pp-pincel' && await p.isVisible('#muestras'), 'Al tocar una pieza, salen el pincel y sus colores');
  // 3.72 · Tocar otra vez la misma pieza le quita el color; un tercer toque la vuelve a pintar
  const toque = () => p.evaluate(() => { document.querySelector('#dib .cara[data-i="0"]').dispatchEvent(new MouseEvent('click', { bubbles: true })); });
  const color0 = () => p.evaluate(() => { const c = document.querySelector('#dib .cara[data-i="0"]'); return c.getAttribute('fill') || c.style.fill || ''; });
  await p.click('[data-pp="paletas"]'); await p.click('#borrar').catch(() => {}); await p.waitForTimeout(150);
  await toque(); await p.waitForTimeout(150); const k1 = await color0(), e1 = await p.textContent('#col-estado');
  await toque(); await p.waitForTimeout(150); const k2 = await color0(), e2 = await p.textContent('#col-estado');
  await toque(); await p.waitForTimeout(150); const k3 = await color0(), e3 = await p.textContent('#col-estado');
  ok(/Pintadas \d+ de/.test(e1) && /Aún no has pintado/.test(e2) && /Pintadas \d+ de/.test(e3) && k1 !== k2 && k1 === k3, `Pincel: pintar, quitar y volver a pintar con toques seguidos (${k1} · ${k2} · ${k3})`);

  // 3.72 · Ningún nombre de color se sale de su botón, tampoco con la carta de una marca (nombres largos)
  for (const cv of [null, ...(await p.evaluate(() => [...document.querySelectorAll('#cartas button[data-cv]')].map(b => b.dataset.cv)))]) {
    if (cv) { await p.click('[data-pp="acuarelas"]'); await p.click(`#cartas button[data-cv="${cv}"]`); await p.waitForTimeout(150); }
    await p.click('[data-pp="pincel"]'); await p.waitForTimeout(100);
    const fuera = await p.evaluate(() => [...document.querySelectorAll('#muestras button')].filter(b => { const br = b.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(b.querySelector('span') || b); return [...g.getClientRects()].some(x => x.right > br.right - 2 || x.left < br.left); }).map(b => b.textContent));
    ok(!fuera.length, `Nombres dentro del botón (${cv || 'paleta'})${fuera.length ? ': ' + fuera.slice(0, 3).join(' | ') : ''}`);
  }
  // En el móvil la barra se queda pegada bajo el dibujo al bajar
  await p.click('[data-pp="paletas"]'); await p.evaluate(() => scrollTo(0, 900)); await p.waitForTimeout(250);
  const pg = await p.evaluate(() => { const t = document.querySelector('.pp-pest').getBoundingClientRect(), l = document.getElementById('lz').getBoundingClientRect(); return { t: Math.round(t.top), lb: Math.round(l.bottom) }; });
  ok(pg.t >= 0 && Math.abs(pg.t - pg.lb) <= 12, `La barra queda pegada bajo el dibujo al bajar (barra a ${pg.t} px, dibujo hasta ${pg.lb})`);
  // y al cambiar de pestaña desde abajo, lo de dentro empieza bajo la barra
  await p.click('[data-pp="pincel"]'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => { const t = document.querySelector('.pp-pest').getBoundingClientRect().bottom, d = document.getElementById('pp-pincel').getBoundingClientRect().top; return d >= t - 1 && d - t < 40; }), 'Al cambiar de pestaña desde abajo, se ve su principio');

  // La pestaña elegida no depende solo del color: negrita y raya gruesa debajo
  ok(await p.evaluate(() => { const s = getComputedStyle(document.querySelector('.pp-pest [aria-selected=true]')), o = getComputedStyle(document.querySelector('.pp-pest [aria-selected=false]')); return +s.fontWeight >= 700 && +o.fontWeight < 700 && /inset/.test(s.boxShadow); }), 'La pestaña elegida va en negrita y con una raya gruesa (no solo de color)');
  ok(await p.evaluate(() => [...document.querySelectorAll('.pp-pest [role=tab]')].every(x => x.getBoundingClientRect().height >= 44)), 'Pestañas de 44 px o más');

  // axe en claro y en oscuro, en cada pestaña
  for (const tema of ['claro', 'oscuro']) {
    await p.emulateMedia({ colorScheme: tema === 'oscuro' ? 'dark' : 'light' });
    for (const k of ['paletas', 'pincel', 'acuarelas', 'plan']) {
      await p.click(`[data-pp="${k}"]`); await p.waitForTimeout(150);
      const v = await p.evaluate(async a => { if (!window.axe) eval(a); const r = await axe.run(document.getElementById('etapa'), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }); return r.violations.map(x => x.id + ' (' + x.nodes.length + ')'); }, AXE);
      ok(!v.length, `axe sin avisos en ${k} (${tema})${v.length ? ': ' + v.join(', ') : ''}`);
    }
  }

  // En inglés
  await p.emulateMedia({ colorScheme: 'light' });
  const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'en-GB', hasTouch: true, isMobile: true }), q = await c2.newPage();
  await q.goto(U + 'rosetas.html#e/malaga/colorear'); await q.waitForTimeout(1500);
  const en = await q.evaluate(() => [...document.querySelectorAll('.pp-pest [role=tab]')].map(x => x.textContent).join());
  ok(en === 'Palettes,Watercolours,Brush,Plan', `En inglés: ${en}`);

  ok(!errs.length, 'Sin errores en la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
