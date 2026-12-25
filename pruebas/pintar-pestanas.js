// 3.40 · Pintar en pestañas, debajo del dibujo fijo (no debe volver atrás). 3.81: tres pestañas por lo que se hace: Colores · Retocar · En papel
// (las claves siguen siendo paletas, pincel y plan); «Mis acuarelas» y «Plan» van juntas en «En papel» y «Guardar imagen», en Colores.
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
    ok(e.tabs.map(x => x.t).join() === 'Colores,Retocar,Acuarela,Afinar', `${n}: cuatro pestañas (7.3: Colores, Retocar, Acuarela y Afinar; sin Exportar)`);
    ok(e.tabs.every(x => x.c && x.ti === (x.s === 'true' ? 0 : -1)) && e.tabs.filter(x => x.s === 'true').length === 1, `${n}: una sola pestaña elegida y en el orden del tabulador`);
    ok(e.vis.join() === 'pp-paletas', `${n}: empieza en Paletas`);
    ok(e.sueltas === 0, `${n}: ninguna tarjeta queda fuera de las pestañas`);
    ok(/^Paletas/.test(e.tarj['pp-paletas'][0]) && !e.tarj['pp-paletas'].some(x => /^Guardar imagen/.test(x)) && /^Prueba de valores/.test(e.tarj['pp-mas'][0]) && /^Afinar los colores/.test(e.tarj['pp-mas'][1]) && e.tarj['pp-mas'].some(x => /^Guardar imagen/.test(x)) && !e.tarj['pp-paletas'].some(x => /^Afinar/.test(x)) && e.tarj['pp-pincel'].length === 1 && /^Retocar/.test(e.tarj['pp-pincel'][0]), `${n}: Paletas en Colores; la prueba de valores (6.3), afinar los colores y Guardar imagen en Más (6.0); en Retocar, solo el pincel (${e.tarj['pp-paletas']} · ${e.tarj['pp-pincel']})`);
    ok(/^Carta de acuarela/.test(e.tarj['pp-plan'][0]) && /^Cuánta mezcla/.test(e.tarj['pp-plan'][1]), `${n}: carta y mezclas, lo primero de En papel`);
    ok(['Tandas de pintura', 'Al pintar con acuarela'].every(t => e.tarj['pp-plan'].some(x => x.startsWith(t))) && !e.tarj['pp-mas'].some(x => /Tu dibujo en fotos/.test(x)) && !e.tarj['pp-plan'].some(x => /Tu dibujo en fotos/.test(x)), `${n}: tandas y consejos en Acuarela; las fotos ya no salen en Pintar (7.3: solo en Terminar)`);
    // 3.81 · Una sola lista para pintar: las tandas llevan la parte de cada color y «Orden para pintar» no sale aparte
    const una = await p.evaluate(() => ({ orden: document.getElementById('tarj-orden').hidden, tandas: !document.getElementById('tarj-tandas').hidden, pct: [...document.querySelectorAll('#tandas button')].filter(b => /\d+ % del dibujo/.test(b.textContent)).length, n: document.querySelectorAll('#tandas button').length }));
    ok(una.orden && una.tandas && una.pct >= 2 && una.pct <= una.n, `${n}: una sola lista para pintar, con la parte de cada color (${una.pct} de ${una.n} tandas)`);
    // 3.81 · Lo que no hace falta no sale: «Cumple» si cumplen todas, ni los botones de barajar repetidos
    const lim = await p.evaluate(() => ({ baraja: !document.getElementById('girar').disabled, est: document.querySelectorAll('#paletas .pal-est').length, peros: [...document.querySelectorAll('#paletas button')].some(b => b.classList.contains('corta')), ops: [...document.querySelectorAll('#girar, #borrar')].filter(b => b.checkVisibility()).map(b => b.textContent.replace(/^[^\p{L}]+/u, '')).join(), ocultos: ['probar', 'grises', 'lineas', 'vec-modo'].filter(i => document.getElementById(i) && !document.getElementById(i).checkVisibility({ checkVisibilityCSS: true })).length, ayuda: document.querySelectorAll('#pp-paletas > section.tarj:first-child > p.muted:not([hidden])').length }));
    ok((lim.est === 0) === !lim.peros && lim.ops === (lim.baraja ? 'Barajar,Borrar colores' : 'Borrar colores') /* 5.4: «Barajar» se oculta si no hay nada que barajar */, `${n}: «Cumple» solo si alguna paleta no cumple (${lim.est} marcas) y un solo «Barajar» (${lim.ops})`);
    ok(await p.evaluate(() => ['mas-probar', 'dya', 'cmp2', 'lin-d', 'vec-d'].every(i => { const d = document.getElementById(i); return d && d.tagName === 'DETAILS' && !d.open; })), `${n}: lo de afinar y las opciones del pincel, plegado`);
    // 3.81 · Menos paletas, sin nombres repetidos, y las de los libros de Martínez Vela siguen
    const pl = await p.evaluate(() => { const N = [...document.querySelectorAll('#paletas button .pal-n')].map(x => x.textContent.trim()); return { n: N.length, rep: N.filter((x, i) => N.indexOf(x) !== i), g: [...document.querySelectorAll('#paletas .grupo-pal')].map(x => x.textContent), libros: ['Alcázar', 'Alhambra'].every(x => N.includes(x)), fuera: ['Alhambra (Mosaicos)', 'Cobalto', 'Azulejo', 'Noche', 'Claros y oscuros', 'Tierra y granate', 'Yesería'].filter(x => N.includes(x)) }; });
    ok(pl.n <= 30 && !pl.rep.length && !pl.fuera.length && pl.libros && pl.g.some(t => /Martínez Vela/.test(t)), `${n}: ${pl.n} paletas, sin repetidas, con las de los libros de Martínez Vela (${pl.rep.concat(pl.fuera)})`);
  }

  // El aviso de las paletas, encima de las pestañas (se ve desde todas)
  await p.evaluate(() => localStorage.clear()); await ir('alicatados.html#e/zaguan/colorear');
  ok(await p.evaluate(() => { const m = document.getElementById('col-msg'), t = document.querySelector('.pp-pest'); return !!m && m.previousElementSibling === t && /Empieza con los colores/.test(m.textContent) && m.getBoundingClientRect().height > 0; }), 'El aviso «Empieza con los colores…» sale bajo las pestañas');

  // Cambiar con el dedo y con el teclado; se recuerda al volver
  await p.click('[data-pp="plan"]'); await p.waitForTimeout(200);
  ok((await estado()).vis.join() === 'pp-plan' && await p.isVisible('#cartas'), 'Al tocar «Acuarela» salen las cartas');
  await p.click('[data-pp="paletas"]'); await p.focus('[data-pp="paletas"]'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150);
  ok((await estado()).vis.join() === 'pp-pincel', 'Flecha derecha desde Colores: a Retocar');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150);
  ok((await estado()).vis.join() === 'pp-plan' && await p.evaluate(() => document.activeElement.dataset.pp === 'plan'), 'Flecha derecha: a Acuarela, con el foco');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150);
  ok((await estado()).vis.join() === 'pp-mas', 'Flecha derecha: a Más');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150);
  ok((await estado()).vis.join() === 'pp-paletas', 'Flecha derecha en la última: vuelve a la primera');
  await p.keyboard.press('End'); await p.waitForTimeout(150);
  ok((await estado()).vis.join() === 'pp-mas', 'Fin: la última');
  await p.reload(); await p.waitForTimeout(900);
  ok((await estado()).vis.join() === 'pp-mas', 'Al volver a Pintar, se abre la última pestaña');

  // 6.3 · Al tocar una pieza sale la bandeja de colores junto al dibujo (sin cambiar de pestaña) y no se pinta hasta elegir el color
  const f0 = await p.evaluate(() => document.querySelector('#dib .cara[data-i="0"]').getAttribute('fill'));
  await p.evaluate(() => document.querySelector('#dib .cara[data-i="0"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(200);
  ok((await estado()).vis.join() === 'pp-mas' && await p.isVisible('#bandeja') && /Elige el color/.test(await p.textContent('#bandeja-t')) && await p.evaluate(() => document.querySelector('#dib .cara[data-i="0"]').getAttribute('fill')) === f0,
    'Al tocar una pieza: la bandeja de colores, en la misma pestaña, y la pieza sin pintar todavía');
  ok(await p.evaluate(() => document.querySelectorAll('#dib .m-choque').length) === 0, 'Al tocar, sin marcas de choques por todo el mosaico');
  const cB = await p.evaluate(() => [...document.querySelectorAll('#bandeja-c [data-c]')].map(b => b.dataset.c).find(c => c.toLowerCase() !== (document.querySelector('#dib .cara[data-i="0"]').getAttribute('fill') || '').toLowerCase()));
  await p.click(`#bandeja-c [data-c="${cB}"]`); await p.waitForTimeout(200);
  ok(((await p.evaluate(() => document.querySelector('#dib .cara[data-i="0"]').getAttribute('fill'))) || '').toLowerCase() === cB.toLowerCase() && /toca las piezas/.test(await p.textContent('#bandeja-t')), 'Al elegir el color en la bandeja se pinta la pieza tocada; la bandeja sigue abierta con el pincel');
  ok(await p.evaluate(() => document.querySelectorAll('#dib .m-choque').length) <= 1, 'Si choca, el borde a rayas sale solo en la pieza tocada');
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
    if (cv) { await p.click('[data-pp="plan"]'); await p.click(`#cartas button[data-cv="${cv}"]`); await p.waitForTimeout(150); }
    await p.click('[data-pp="pincel"]'); await p.waitForTimeout(100);
    // 3.81 · y los nombres de una sola palabra no se parten («Tur-que-sa»)
    if (!cv) { const part = await p.evaluate(() => [...document.querySelectorAll('#muestras button span')].filter(x => !/\s/.test(x.textContent.trim()) && x.getClientRects().length > 1).map(x => x.textContent)); ok(!part.length, `Los nombres de una palabra no se parten${part.length ? ': ' + part.join(', ') : ''}`); }
    const fuera = await p.evaluate(() => [...document.querySelectorAll('#muestras button')].filter(b => { const br = b.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(b.querySelector('span') || b); return [...g.getClientRects()].some(x => x.right > br.right - 2 || x.left < br.left); }).map(b => b.textContent));
    ok(!fuera.length, `Nombres dentro del botón (${cv || 'paleta'})${fuera.length ? ': ' + fuera.slice(0, 3).join(' | ') : ''}`);
  }
  // En el móvil la barra se queda pegada bajo el dibujo al bajar
  await p.click('[data-pp="paletas"]'); await p.evaluate(() => scrollTo(0, 900)); await p.waitForTimeout(250);
  const pg = await p.evaluate(() => { const t = document.querySelector('.pp-pest').getBoundingClientRect(), l = document.getElementById('lz').getBoundingClientRect(); return { t: Math.round(t.top), lb: Math.round(l.bottom) }; });
  ok(pg.t >= 0 && Math.abs(pg.t - pg.lb) <= 12, `La barra queda pegada bajo el dibujo al bajar (barra a ${pg.t} px, dibujo hasta ${pg.lb})`);
  // y al cambiar de pestaña desde abajo, lo de dentro empieza bajo la barra
  await p.click('[data-pp="pincel"]'); await p.waitForTimeout(800);   // 7.0: que acaben el desplazamiento suave y el dibujo encogido
  ok(await p.evaluate(() => { const t = document.querySelector('.pp-pest').getBoundingClientRect().bottom, d = document.getElementById('pp-pincel').getBoundingClientRect().top; return d >= t - 1 && d - t < 40; }), 'Al cambiar de pestaña desde abajo, se ve su principio');

  // La pestaña elegida no depende solo del color: negrita y raya gruesa debajo
  ok(await p.evaluate(() => { const s = getComputedStyle(document.querySelector('.pp-pest [aria-selected=true]')), o = getComputedStyle(document.querySelector('.pp-pest [aria-selected=false]')); return +s.fontWeight >= 700 && +o.fontWeight < 700 && s.backgroundColor !== o.backgroundColor && s.backgroundColor === getComputedStyle(document.querySelector('.etapas [aria-selected=true]')).backgroundColor; }), 'La pestaña elegida va en negrita y rellena, como la etapa elegida (4.2)');
  ok(await p.evaluate(() => [...document.querySelectorAll('.pp-pest [role=tab]')].every(x => x.getBoundingClientRect().height >= 44)), 'Pestañas de 44 px o más');

  // axe en claro y en oscuro, en cada pestaña
  for (const tema of ['claro', 'oscuro']) {
    await p.emulateMedia({ colorScheme: tema === 'oscuro' ? 'dark' : 'light' });
    for (const k of ['paletas', 'pincel', 'plan']) {
      await p.click(`[data-pp="${k}"]`); await p.waitForTimeout(150);
      await p.evaluate(k => document.querySelectorAll('#pp-' + k + ' details').forEach(d => { d.open = true; }), k); await p.waitForTimeout(150);   // 3.81: con lo plegado abierto
      const v = await p.evaluate(async a => { if (!window.axe) eval(a); const r = await axe.run(document.getElementById('etapa'), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }); return r.violations.map(x => x.id + ' (' + x.nodes.length + ')'); }, AXE);
      ok(!v.length, `axe sin avisos en ${k} (${tema})${v.length ? ': ' + v.join(', ') : ''}`);
    }
  }

  // En inglés
  await p.emulateMedia({ colorScheme: 'light' });
  const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'en-GB', hasTouch: true, isMobile: true }), q = await c2.newPage();
  await q.goto(U + 'rosetas.html#e/malaga/colorear'); await q.waitForTimeout(1500);
  const en = await q.evaluate(() => [...document.querySelectorAll('.pp-pest [role=tab]')].map(x => x.textContent).join());
  ok(en === 'Colours,Touch up,Watercolour,Fine-tune', `En inglés: ${en}`);
  const fe = await q.evaluate(() => { document.querySelectorAll('#etapa details').forEach(d => { d.open = true; }); document.querySelectorAll('.pp-panel').forEach(d => { d.hidden = false; }); return new Promise(r => setTimeout(() => r(INGLES ? [...INGLES.faltan].filter(x => !/El Partal/.test(x)) : ['sin INGLES']), 600)); });
  ok(!fe.length, `En inglés, Pintar sin textos sin traducir${fe.length ? ': ' + fe.slice(0, 5).join(' | ') : ''}`);

  ok(!errs.length, 'Sin errores en la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
