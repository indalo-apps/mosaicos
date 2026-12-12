// 3.99 · Teselar › Por qué así › «Las piezas y sus nombres»: en los alicatados, tocar una pieza (o su nombre) marca todas
// las de ese tipo y dice cómo se llama, cuántas hay y, si es un término del glosario, su definición. En Estrellas y Rosetas no sale.
// Uso: node pruebas/con-servidor.js pruebas/piezas-nombres.js
const { chromium } = require('playwright'), path = require('path');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const IDS = ['lazo8', 'zaguan', 'toledanos', 'cenador6', 'munecas17', 'cubos', 'alargadas', 'alfardones', 'octogonos', 'zaguan2', 'felipe', 'barca', 'arrayanes', 'taca', 'reyes28', 'reyes29', 'jambas31', 'damas36', 'damas37', 'mexuar'];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const abrir = async (ancho, extra) => { const ctx = await b.newContext(Object.assign({ viewport: { width: ancho, height: 844 }, locale: 'es-ES', hasTouch: true, isMobile: true }, extra || {})); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); return p; };
  const ir = async (p, u, ms = 1100) => { await p.goto(U + u); await p.waitForTimeout(ms); };
  const aPorque = async p => { await p.evaluate(() => { const t = [...document.querySelectorAll('.pp-pest [role=tab]')].find(x => /Por qué así|Why this way/.test(x.textContent)); if (t) t.click(); }); await p.waitForTimeout(300); };
  const p = await abrir(390);
  // Todos los alicatados: la tarjeta sale, cada nombre marca piezas y toda pieza del dibujo tiene nombre
  let sin = [], con = 0;
  for (const id of IDS) {
    await ir(p, `alicatados.html#e/${id}/teselar`, 900); await aPorque(p);
    const r = await p.evaluate(() => {
      const s = document.getElementById('tarj-piezas'); if (!s) return null;
      const B = [...s.querySelectorAll('.pz-nombres button')], P = [...s.querySelectorAll('#pz-dib path')], vacios = [];
      for (const x of B) { x.click(); if (!s.querySelector('#pz-dib path.es') || x.getAttribute('aria-pressed') !== 'true' || !s.querySelector('#pz-info b').textContent.trim()) vacios.push(x.textContent); }
      const G = new Set(B.map(x => x.dataset.g));
      return { n: B.length, piezas: P.length, vacios, huerf: P.filter(q => !G.has(q.dataset.g)).length, visible: !!s.offsetParent, pulsados: B.filter(x => x.getAttribute('aria-pressed') === 'true').length };
    });
    if (!r) { sin.push(id); continue; }
    con++;
    if (!(r.visible && r.n >= 2 && r.piezas >= r.n && !r.vacios.length && !r.huerf && r.pulsados === 1)) ok(false, `${id}: ${JSON.stringify(r)}`);
  }
  ok(con >= 17, `La tarjeta sale en ${con} de ${IDS.length} alicatados, y en todos cada nombre marca piezas y cada pieza tiene nombre (sin tarjeta, por tener un solo tipo de pieza: ${sin.join(', ') || 'ninguno'})`);
  // Tocar una pieza del dibujo: nombre, cuenta y definición del glosario
  await ir(p, 'alicatados.html#e/arrayanes/teselar'); await aPorque(p);
  const antes = await p.evaluate(() => document.getElementById('pz-info').innerText);
  ok(/Aún no has elegido/.test(antes), 'Al entrar no hay ninguna pieza elegida');
  // Arrayanes: su zafate es un pentágono, y ahí no va la definición general (dice «hexagonal»)
  await p.evaluate(() => [...document.querySelectorAll('.pz-nombres button')].find(x => /zafate/i.test(x.textContent)).click());
  ok(await p.evaluate(() => /Zafate \(pentágono\)/.test(document.getElementById('pz-info').innerText) && !/hexagonal/.test(document.getElementById('pz-info').innerText)), 'Arrayanes: el zafate en pentágono no lleva la definición de «pieza hexagonal»');
  await ir(p, 'alicatados.html#e/reyes29/teselar'); await aPorque(p);
  const g = await p.evaluate(() => { const B = [...document.querySelectorAll('.pz-nombres button')].find(x => /zafate/i.test(x.textContent)); return B && B.dataset.g; });
  ok(g != null, 'Reyes 29 tiene zafates');
  await p.evaluate(g => document.querySelector(`#pz-dib path[data-g="${g}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })), g); await p.waitForTimeout(200);
  const tras = await p.evaluate(() => ({ t: document.getElementById('pz-info').innerText, es: document.querySelectorAll('#pz-dib path.es').length, pr: [...document.querySelectorAll('.pz-nombres button[aria-pressed="true"]')].map(x => x.textContent), ant: getComputedStyle(document.querySelector('.pz-nombres button[aria-pressed="true"]'), '::before').content, bw: getComputedStyle(document.querySelector('.pz-nombres button[aria-pressed="true"]')).borderTopWidth }));
  ok(/zafate/i.test(tras.t) && /\d+ en cada trozo que se repite/.test(tras.t) && /pieza hexagonal que rodea al sino/.test(tras.t), `Tocar un zafate dice su nombre, cuántos hay y la definición (${tras.t.replace(/\n/g, ' | ')})`);
  ok(tras.es > 1 && tras.pr.length === 1 && /zafate/i.test(tras.pr[0]), `Se marcan todas las piezas de ese tipo (${tras.es}) y su nombre queda elegido`);
  ok(/✓/.test(tras.ant) && parseFloat(tras.bw) >= 3, 'El nombre elegido lleva ✓ y borde grueso (no solo color)');
  // La pieza elegida se distingue por claridad: oscura sobre claras
  const lum = await p.evaluate(() => { const L = c => { const m = c.match(/\d+/g).map(Number); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; }; return { es: L(getComputedStyle(document.querySelector('#pz-dib path.es')).fill), no: L(getComputedStyle(document.querySelector('#pz-dib path:not(.es)')).fill) }; });
  ok(lum.no - lum.es > 0.6, `La pieza elegida es mucho más oscura que las demás (${lum.es.toFixed(2)} frente a ${lum.no.toFixed(2)})`);
  // Móvil: botones de 44 px, nada se sale, también a 320 px y con letra muy grande
  for (const ancho of [390, 320]) {
    const q = ancho === 390 ? p : await abrir(320);
    if (ancho === 320) { await ir(q, 'alicatados.html#e/jambas31/teselar'); await aPorque(q); }
    const m = await q.evaluate(() => { const s = document.getElementById('tarj-piezas'), B = [...s.querySelectorAll('.pz-nombres button')].map(x => x.getBoundingClientRect()); return { h: Math.min(...B.map(r => r.height)), der: Math.max(...B.map(r => r.right), s.querySelector('#pz-dib').getBoundingClientRect().right), w: innerWidth, sw: document.documentElement.scrollWidth }; });
    ok(m.h >= 44 && m.der <= m.w + 0.5 && m.sw <= m.w + 1, `${ancho} px: nombres de 44 px o más y nada se sale por la derecha (${Math.round(m.h)} px, ${Math.round(m.der)} de ${m.w})`);
  }
  // Estrellas y Rosetas no tienen nombres de piezas: no sale la tarjeta ni se rompe la pestaña
  for (const u of ['estrellas.html#e/cordoba/teselar', 'rosetas.html#e/malaga/teselar']) {
    await ir(p, u); await aPorque(p);
    const r = await p.evaluate(() => ({ pz: !!document.getElementById('tarj-piezas'), por: !!(document.getElementById('tarj-porque') || {}).offsetParent }));
    ok(!r.pz && r.por, `${u.split('.')[0]}: sin tarjeta de piezas y «¿Por qué así?» sigue a la vista`);
  }
  // axe, en claro y oscuro
  for (const esquema of ['light', 'dark']) {
    const q = await abrir(390, { colorScheme: esquema }); await ir(q, 'alicatados.html#e/arrayanes/teselar'); await aPorque(q);
    await q.evaluate(() => document.querySelector('.pz-nombres button').click());
    await q.addScriptTag({ path: path.join(__dirname, '..', 'node_modules', 'axe-core', 'axe.min.js') });
    const ax = await q.evaluate(() => axe.run(document.getElementById('tarj-piezas'), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] }).then(r => r.violations.map(v => v.id + ': ' + v.nodes.length)));
    ok(!ax.length, `axe sin avisos en ${esquema === 'light' ? 'claro' : 'oscuro'} ${ax.join(' | ')}`);
  }
  // En inglés: todo traducido
  const en = await abrir(390, { locale: 'en-US' });
  await en.goto(U + 'alicatados.html'); await en.evaluate(() => { try { localStorage.setItem('mosaicos-idioma', 'en'); } catch (e) { } });
  await ir(en, 'alicatados.html?lang=en#e/arrayanes/teselar'); await aPorque(en);
  const hayEn = await en.evaluate(() => typeof INGLES !== 'undefined' && !!INGLES);
  if (hayEn) {
    await en.evaluate(() => [...document.querySelectorAll('.pz-nombres button')].forEach(x => x.click())); await en.waitForTimeout(300);
    const r = await en.evaluate(() => ({ t: document.getElementById('tarj-piezas').innerText, f: [...INGLES.faltan] }));
    ok(/The pieces and their names/.test(r.t) && /in each repeating portion/.test(r.t) && !/Toca una pieza|trozo que se repite|Las piezas/.test(r.t), 'Inglés: la tarjeta sale traducida');
    const f = r.f.filter(x => /pieza|nombre|trozo|rueda de lazo|alicer/i.test(x)); ok(!f.length, `Inglés: ningún texto de la tarjeta sin traducir ${f.join(' | ')}`);
  } else ok(false, 'No se ha podido poner la app en inglés para la prueba');
  ok(!errs.length, `Sin errores de JavaScript ${errs.slice(0, 3).join(' | ')}`);
  await b.close(); process.exit(mal ? 1 : 0);
})();
