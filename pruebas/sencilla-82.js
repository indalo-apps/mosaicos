// 8.2 · Lo del análisis de mejoras de la 8.1 (pantallas sencillas). Esta prueba mira que
//  · «Siguiente» deja hecho cada paso, no hay casilla «Hecho», «Más» pone o quita la marca y pintar no da Pintar por hecho
//  · Pintar: la bandeja lleva el nombre del color (no el de la pieza), avisa de la pieza de al lado con «Arreglar choques» y marca la tocada
//  · Trazar: el dibujo es más grande, «Pantalla completa» está junto a él y lleva la instrucción y la medida; línea a línea dice qué línea es
//  · la medida de la pieza es la misma en Empezar y en Trazar; un solo botón verde; «Descargas» lleva a su sitio
//  · Empezar: «Ajustar» por apartados; portada entera; «Por familias» y «Mapa» en el buscador; borrar y deshacer en «Mis dibujos»
// Uso: node pruebas/con-servidor.js pruebas/sencilla-82.js
const { chromium } = require('playwright'), fs = require('fs');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const URL0 = process.env.BASE || 'http://127.0.0.1:8080/'; let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), errs = [];
  const pagina = async (w, h, mas = {}) => { const c = await b.newContext(Object.assign({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: true, serviceWorkers: 'block', locale: 'es-ES', reducedMotion: 'reduce' }, mas)), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.ir = async (u, t = 900) => { await p.goto('about:blank'); await p.goto(URL0 + u); await p.waitForTimeout(t); }; return p; };
  const axe = async (p, donde) => { await p.waitForTimeout(400); await p.addScriptTag({ content: AXE }); const r = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] }).then(r => r.violations.map(v => v.id + ': ' + v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')))); ok(!r.length, `axe en ${donde}${r.length ? ': ' + r.join(' | ') : ''}`); };
  const marcas = p => p.$$eval('.etapas .n', L => L.map(e => e.textContent).join(''));
  const mas = async (p, re) => { await p.click('#v8-mas'); await p.waitForSelector('#dlg-mas'); const n = await p.$$eval('#dlg-mas [data-mas]', (L, t) => L.findIndex(e => new RegExp(t).test(e.textContent)), re); if (n < 0) { await p.keyboard.press('Escape'); return false; } await p.click(`#dlg-mas [data-mas="${n}"]`); await p.waitForTimeout(500); return true; };
  const A = 'alicatados.html#e/arrayanes', p = await pagina(1180, 820);

  // ---------- 1 · El camino marca los pasos ----------
  await p.ir(A + '/proyecto'); ok(!(await p.isVisible('.pie-hecho')), 'El pie no lleva la casilla «Hecho»');
  await p.click('[data-n="2"]'); await p.waitForTimeout(400); const lado = (await p.innerText('[data-n="2"] small')).replace(/ cm/, '');
  const ap = await p.evaluate(() => { document.getElementById('aj-emp').open = true; return { n: document.querySelectorAll('#aj-emp .v8-ap').length, largo: document.documentElement.scrollHeight / innerHeight, fuera: [...document.querySelectorAll('#aj-emp > *')].filter(e => !/SUMMARY|DETAILS|SECTION/.test(e.tagName)).length }; });
  ok(ap.n >= 4 && !ap.fuera && ap.largo < 2.6, `Empezar › «Ajustar»: ${ap.n} apartados plegados, ${ap.largo.toFixed(1)} pantallas (antes 3,2)`);
  ok(await p.isVisible('#v8-rep-t') && !(await p.isVisible('#rep-ancho')), 'Empezar dice en qué se diferencian «2 × 2» y «Llenar el papel», y «Piezas a lo ancho» está en «Ajustar»');
  await p.click('#pie-sig'); await p.waitForTimeout(700); ok(await marcas(p) === '✓234', '«Empezar a trazar» deja Empezar hecho');
  const antes = await p.evaluate(() => document.querySelector('#tzsvg svg').getBoundingClientRect().height);
  await p.click('#sig'); await p.waitForTimeout(700);

  // ---------- 2 · Trazar ----------
  const g = await p.evaluate(() => { const s = document.querySelector('#tzsvg svg').getBoundingClientRect(), lz = document.getElementById('lz').getBoundingClientRect(), pie = document.getElementById('pie-etapa').getBoundingClientRect(), t = document.getElementById('tz-taller').getBoundingClientRect(); return { h: s.height, cabe: lz.bottom <= pie.top + 1, boton: t.bottom <= pie.top && t.top > lz.top && t.width > 80 }; });
  ok(g.h >= 490 && g.cabe, `Trazar, iPad apaisado: el dibujo mide ${Math.round(g.h)} px de alto (antes 433) y cabe encima del pie`);
  ok(g.boton, '«Pantalla completa» está junto al dibujo, a la vista');
  ok((await p.innerText('#med-paso')).includes(lado), `La pieza mide lo mismo en Empezar y en Trazar (${lado} cm)`);
  ok(await p.evaluate(() => document.querySelector('#med-paso').closest('section[aria-labelledby="steph"]') !== null), 'Las medidas del paso van dentro del paso');
  const verdes = () => p.evaluate(() => { const v = getComputedStyle(document.documentElement).getPropertyValue('--accent'), d = document.createElement('i'); d.style.color = v; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return [...document.querySelectorAll('#sig, #pie-sig')].filter(e => e.checkVisibility() && getComputedStyle(e).backgroundColor === c).map(e => e.id).join(); });
  ok(await verdes() === 'sig', 'Con pasos por delante, solo es verde «Siguiente ›»');
  await p.click('#ll-on'); await p.waitForTimeout(200); const T = []; for (let i = 0; i < 4; i++) { T.push(await p.innerText('#ll-txt')); await p.click('#sig'); await p.waitForTimeout(120); }
  ok(/circunferencia de 4,3 cm de radio, desde el centro/.test(T[0]) && /recta horizontal, por el centro/.test(T[1]) && /arco de 4,3 cm de radio; pincha a la derecha/.test(T[3]), 'Línea a línea dice qué línea toca · ' + T[3]);
  await p.click('#tz-taller'); await p.waitForTimeout(400);
  ok(/^Línea \d de 7: /.test(await p.innerText('.tt-inst')) && /4,3 cm/.test(await p.innerText('.tt-med')) && /línea siguiente/.test(await p.innerText('.tt-ayuda')), 'La pantalla completa lleva la instrucción, la medida y «pasar a la línea siguiente»');
  await axe(p, 'la pantalla completa'); await p.click('.tt-x'); await p.click('#ll-on');
  await p.click('[data-step="7"]'); await p.waitForTimeout(300); ok(/De un centro al siguiente: 7,4 cm, en seis direcciones/.test(await p.innerText('#med-paso')) && /2 módulos/.test(await p.innerText('#med-paso')), 'Repetir el módulo: a qué distancia va el centro siguiente y cuántos módulos tiene la pieza');
  await p.click('[data-step="8"]'); await p.waitForTimeout(300); ok(await verdes() === 'pie-sig', 'En el último paso solo queda el botón verde del pie'); await axe(p, 'el último paso de Trazar');
  await p.click('#pie-sig'); await p.waitForTimeout(700); ok(await marcas(p) === '✓✓34', '«Siguiente: Pasar al papel» deja Trazar hecho');
  ok(await mas(p, 'Marcar este paso como hecho') && await marcas(p) === '✓✓✓4' && await mas(p, 'Quitar la marca') && await marcas(p) === '✓✓34', '«Más» pone y quita la marca de hecho');

  // ---------- 3 · Pintar ----------
  await p.click('#pie-sig'); await p.waitForTimeout(900); ok(await marcas(p) === '✓✓✓4', '«Siguiente: Pintar» deja Pasar al papel hecho');
  ok(await p.isVisible('#ver-con') && await p.isVisible('#v8-acu'), 'Yesería: sale «Contraste»; y Pintar lleva a la vista «Pintarlo con acuarela»');
  await p.click('#paletas button[data-p]:has-text("Como en la Alhambra")'); await p.waitForTimeout(400);
  ok(!(await p.isVisible('#ver-con')) && !/Empieza con los colores/.test(await p.innerText('main')), 'Con otra paleta se van «Contraste» y el consejo de los primeros colores');
  const pt = await p.evaluate(() => { const r = [...document.querySelectorAll('#dib .cara[data-i]')].map(e => e.getBoundingClientRect()).filter(r => r.width > 55 && r.top > 250 && r.bottom < 700)[0]; return [r.x + r.width / 2, r.y + r.height / 2]; });
  await p.mouse.click(...pt); await p.waitForTimeout(600);
  const nom = await p.$$eval('#bandeja-c .bc-n', L => L.map(e => e.textContent)); ok(nom.join() === 'Melado,Verde azulado,Azul cobalto,Tinta negra' && await p.isVisible('#bandeja-c .bc-n'), 'La bandeja lleva el nombre de cada color · ' + nom.join(', '));
  ok(await p.$$eval('#dib .cont-sel > *', L => L.length) === 2, 'La pieza tocada lleva un contorno grueso por encima de todo');
  await p.click('#bandeja-c button:nth-child(3)'); await p.waitForTimeout(700);
  const av = await p.evaluate(() => { const r = document.getElementById('bandeja-arr').getBoundingClientRect(), c = [...document.querySelectorAll('#bandeja-c button')].map(x => x.getBoundingClientRect().bottom), pie = document.getElementById('pie-etapa').getBoundingClientRect(); return { t: document.getElementById('bandeja-avt').textContent, ve: r.height > 40 && r.bottom < pie.top && Math.max(...c) <= pie.top }; });
  ok(/^Ojo: al lado hay otra pieza del mismo color \(Azul cobalto\)/.test(av.t) && av.ve, 'Dos piezas juntas del mismo color: el aviso y «Arreglar choques» se ven, encima del pie'); await axe(p, 'Pintar con el aviso');
  await p.click('#bandeja-arr'); await p.waitForTimeout(400); ok(!(await p.isVisible('#bandeja-arr')), '«Arreglar choques» lo arregla');
  ok(await marcas(p) === '✓✓✓4', 'Pintar no se da por hecho sin «Terminado»'); await p.click('#v8-acu'); await p.waitForTimeout(400); ok(/Acuarela/.test(await p.innerText('#v8-fuera-t')) && await p.isVisible('#tarj-mezcla'), '«Pintarlo con acuarela» abre la mezcla y el pincel');

  // ---------- 4 · Descargas (el salto se lo comía un comentario) ----------
  for (const [n, h, sel] of [['Plantilla a tamaño real', 'papel', '#pdf'], ['SVG para Design Space', 'cricut', '#cri-svg'], ['Plantillas de estarcido', 'obra', '#est-tarj']]) { await p.ir(A + '/trazar'); await mas(p, '^Descargas'); await p.click(`#dlg-desc button:has-text("${n}")`); await p.waitForTimeout(1200); ok(p.url().endsWith('/' + h) && await p.isVisible(sel), `Descargas › «${n}» lleva a su sitio`); }

  // ---------- 5 · Portada, buscador, Estrellas y «Mis dibujos» ----------
  await p.ir('index.html', 1300); ok(await p.evaluate(() => { const n = document.getElementById('barra-inf').getBoundingClientRect().top; return [...document.querySelectorAll('.monu')].every(e => e.getBoundingClientRect().bottom <= n); }), 'Portada, iPad apaisado: las cuatro colecciones se ven enteras');
  await p.ir('index.html#herramientas'); ok(!(await p.$('#v-herramientas a[href="#familias"]')), 'Herramientas ya no lleva las maneras de buscar');
  await p.ir('index.html#buscar'); ok(await p.isVisible('#bus-otras a[href="#familias"]') && await p.isVisible('#bus-otras a[href="#lugares"]'), 'El buscador lleva «Por familias» y «Mapa de lugares»'); await axe(p, 'el buscador');
  await p.fill('#bus-q', 'fez'); await p.waitForTimeout(200); ok(!(await p.isVisible('#bus-otras')), '…y se apartan al escribir');
  await p.ir('index.html#familias'); ok(/Buscar un patrón/.test(await p.innerText('.cab-top')), 'De «Por familias» se vuelve al buscador');
  await p.ir('index.html#alhambra'); ok(await p.evaluate(() => getComputedStyle(document.querySelector('.pat b')).hyphens === 'manual'), 'Los nombres de las tarjetas no se parten con guion');
  await p.ir('estrellas.html'); ok(/Estrellas de Eric Broug/.test(await p.innerText('main h1')) && /Estrellas sueltas/.test(await p.innerText('.libros-sel')), 'Estrellas: título y pestaña con nombres distintos');
  await p.ir('index.html#mis'); const lista = () => p.$$eval('#lista-mis li', L => L.length), n0 = await lista(), guard = () => p.evaluate(() => localStorage.getItem('alicatados-v1')), g0 = await guard();
  await p.click('.mis-x'); ok(await lista() === n0 && /Toca otra vez/.test(await p.innerText('.mis-x')), '«Mis dibujos»: borrar pide un segundo toque');
  await p.click('.mis-x'); await p.waitForTimeout(400); ok(await p.isVisible('#mis-des') && !/"arrayanes"/.test(await guard() || ''), '…borra el dibujo'); await axe(p, '«Mis dibujos» con «Deshacer»');
  await p.click('#mis-des'); await p.waitForTimeout(400); ok(await lista() === n0 && await guard() === g0, '…y «Deshacer» lo devuelve tal como estaba'); await p.context().close();

  // ---------- 6 · Calcar en la pantalla: los botones no tapan el dibujo si cabe ----------
  { const q = await pagina(1366, 1024); await q.ir(A + '/proyecto'); await q.click('[data-n="2"]'); await q.waitForTimeout(300); await q.ir(A + '/papel'); await q.click('#cc-luz, .cc-luz button'); await q.waitForTimeout(400); await q.click('#ml-ok'); await q.waitForTimeout(400);
    const y = () => q.evaluate(() => ({ y: document.querySelector('#ml-hoja').getBoundingClientRect().top, b: document.querySelector('#ml-barra').getBoundingClientRect().bottom, uno: document.querySelector('#ml-mover').hidden })), a = await y(); await q.click('#ml-bloq'); const d = await y();
    ok(!a.uno || a.y >= a.b && d.y === a.y, 'Calcar en la pantalla: el dibujo empieza debajo de los botones y no se mueve al bloquear'); await q.context().close(); }

  // ---------- 7 · Un dibujo pintado con la 8.1 conserva su ✓; iPad vertical, iPhone, oscuro e inglés ----------
  { const q = await pagina(820, 1180); await q.ir('index.html'); await q.evaluate(() => localStorage.setItem('alicatados-v1', JSON.stringify({ p: { arrayanes: { colores: { 0: '#2f4fa3' }, carasV2: true, deMosaicos: true } } }))); await q.ir(A + '/colorear'); ok((await marcas(q)).endsWith('✓'), 'Lo pintado con la 8.1 conserva el ✓ de Pintar');
    await q.ir(A + '/trazar'); await q.click('#sig'); await q.waitForTimeout(700); const h = await q.evaluate(() => document.querySelector('#tzsvg svg').getBoundingClientRect().height); ok(h > 500, `Trazar, iPad vertical: el dibujo mide ${Math.round(h)} px (antes 283)`); await q.context().close(); }
  { const q = await pagina(390, 844); for (const e of ['proyecto', 'trazar', 'colorear']) { await q.ir(A + '/' + e); if (e === 'trazar') await q.click('#sig'); ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'iPhone · ' + e + ': nada se sale'); await axe(q, 'iPhone · ' + e); } await q.context().close(); }
  { const q = await pagina(1180, 820, { colorScheme: 'dark' }); for (const e of ['proyecto', 'trazar', 'colorear']) { await q.ir(A + '/' + e); if (e === 'trazar') await q.click('#sig'); if (e === 'proyecto') await q.click('#aj-emp > summary'); await axe(q, 'oscuro · ' + e); } await q.context().close(); }
  { const q = await pagina(1180, 820, { locale: 'en-US' }); await q.ir(A + '/proyecto'); await q.evaluate(() => localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: 'en' }))); let F = [];
    for (const u of [A + '/proyecto', A + '/trazar', A + '/colorear', 'estrellas.html', 'rosetas.html']) { await q.ir(u, 1400); if (/trazar/.test(u)) { await q.click('#sig'); await q.click('#ll-on'); await q.waitForTimeout(300); ok(/circle with a 4?\d*\.?\d* cm radius|circle/.test(await q.innerText('#ll-txt')), 'En inglés, la línea: ' + await q.innerText('#ll-txt')); } F = F.concat(await q.evaluate(() => [...INGLES.faltan].map(f => f.slice(0, 70)))); }
    ok(!F.length, 'En inglés no queda nada sin traducir' + (F.length ? ': ' + F.join(' | ') : '')); await q.context().close(); }
  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + [...new Set(errs)].join(' | ') : ''));
  await b.close(); console.log(mal ? `\n${mal} fallos` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
