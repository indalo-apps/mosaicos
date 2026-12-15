// 3.54 · (1) El objetivo de Trazar en el Alcázar y la Alhambra tiene «Mosaico / Módulo»; el módulo sale grande y con su contorno a rayas.
//        (2) En Estrellas y Rosetas la barra de etapas está a la misma altura en Trazar y en las demás etapas (la presentación va debajo).
//        (3) El «por qué» de las redes explica la regla completa: n puntas caben en una red si n es múltiplo de 2, 3, 4 o 6.
// Uso: node pruebas/con-servidor.js pruebas/modulo-etapas.js
const { chromium } = require('playwright');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  for (const loc of ['es-ES', 'en-GB']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: loc }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push(e.message));
    const en = loc === 'en-GB';
    for (const id of ['zaguan', 'lazo8', 'octogonos']) {
      await p.goto(U + 'index.html#a/' + id + '/trazar'); await p.waitForTimeout(1200);
      const hay = await p.evaluate(() => { const g = document.getElementById('vista-obj'); return !!g && !g.hidden && g.querySelectorAll('button').length === 2; });
      ok(hay, `${loc} ${id}: el objetivo tiene «Mosaico / Módulo»`);
      const antes = await p.evaluate(() => document.querySelector('#tzsvg svg').getAttribute('viewBox'));
      await p.click('[data-vo=modulo]'); await p.waitForTimeout(500);
      const d = await p.evaluate(() => { const s = document.querySelector('#tzsvg svg'), r = [...s.querySelectorAll('rect')].find(x => x.getAttribute('stroke-dasharray')); return { vb: s.getAttribute('viewBox'), borde: !!r, pres: document.querySelector('[data-vo=modulo]').getAttribute('aria-pressed'), txt: document.getElementById('stept').textContent }; });
      ok(d.vb !== antes && d.borde && d.pres === 'true', `${loc} ${id}: «Módulo» cambia la vista y dibuja el contorno a rayas`);
      ok(en ? /module/i.test(d.txt) : /módulo/i.test(d.txt), `${loc} ${id}: el texto del objetivo habla del módulo (${d.txt.slice(0, 40)}…)`);
      await p.click('[data-vo=mosaico]'); await p.waitForTimeout(400);
      ok(await p.evaluate(() => document.querySelector('#tzsvg svg').getAttribute('viewBox')) === antes, `${loc} ${id}: «Mosaico» vuelve a la vista de antes`);
      await p.click(await p.$('#next') ? '#next' : '#sig'); await p.waitForTimeout(500);   // 5.0: el Zaguán se traza en el motor común (#sig)
      ok(await p.evaluate(() => document.getElementById('vista-obj').hidden), `${loc} ${id}: fuera del objetivo los botones se esconden`);
    }
    await ctx.close();
  }
  // (2) La barra de etapas no baja en Trazar
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES' }), p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));
  for (const [pg, base, otras] of [['estrellas.html', 'fez', ['papel', 'colorear', 'obra']], ['rosetas.html', 'thatta', ['papel', 'teselar', 'colorear', 'obra']]]) {
    const y = async e => { await p.goto(U + pg + '#e/' + base + '/' + e); await p.waitForTimeout(900); return p.evaluate(() => Math.round(document.querySelector('.etapas[role=tablist]').getBoundingClientRect().top + scrollY)); };
    const yT = await y('trazar'); let igual = true; for (const e of otras) igual = igual && Math.abs((await y(e)) - yT) <= 1;
    ok(igual, `${pg.split('.')[0]}: la barra de etapas queda a la misma altura en Trazar y en las demás (${yT} px)`);
    await p.goto(U + pg + '#e/' + base + '/trazar'); await p.waitForTimeout(900);
    ok(await p.evaluate(() => { const t = document.querySelector('.etapas[role=tablist]'), i = document.querySelector('.intro'); return !!i && !!(t.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_FOLLOWING); }), `${pg.split('.')[0]}: la presentación del dibujo va debajo de las etapas`);
  }
  // (3) El porqué de las redes
  const F = require('../src/patrones/familias.js');
  global.GEO = require('../src/dibujo/geometria.js');
  const T = F.textos(false).porque, TE = F.textos(true).porque;
  ok(/múltiplo de alguno de esos órdenes/.test(T.f10) && /múltiplo de 4/.test(T.f8) && /múltiplo de 6/.test(T.f6), 'El porqué de f8, f6 y f10 lleva la regla «múltiplo del orden de giro de la red»');
  ok(!/admite giros de 5, 10 o 7/.test(T.f10 + T.f8 + T.f6), 'Ya no se dice que el 8 y el 12 sean giros admitidos sin explicar');
  ok(/multiple of one of those orders/.test(TE.f10) && /multiple of 4/.test(TE.f8) && /multiple of 6/.test(TE.f6), 'Lo mismo en inglés');
  // Cada frase nueva está traducida en el diccionario
  const D = require('fs').readFileSync(require('path').join(__dirname, '../src/patrones/ingles-textos.js'), 'utf8');
  for (const k of ['Una estrella de n puntas solo cabe en una red si n es múltiplo de alguno de esos órdenes.', 'Como # es múltiplo de #, el giro de un cuarto de vuelta de la red también es un giro de la estrella.', 'Las estrellas de # puntas, que son múltiplo de # pero no de #, solo repiten el giro de un tercio de vuelta.'])
    ok(D.includes('"' + k + '"'), `Traducida: «${k.slice(0, 50)}…»`);
  ok(!errs.length, 'Sin errores de la página' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  console.log(mal ? `\n${mal} mal` : '\nTodo bien');
  process.exit(mal ? 1 : 0);
})();
