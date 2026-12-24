// 7.1 · La hoja de Empezar del mismo alto en las tres colecciones (iPad horizontal); Pintar y Terminar con el papel y la línea de Empezar;
// el aviso de la Cricut encima del dibujo; Empezar y Cricut más cortas, con «Ajustar»; en Trazar, «Línea a línea», los puntos numerados
// y «Cómo hacer la red» con las medidas del papel.
// Uso: node pruebas/con-servidor.js pruebas/ayudas-71.js
const { chromium } = require('playwright'), fs = require('fs');
const U = process.env.BASE || 'http://127.0.0.1:8765/', AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), errs = [];
  const pagina = async (w, h, movil, extra) => { const c = await b.newContext(Object.assign({ viewport: { width: w, height: h }, locale: 'es-ES', hasTouch: true, isMobile: !!movil }, extra)); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.ir = async (u, ms = 900) => { await p.goto(U + u); await p.waitForTimeout(ms); }; return p; };
  const axe = p => p.evaluate(async a => { scrollTo(0, 0); await new Promise(r => setTimeout(r, 700)); if (!window.axe) eval(a); await Promise.all(document.getAnimations().map(x => x.finished.catch(() => {}))); const r = await axe.run('#etapa', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }); return r.violations.map(v => v.id + ': ' + v.nodes.length); }, AXE);
  // 1 · iPad horizontal
  let p = await pagina(1180, 820);
  for (const u of ['alicatados.html#e/toledanos', 'estrellas.html#e/fez', 'estrellas.html#e/bagdad', 'rosetas.html#e/malaga']) for (const et of ['proyecto', 'papel']) {
    await p.ir(`${u}/${et}`); const h = await p.evaluate(() => Math.round(document.querySelector('#vista svg').getBoundingClientRect().height)); ok(h > 550, `iPad horizontal · ${u.split('/')[1]} · ${et}: la hoja, a toda la altura (${h} px)`); }
  // 2 · Papel negro y línea dorada en Pintar y Terminar
  for (const [u, linea] of [['alicatados.html#e/toledanos', 0], ['alicatados.html#e/felipe', 0], ['estrellas.html#e/fez', 1], ['rosetas.html#e/malaga', 1]]) {
    await p.ir(u + '/proyecto'); await p.evaluate(() => { document.querySelector('#aj-emp').open = true; }); await p.click('#pap-col [data-v="negro"]'); await p.click('#lin-col [data-v="dorado"]');
    for (const et of ['colorear', 'obra']) { await p.ir(`${u}/${et}`);
      const r = await p.evaluate(() => { const s = document.querySelector('#lz svg.dib, #ob-vista svg'), T = [...s.querySelectorAll('.t0')]; const col = new Set(T.map(x => getComputedStyle(x).stroke)); return { hoja: [...s.querySelectorAll('rect')].some(x => /28, 27, 26/.test(getComputedStyle(x).fill)), oro: col.has('rgb(201, 164, 74)'), varios: col.size }; });
      ok(r.hoja && r.oro, `${u.split('/')[1]} · ${et}: hoja negra y línea dorada`); if (/felipe/.test(u)) ok(r.varios > 1, `felipe · ${et}: la cinta conserva su color; solo el contorno es dorado`); }
  }
  // 3 y 6 · iPhone: el aviso de la Cricut y pantallas más cortas
  p = await pagina(390, 844, true);
  await p.ir('alicatados.html#e/toledanos/proyecto');
  const medir = () => p.evaluate(() => ({ alto: document.documentElement.scrollHeight / innerHeight, mandos: [...document.querySelectorAll('button,a[href],input,select,summary')].filter(e => e.checkVisibility() && e.getBoundingClientRect().width > 1).length }));
  let m = await medir(); ok(m.alto < 2.5 && m.mandos <= 40, `Empezar: ${m.alto.toFixed(1)} pantallas y ${m.mandos} mandos (antes, 3,1 y 53)`);
  ok(await p.isVisible('#pp') && await p.isVisible('#pn') && !(await p.isVisible('#pz')) && !(await p.isVisible('#pap-col')) && !(await p.isVisible('#pm')), 'A la vista, el papel y las repeticiones; lo demás, en «Ajustar»');
  ok(/papel blanco · línea en tinta · margen/.test(await p.textContent('#aj-emp-r')), '«Ajustar» dice lo elegido');
  await p.click('#aj-emp > summary'); await p.click('#pap-col [data-v="crema"]'); await p.waitForTimeout(100); ok(/papel crema/.test(await p.textContent('#aj-emp-r')), '…y se pone al día');
  let v = await axe(p); ok(!v.length, 'Empezar con «Ajustar» abierto, sin avisos de axe' + (v.length ? ': ' + v : ''));
  await p.ir('alicatados.html#e/toledanos/cricut'); const av = await p.evaluate(() => { const n = document.querySelector('#cri-nocabe').getBoundingClientRect(), d = document.querySelector('#cri-vista').getBoundingClientRect(); return { b: n.bottom, d: d.top, cabe: [...document.querySelectorAll('#cri-pp button')].every(x => x.scrollWidth <= x.clientWidth + 1) }; });
  ok(av.b < 500 && av.b <= av.d && av.cabe, `Cricut: el aviso, en la primera pantalla y encima del dibujo (${Math.round(av.b)} px)`);
  await p.click('[data-pp="marca"]'); ok(!(await p.isVisible('#cri-nocabe')), 'En «Marcapáginas» no sale ese aviso'); await p.click('[data-pp="cricut"]');
  v = await axe(p); ok(!v.length, 'Cricut, sin avisos de axe' + (v.length ? ': ' + v : ''));
  await p.click('#cri-pp [data-cri="postal"]'); await p.waitForTimeout(900); m = await medir(); ok(m.alto < 2.4 && !(await p.isVisible('#cri-nocabe')), `Con la postal, sin aviso y en ${m.alto.toFixed(1)} pantallas (antes, 3,1)`);
  // 7 · Línea a línea y puntos numerados (Fez)
  await p.ir('estrellas.html#e/fez/trazar'); await p.evaluate(() => { localStorage.removeItem('x'); }); for (let i = 0; i < 4; i++) { await p.click('#sig'); await p.waitForTimeout(150); }
  ok((await p.$$eval('.num-pt text', x => x.map(t => t.textContent).join())) === '1,2,3,4', 'Paso 4 de Fez: los cuatro puntos del cuadrado, numerados');
  await p.click('#ll-on'); const vis = []; for (let i = 0; i < 4; i++) { vis.push(await p.textContent('#ll-txt')); ok((await p.$$('#dib .c1')).length === 1, `Línea ${i + 1}: solo una resaltada`); if (i < 3) await p.click('#sig'); }
  ok(vis.join('|') === 'Línea 1 de 4: une el 1 con el 2.|Línea 2 de 4: une el 2 con el 3.|Línea 3 de 4: une el 3 con el 4.|Línea 4 de 4: une el 4 con el 1.', 'Las cuatro líneas, en orden: ' + vis[0]);
  await p.click('#sig'); ok(/^5 de 20/.test(await p.textContent('#paso-n')), 'Tras la última línea, el paso siguiente'); await p.click('#ant'); ok(/^4 de 20 · línea 4 de 4/.test(await p.textContent('#paso-n')), '«Anterior» vuelve a la última línea del paso 4');
  v = await axe(p); ok(!v.length, 'Trazar con «Línea a línea», sin avisos de axe' + (v.length ? ': ' + v : ''));
  // Pintar: con el dibujo encogido, «Agrandar» no tapa los colores de la bandeja
  await p.ir('rosetas.html#e/malaga/colorear'); await p.evaluate(() => document.querySelector('#dib path.cara').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(200); await p.evaluate(() => scrollTo(0, 500)); await p.waitForTimeout(600);
  const tapa = await p.evaluate(() => { const e = document.querySelector('.lienzo.encogido .enc-b'); if (!e || !document.querySelector('#bandeja').offsetHeight) return 'sin encoger o sin bandeja'; const r = e.getBoundingClientRect(); return [...document.querySelectorAll('#bandeja-c button')].filter(x => { const q = x.getBoundingClientRect(); return q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top; }).length; });
  ok(tapa === 0, 'Pintar con el dibujo encogido: «Agrandar» no tapa ningún color de la bandeja (' + tapa + ')'); await p.screenshot({ path: process.env.CAPTURA || '/tmp/bandeja.png' });
  // Alicatados
  await p.ir('alicatados.html#e/barca/trazar'); await p.click('#dots [data-step="3"]'); await p.waitForTimeout(300); await p.click('#ll-on'); await p.waitForTimeout(100); ok(/Línea 1 de 4/.test(await p.textContent('#ll-txt')), 'Barca, paso 3: cuatro líneas, de una en una');
  ok(await p.evaluate(() => [...document.querySelectorAll('#tzsvg .actual line')].filter(x => x.style.visibility !== 'hidden').length) === 1, '…y solo se ve la primera'); await p.click('#ll-on'); ok(await p.evaluate(() => [...document.querySelectorAll('#tzsvg .actual line')].every(x => x.style.visibility !== 'hidden')), 'Al quitarlo, se ven todas');
  // Cómo hacer la red: la medida, la misma que la de «Tu papel»
  for (const id of ['lazo8', 'zaguan', 'toledanos', 'cenador6', 'munecas17', 'cubos', 'alargadas', 'alfardones', 'octogonos', 'zaguan2', 'barca']) {
    await p.ir(`alicatados.html#e/${id}/proyecto`, 500); await p.evaluate(() => { const i = document.querySelector('#pv'); i.value = 9; i.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(150);
    await p.ir(`alicatados.html#e/${id}/trazar`, 400); await p.click('#dots [data-step="1"]'); await p.waitForTimeout(150);
    const r = await p.evaluate(id => { const n = s => +s.replace(',', '.'), t = document.querySelector('#red-como'), u = t && n((t.querySelector('p').textContent.match(/(?:cuadros|triángulos) de ([\d,]+) cm/) || [])[1] || '0'), k = JSON.parse(localStorage.getItem('mosaicos-papel-trazar'))[id].k, P = LIBRO.PATRONES[id] || (typeof ALICATADOS !== 'undefined' && ALICATADOS[id]) || {}; return { u, k, li: t ? t.querySelectorAll('li').length : 0, med: document.querySelector('#med-paso').textContent }; }, id);
    const num = (r.med.match(/: ([\d,]+) cm/g) || []).map(x => +x.slice(2, -3).replace(',', '.')); ok(r.u > 0 && r.li >= 3 && num.some(x => [1, 2, 3, 8].some(q => Math.abs(x - r.u * q) < 0.06 * q)), `${id}: la red, con cuadros o triángulos de ${r.u} cm (en «Tu papel»: ${num.join(' · ')})`);
  }
  ok(!(await p.evaluate(() => /undefined|NaN/.test(document.querySelector('#etapa').innerText))), 'Sin «undefined» ni «NaN»');
  // Inglés
  p = await pagina(390, 844, true, { locale: 'en-US' }); await p.ir('alicatados.html#e/toledanos/trazar'); await p.click('#dots [data-step="1"]'); await p.waitForTimeout(300); ok(/How to draw the grid/.test(await p.textContent('#red-como')) && !/[¿áéíóúñ]/.test(await p.textContent('#red-como')), 'La red, también en inglés');
  await p.ir('alicatados.html#e/toledanos/proyecto'); ok(/white paper · ink line · 2\.0 cm margin/.test(await p.textContent('#aj-emp-r')), '«Adjust», en inglés: ' + await p.textContent('#aj-emp-r'));
  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3) : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
