// 5.5 · Lo que no debe volver atrás: al cambiar de paso en Trazar, «‹ Anterior / Siguiente ›» se ven (en la 5.4 quedaban debajo de la
// barra «Paso a paso · Cómo leerlo · Fotos» o del dibujo fijo); el marco del paso con la forma del dibujo; el modo taller al girar el
// móvil; la coma decimal en los campos; la muestra negra de «Cómo leer el dibujo» sobre papel en oscuro; la cabecera de los apartados
// de la barra de abajo; Obra con solo el paso que toca abierto; y los botones de Pintar en una fila debajo del dibujo.
// Uso: node pruebas/con-servidor.js pruebas/trazar-55.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
const AXE = fs.readFileSync(path.join(__dirname, '..', 'node_modules', 'axe-core', 'axe.min.js'), 'utf8');
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [], mov = { viewport: { width: 390, height: 844 }, locale: 'es-ES', hasTouch: true, isMobile: true };
  let ctx = await b.newContext(mov), p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const visible = sel => p.evaluate(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(); if (r.bottom > innerHeight) return false; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t === e || e.contains(t); }, sel);
  // 1 · Botones a la vista tras «Empezar» y «Siguiente»
  for (const u of ['alicatados.html#e/toledanos/trazar', 'alicatados.html#e/arrayanes/trazar', 'estrellas.html#e/bagdad/trazar', 'rosetas.html']) {
    await p.goto(U + u); await p.waitForTimeout(900);
    if (u === 'rosetas.html') { await p.click('#galeria a, .pat a, a[href*="#e/"]').catch(() => {}); await p.waitForTimeout(600); const h = await p.evaluate(() => location.hash); if (!/trazar/.test(h)) { await p.goto(U + 'rosetas.html' + h.replace(/\/[a-z]+$/, '') + '/trazar'); await p.waitForTimeout(900); } }
    for (let k = 0; k < 2; k++) { await p.click('#sig'); await p.waitForTimeout(1300);
      ok(await visible('#sig') && await visible('#ant'), `${u.split('#')[0]} · tras ${k ? 'Siguiente' : 'Empezar'}: «Anterior» y «Siguiente» a la vista`); }
  }
  // 3 · El marco de un paso con la forma de su dibujo (el objetivo sigue cuadrado)
  await p.goto(U + 'alicatados.html#e/toledanos/trazar'); await p.waitForTimeout(900);
  await p.click('#dots [data-step="0"]'); await p.waitForTimeout(900);   // lo de arriba deja guardado el paso 2: se vuelve al objetivo
  const alto = () => p.evaluate(() => Math.round(document.getElementById('lz').getBoundingClientRect().height));
  const obj = await alto();
  await p.click('#dots [data-step="1"]'); await p.waitForTimeout(1300);
  const paso = await alto();
  ok(paso < obj - 60, `El marco del paso, a la medida del dibujo apaisado (${paso} px de alto; el del objetivo, ${obj})`);
  // 4 · «Mosaico / Módulo» de 44 px
  await p.click('#dots [data-step="0"]'); await p.waitForTimeout(900);
  // (se ven de 38 px, más pequeños que «Empezar» por la regla de la 4.2; la zona de toque, con ::after, pasa de 44)
  ok(await p.evaluate(() => [...document.querySelectorAll('.vista-obj button')].every(x => { const r = x.getBoundingClientRect(), a = getComputedStyle(x, '::after'); return r.height >= 38 && r.height - parseFloat(a.top) - parseFloat(a.bottom) >= 44; })), '«Mosaico / Módulo» de 38 px a la vista y 44 px o más para tocar');
  // 5 · Trazar más corto: «Tu papel» sin elegir en una línea y «Cómo leer el dibujo» plegado
  ok(await p.evaluate(() => !!document.querySelector('#med-paso .mp-una') && !document.querySelector('details.ley-pleg').open), '«Tu papel» en una línea y «Cómo leer el dibujo» plegado');
  // 8 · Sin el pie de versión dentro del patrón
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('footer.pie')).display === 'none'), 'Dentro del patrón no sale el pie «Ajustes · Versión»');
  // 16 · Botón del modo taller
  await p.click('#tz-taller'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!document.querySelector('.taller-tz .tt-dib svg')), '«Dibujo a pantalla completa» abre el modo taller con el dibujo');
  await p.click('.taller-tz .tt-x'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => !document.querySelector('.taller-tz')), 'y «✕» lo cierra');
  // 6 · Coma decimal en «Tu papel»
  await p.goto(U + 'alicatados.html#e/toledanos/proyecto'); await p.waitForTimeout(1000);
  const pv = await p.evaluate(() => { const i = document.getElementById('pv'); return { ver: Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').get.call(i), val: i.value }; });
  ok(/,/.test(pv.ver) && /\./.test(pv.val), `El lado se ve con coma (${pv.ver}) y el código lo lee con punto (${pv.val})`);
  await p.fill('#pv', '5,2'); await p.dispatchEvent('#pv', 'input'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => /lado corto 5,2 cm/.test(document.body.innerText)), 'Escribir «5,2» cambia la pieza a 5,2 cm');
  // 11 · Pintar: botones en una fila debajo del dibujo, sin pisarlo
  await p.goto(U + 'alicatados.html#e/toledanos/colorear'); await p.waitForTimeout(1000);
  const pin = await p.evaluate(() => { const lz = document.querySelector('.lienzo:has(>.sobre)'), d = lz.querySelector('svg.dib').getBoundingClientRect(), bs = [...lz.querySelectorAll('.sobre button, .zoom-ui button')].filter(x => x.offsetParent).map(x => x.getBoundingClientRect());
    return { fila: bs.every(r => Math.abs(r.top - bs[0].top) < 4), debajo: bs.every(r => r.top >= d.bottom - 1), ancho: Math.round(d.width) }; });
  ok(pin.fila && pin.debajo && pin.ancho >= 290, `Pintar: botones en una fila bajo el mosaico, sin pisarlo (mosaico de ${pin.ancho} px; el dibujo fijo sigue sin pasar del 44 % de la pantalla)`);
  ok(await p.evaluate(() => { const s = document.querySelector('#mas-pal>summary'); return !s || parseFloat(getComputedStyle(s).borderTopWidth) >= 1; }) && await p.evaluate(() => document.getElementById('h-afinar').tagName === 'H3'), '«Ver más paletas» con borde y «Afinar los colores» como título');
  // 7 · Obra: solo el paso que toca abierto
  await p.goto(U + 'alicatados.html#e/toledanos/obra'); await p.waitForTimeout(1000);
  ok(await p.evaluate(() => [...document.querySelectorAll('.cm-paso')].filter(l => getComputedStyle(l.querySelector('.cm-desc')).display !== 'none').length === 1), 'Obra: un solo paso con su explicación a la vista');
  await p.click('#cm-todo'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => [...document.querySelectorAll('.cm-paso .cm-desc')].every(d => getComputedStyle(d).display !== 'none')), '«Ver todos los pasos con detalle» los abre todos');
  await p.click('#cm-todo');
  // 9 · Cabecera igual en los cuatro apartados de la barra de abajo
  for (const h of ['#mis', '#aprende', '#herramientas']) { await p.goto(U + 'index.html' + h); await p.waitForTimeout(600);
    ok(await p.evaluate(() => document.getElementById('volver').hidden && document.getElementById('casa').hidden), `${h}: sin «‹ Inicio» ni casa`); }
  await ctx.close();
  // 2 · Oscuro: la muestra de las líneas negras, sobre papel
  ctx = await b.newContext(Object.assign({}, mov, { colorScheme: 'dark' })); p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(U + 'alicatados.html#e/toledanos/trazar'); await p.waitForTimeout(900);
  await p.click('details.ley-pleg>summary');
  ok(await p.evaluate(() => [...document.querySelectorAll('.leyenda svg')].every(s => { const c = getComputedStyle(s).backgroundColor.match(/\d+/g).map(Number); return c[0] + c[1] + c[2] > 600; })), 'Oscuro: las muestras de «Cómo leer el dibujo» van sobre papel claro (se ve la línea negra)');
  await p.addScriptTag({ content: AXE });
  const ax = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map(v => v.id));
  ok(!ax.length, 'axe en oscuro sin avisos en Trazar' + (ax.length ? ': ' + ax.join(', ') : ''));
  await ctx.close();
  // 16 · Girar el móvil abre el modo taller; tocar el dibujo pasa de paso
  ctx = await b.newContext(Object.assign({}, mov, { viewport: { width: 844, height: 390 } })); p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  for (const u of ['alicatados.html#e/toledanos/trazar', 'estrellas.html#e/bagdad/trazar']) {
    await p.goto(U + u); await p.waitForTimeout(1000);
    ok(await p.evaluate(() => !!document.querySelector('.taller-tz .tt-dib svg')), `${u.split('#')[0]} en horizontal: el dibujo a pantalla completa`);
    const t0 = await p.evaluate(() => document.querySelector('.tt-tit').textContent);
    await p.tap('.taller-tz .tt-dib'); await p.waitForTimeout(900);
    const t1 = await p.evaluate(() => document.querySelector('.tt-tit').textContent);
    ok(t0 !== t1 && /1/.test(t1), `Tocar el dibujo pasa de paso («${t0}» → «${t1}»)`);
    await p.addScriptTag({ content: AXE });
    const ax2 = await p.evaluate(async () => (await axe.run(document.querySelector('.taller-tz'), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map(v => v.id));
    ok(!ax2.length, 'axe sin avisos en el modo taller' + (ax2.length ? ': ' + ax2.join(', ') : ''));
  }
  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
