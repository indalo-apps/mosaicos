// 7.2 · Empezar: primero el tamaño (papel o marco) y después las repeticiones, con su dibujo y lo que mide la pieza; lo demás, en «Ajustar».
const chromium = require('playwright').chromium, fs = require('fs'), AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const URL0 = (process.env.BASE || 'http://127.0.0.1:8080/'); let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const num = s => +String(s).replace(',', '.');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), errs = [];
  const pagina = async (w, h, o = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', locale: 'es-ES', ...o }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.ir = async (u, t = 900) => { await p.goto('about:blank'); await p.goto(URL0 + u); await p.waitForTimeout(t); }; return p; };
  const axe = p => p.evaluate(async a => { if (!window.axe) eval(a); const r = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }); return r.violations.map(v => v.id + ': ' + v.nodes[0].html.slice(0, 120)).join(' | '); }, AXE);
  const guardado = (p, k, id) => p.evaluate(([k, id]) => JSON.parse(localStorage.getItem(k)).p[id], [k, id]);
  const cabe = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#rep-ops button')].every(x => x.scrollWidth <= x.clientWidth + 1));
  let p = await pagina(390, 844);
  for (const [pag, k, id] of [['alicatados', 'alicatados-v1', 'toledanos'], ['rosetas', 'rosetas-v1', 'malaga'], ['alicatados', 'alicatados-v1', 'damas37']]) {
    await p.ir(`${pag}.html#e/${id}/proyecto`);
    const orden = await p.evaluate(() => { scrollTo(0, 1e6); const L = ['plan-tarj', 'pp', 'rep-tarj', 'aj-emp', 'pie-etapa'].map(x => document.getElementById(x).getBoundingClientRect().top); scrollTo(0, 0); return L; });   // 7.3: el pie se queda pegado abajo en el móvil; se mide con la página bajada
    ok(orden.every((y, i) => !i || y > orden[i - 1]), `${id}: tamaño, papel, repeticiones, «Ajustar» y «Empezar a trazar», en ese orden`);
    ok(await p.$$eval('#rep-ops .rep-dib svg path', x => x.filter(y => y.getAttribute('d').length > 20).length) === 5, `${id}: las cinco opciones llevan su dibujo`);
    ok(await p.getAttribute('#rep-llenar', 'aria-pressed') === 'true' && await p.$$eval('#pn [aria-pressed="true"]', x => x.length) === 0, `${id}: de partida, el papel lleno, como hasta ahora`);
    await p.click('#pn [data-n="3"]'); await p.waitForTimeout(300); let s = await guardado(p, k, id);
    ok(s.tam.modo === 'mos' && s.tam.v === 3 && await p.getAttribute('#rep-llenar', 'aria-pressed') === 'false' && await p.isHidden('#rep-ancho') && /Mosaico de 3 × 3/.test(await p.textContent('#pt-txt')), `${id}: 3 × 3 se guarda y se marca`);
    ok(/\(9 piezas\)/.test(await p.textContent('#pt-txt')), `${id}: 3 × 3 son nueve piezas (antes, 15 en Hexágonos y triángulos)`);
    await p.click('#rep-llenar'); await p.waitForTimeout(300); ok(await p.textContent('#rep-n') === '3' && await p.getAttribute('#rep-llenar', 'aria-pressed') === 'true', `${id}: «Llenar el papel» conserva las tres a lo ancho`);
    await p.click('#rep-mas'); await p.waitForTimeout(200); const n4 = await p.textContent('#rep-n'); await p.click('#rep-menos'); await p.click('#rep-menos'); await p.waitForTimeout(300); ok(n4 === '4' && await p.textContent('#rep-n') === '2', `${id}: «−» y «+» van de una en una (4 → 2)`);
    ok(await cabe(p), `${id}: nada se sale`);
  }
  // Un dibujo guardado antes de la 7.2 no cambia: conserva sus filas, y el botón lo dice
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('alicatados-v1')); s.p.toledanos.tam = { modo: 'mos', v: 3 }; localStorage.setItem('alicatados-v1', JSON.stringify(s)); }); await p.ir('alicatados.html#e/toledanos/proyecto');
  ok(/\(15 piezas\)/.test(await p.textContent('#pt-txt')) && /3 × 5/.test(await p.textContent('#pn [data-n="3"]')), 'Un 3 × 3 de antes sigue con sus 15 piezas, y pone 3 × 5');
  // Al cambiar el papel, las medidas de cada opción se ponen al día
  await p.ir('alicatados.html#e/zaguan/proyecto'); const a4 = await p.textContent('#pn [data-n="1"] small'); await p.click('#pp [data-v="A3"]'); await p.waitForTimeout(400); const a3 = await p.textContent('#pn [data-n="1"] small'); ok(num(a3.split(' ')[0]) > num(a4.split(' ')[0]), `Con A3 la pieza de 1 × 1 crece (${a4} → ${a3})`);
  await p.click('#pie-sig'); await p.waitForTimeout(700); ok(/\/trazar$/.test(p.url()), '«Empezar a trazar» lleva a Trazar');
  // Una estrella suelta no se repite
  await p.ir('estrellas.html#e/fez/proyecto'); ok(!(await p.$('#rep-tarj')) && await p.isVisible('#pp'), 'Fez: sin repeticiones'); await p.click('#plan [data-v="obra"]'); await p.waitForTimeout(700); await p.click('#mk-t [data-v="30x40"]'); await p.waitForTimeout(400); ok(!(await p.$('#rep-tarj')) && /30x40/.test(JSON.stringify((await guardado(p, 'estrellas-v1', 'fez')).obra.mk)), 'Fez en un marco: sin repeticiones, y el marco vale al elegirlo');
  // En un marco: vale al elegirlo; las repeticiones elegidas se conservan al cambiar de marco
  await p.ir('alicatados.html#e/toledanos/proyecto'); await p.click('#plan [data-v="obra"]'); await p.waitForTimeout(700); await p.click('#mk-t [data-v="30x40"]'); await p.waitForTimeout(500);
  const o1 = (await guardado(p, 'alicatados-v1', 'toledanos')).obra; ok(o1.mk && o1.p === 'medida' && o1.n >= 1, `El marco de 30 × 40 da la hoja en seguida (${o1.w} × ${o1.h} cm, ${o1.n} a lo ancho)`);
  await p.click('#rep-ops [data-rn="3"]'); await p.waitForTimeout(400); await p.click('#mk-t [data-v="50x70"]'); await p.waitForTimeout(500); const o2 = (await guardado(p, 'alicatados-v1', 'toledanos')).obra; ok(o2.n === 3 && o2.w > o1.w && await p.inputValue('#ob-n') === '3', 'Al pasar a 50 × 70 siguen las 3 a lo ancho');
  for (let i = 0; i < 3; i++) await p.click('#rep-mas'); await p.waitForTimeout(500); ok(await p.getAttribute('#rep-ops [data-rn="6"]', 'aria-pressed') === 'true', 'Con más de cuatro, la elegida sale también con su dibujo');
  await p.click('#aj-obra > summary'); await p.waitForTimeout(200); await p.click('#mk-props li:nth-child(2) button'); await p.waitForTimeout(1000); ok(await p.isVisible('#plan') && await p.isVisible('#rep-tarj') && /Hecho/.test(await p.textContent('#mk-msg')), 'Al usar otra obra del marco, la pantalla sigue entera');
  // Con muchas piezas, elegir el marco no deja la pantalla parada (antes de arreglarlo, 11 s en las Ruedas de dieciséis)
  await p.ir('alicatados.html#e/jambas31/proyecto', 2500); await p.click('#plan [data-v="obra"]'); await p.waitForTimeout(2500); const t0 = Date.now(); await p.click('#mk-t [data-v="40x50"]'); await p.waitForFunction(() => document.querySelectorAll('#rep-ops svg path').length >= 5, null, { timeout: 30000 }); const seg = (Date.now() - t0) / 1000; ok(seg < 12, `Ruedas de dieciséis: marco y repeticiones dibujados en ${seg.toFixed(1)} s`);
  // Accesibilidad, claro y oscuro, 320 px e inglés
  for (const [w, h, o] of [[390, 844, {}], [320, 568, { colorScheme: 'dark', locale: 'en-US' }], [1180, 820, { colorScheme: 'dark' }]]) {
    p = await pagina(w, h, o); for (const obra of [false, true]) { await p.ir('alicatados.html#e/toledanos/proyecto'); if (obra) { await p.click('#plan [data-v="obra"]'); await p.waitForTimeout(700); await p.click('#mk-t [data-v="30x40"]'); await p.waitForTimeout(500); }
      const v = await axe(p); ok(!v, `${w} px${o.locale ? ' en inglés' : ''}, ${obra ? 'marco' : 'papel'}: sin avisos de axe${v ? ': ' + v : ''}`); ok(await cabe(p), `${w} px: nada se sale`);
      if (o.locale) { const t = await p.evaluate(() => ['plan-tarj', 'rep-tarj', 'pie-etapa', 'que-haces'].map(x => document.getElementById(x).innerText).join(' ')); ok(!/[¿áéíóúñ]|Pieza|lado|papel|marco/i.test(t), 'En inglés: ' + (t.match(/.{0,30}([¿áéíóúñ]|Pieza|lado|papel|marco).{0,30}/i) || ['todo'])[0]); } }
  }
  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3) : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
