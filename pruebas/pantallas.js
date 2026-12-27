// 3.35 · Pantallas más cortas y claras, copia de seguridad e inglés aparte (no debe volver atrás).
// Uso: node pruebas/con-servidor.js pruebas/pantallas.js     (sin «abrir-plegables»: aquí se prueba el plegado de verdad)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 700) => { await p.goto(U + u); await p.waitForTimeout(ms); };

  // 1 · Pintar en el móvil: el dibujo arriba y, debajo, las pestañas (3.40; antes, las tarjetas plegadas)
  await ir('alicatados.html#e/toledanos/colorear');
  const m = await p.evaluate(() => ({ alto: document.documentElement.scrollHeight, top: Math.round(document.getElementById('etapa').getBoundingClientRect().top + scrollY),
    pest: [...document.querySelectorAll('.pp-pest [role=tab]')].map(b => b.textContent), vis: [...document.querySelectorAll('.pp-panel')].filter(d => !d.hidden).map(d => d.id) }));
  ok(m.top <= 252, `Pintar: el dibujo empieza a ${m.top} px (antes, a 295; 3.80 sube los títulos a 25 px; 6.5: el botón «Cricut» de la ficha, límite 252)`);
  ok(m.alto < 2400, `Pintar: la página mide ${m.alto} px en el móvil (antes, casi 4.000; con las tarjetas plegadas, 2.725)`);
  ok(m.pest.join() === 'Colores,Retocar,Acuarela,Afinar' && m.vis.join() === 'pp-paletas', `Pintar en pestañas, con Paletas a la vista (${m.pest} · ${m.vis})`);
  // una sola abierta al tocar (en el Plan quedan plegadas «Al pintar con acuarela» y «Aspecto de zellige» (6.2: las fotos pasan a «Más»))
  await p.click('[data-pp="plan"]'); await p.waitForTimeout(150);
  await p.click('#etapa details.plegable summary:has-text("Al pintar con acuarela")'); await p.waitForTimeout(150);
  await p.click('#etapa details.plegable summary:has-text("Aspecto de zellige")'); await p.waitForTimeout(150);
  const ab = await p.evaluate(() => [...document.querySelectorAll('#etapa details.plegable[open]')].map(d => d.querySelector('summary').textContent.trim()));
  ok(ab.length === 1 && /Aspecto de zellige/.test(ab[0]), `Al abrir una tarjeta se cierra la otra (abiertas: ${ab})`);
  await p.click('[data-pp="paletas"]'); await p.waitForTimeout(150);
  // la invitación a la obra, al pie
  // 6.0 · Sin la invitación en cada etapa (la obra se elige en Empezar); al pie, el paso anterior, «Hecho» y el siguiente
  ok(await p.evaluate(() => { const a = document.getElementById('prog-obra'), n = document.getElementById('pie-etapa'), e = document.getElementById('etapa'); return !a && !!n && !!(e.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING) && !!n.querySelector('#pie-ant') && !!n.querySelector('#pie-hecho') && !!n.querySelector('#pie-sig'); }), 'Pie común de la etapa: Anterior, Hecho y Siguiente (sin «Hacer una obra para colgar»)');
  // con obra, la línea de progreso sigue arriba
  await p.evaluate(() => { const E = JSON.parse(localStorage.getItem('alicatados-v1')); E.p.toledanos = Object.assign(E.p.toledanos || {}, { plan: 'obra' }); localStorage.setItem('alicatados-v1', JSON.stringify(E)); });
  await p.reload(); await p.waitForTimeout(700);
  ok(await p.evaluate(() => { const a = document.getElementById('prog'), e = document.getElementById('etapa'); return /de 12 pasos/.test(a.textContent) && !!a.querySelector('[data-cm="pintar"]') && !!(e.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_PRECEDING); }), 'Con obra, los pasos de la obra (de 12) y los de Pintar, encima del dibujo (6.0)');

  // 2 · Etapas hechas con ✓ (forma, no color) y nombre para el lector de pantalla
  ok(await p.evaluate(() => { const t = document.querySelector('.etapas [data-et="proyecto"]'); return t.classList.contains('hecha') && t.querySelector('.n').textContent === '✓' && /\(hecha\)/.test(t.textContent); }), '«Tu papel» lleva ✓ cuando ya hay plan');
  ok(await p.evaluate(() => { const t = document.querySelector('.etapas [data-et="papel"]'); return !t.classList.contains('hecha') && t.querySelector('.n').textContent === '3'; }), '«Calcar», sin hacer, sigue con su número (7.0: la 3)');
  await p.evaluate(() => localStorage.setItem('mosaicos-hecho-v1', JSON.stringify({ toledanos: { t: 1 } })));
  await ir('alicatados.html#e/toledanos/trazar');   // 5.0: Trazar de los alicatados, en el motor común
  ok(await p.evaluate(() => { const t = document.querySelector('.etapas [data-et="trazar"]'); return t.classList.contains('hecha') && t.querySelector('.n').textContent === '✓'; }), 'Trazar (Mosaicos) lleva ✓ con el trazado completo');
  ok(await p.evaluate(() => document.querySelector('.etapas [data-et="proyecto"]').classList.contains('hecha')), 'y «Tu papel» también, con lo guardado en las demás etapas');
  // las etapas, cerca de arriba
  ok(await p.evaluate(() => document.querySelector('.etapas').getBoundingClientRect().top < 220 && !!document.querySelector('.intro')), 'Trazar: las etapas van arriba y el texto del libro, debajo de ellas');   // 5.0
  await ir('index.html#aprender'); ok(await p.evaluate(() => document.getElementById('cab-info').contains(document.getElementById('intro'))), 'fuera de un alicatado, la presentación vuelve a la cabecera');

  // 3 · Lista más ligera y portada con «Explorar»
  await ir('index.html#alicatados');
  ok(await p.evaluate(() => { const t = document.querySelector('#galeria .pat').innerText; return /Fácil|Media|Difícil/.test(t) && !/pasos|piezas|págs/.test(t); }), 'La tarjeta de la lista lleva la dificultad, sin páginas, pasos ni piezas');
  await ir('index.html#inicio');
  // 3.94 · La portada lleva el recorrido y las colecciones; lo demás, en la barra de abajo (Colecciones, Mis dibujos, Aprender, Herramientas)
  ok(await p.evaluate(() => { const b = document.getElementById('barra-inf'); return !b.hidden && [...b.querySelectorAll('a')].map(a => a.textContent).join() === 'Colecciones,Mis dibujos,Aprender,Herramientas' && b.querySelector('[aria-current="page"]').dataset.ap === 'inicio' && !document.querySelector('#v-inicio a[href="#utilidades"]'); }), 'Portada: barra de cuatro apartados, con Colecciones marcado');
  await p.click('#barra-inf a[href="#herramientas"]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => [...document.querySelectorAll('#v-herramientas .acceso')].length === 3 && document.querySelector('#barra-inf [aria-current="page"]').dataset.ap === 'herramientas'), 'Herramientas: Cricut, Utilidades y caja de pinturas (familias y mapa, en el buscador: 8.2)');
  await p.goto(p.url().split('#')[0] + '#buscar'); await p.waitForTimeout(400); await p.click('#bus-otras a[href="#lugares"]'); await p.waitForTimeout(400);
  ok(/#lugares$/.test(p.url()) && await p.evaluate(() => document.querySelector('#barra-inf [aria-current="page"]').dataset.ap === 'inicio' && document.getElementById('volver').getAttribute('href') === '#buscar'), 'Buscador › Mapa de lugares abre el mapa (y vuelve al buscador)');
  await p.click('#barra-inf a[href="#aprende"]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!document.querySelector('#v-aprende a[href="#aprender"]') && !!document.querySelector('#v-aprende #primera-obra')), 'Aprender: Aprender a trazar y Mi primera obra');
  await ir('index.html#c/tri-lado'); ok(await p.evaluate(() => document.getElementById('barra-inf').hidden), 'En un dibujo no sale la barra de abajo');

  // 4 · Copia de seguridad: ida y vuelta
  await ir('index.html#inicio');
  const copia = await p.evaluate(async () => { localStorage.setItem('mosaicos-mini-x', '1'); const im = await new Promise(r => { const c = document.createElement('canvas'); c.width = c.height = 8; c.toBlob(r, 'image/jpeg'); });
    await FOTOS.restaurar({ k: 'alicatados.html|toledanos|1', pag: 'alicatados.html', id: 'toledanos', nombre: 'x', etapa: 'papel', t: 1, blob: im }); return JSON.stringify(await COPIA.hacer()); });
  const C = JSON.parse(copia);
  ok(C.app === 'mosaicos' && C.datos['alicatados-v1'] && C.datos['mosaicos-hecho-v1'] && !C.datos['mosaicos-mini-x'] && C.fotos.length === 1 && /^data:image\//.test(C.fotos[0].img), 'La copia lleva los dibujos y la foto, sin miniaturas');
  await p.evaluate(async () => { localStorage.clear(); await FOTOS.borrar('alicatados.html|toledanos|1'); });
  const tmp = path.join(require('os').tmpdir(), 'mosaicos-copia-prueba.json'); fs.writeFileSync(tmp, copia);
  await p.reload(); await p.waitForTimeout(500); await p.click('#btn-ajustes'); await p.waitForTimeout(200);
  await p.setInputFiles('#aj-copia-in', tmp); await p.waitForSelector('#aj-copia-si', { state: 'visible' });
  ok(/1 foto/.test(await p.textContent('#aj-copia-msg')), 'Recuperar: dice de cuándo es la copia y cuántas fotos trae');
  await p.click('#aj-copia-si'); await p.waitForTimeout(1800);
  ok(await p.evaluate(async () => !!JSON.parse(localStorage.getItem('alicatados-v1') || '{}').p.toledanos && (await FOTOS.lista()).length === 1), 'Recuperar: vuelven los dibujos y la foto');
  fs.writeFileSync(tmp, '{"app":"otra"}'); await p.click('#btn-ajustes'); await p.waitForTimeout(200); await p.setInputFiles('#aj-copia-in', tmp); await p.waitForTimeout(300);
  ok(/no es una copia/.test(await p.textContent('#aj-copia-msg')) && await p.isHidden('#aj-copia-conf'), 'Un archivo que no es una copia se rechaza');
  fs.unlinkSync(tmp);

  // 5 · El inglés va en un archivo aparte y solo se pide en inglés
  const pide = async loc => { const c = await b.newContext({ locale: loc }), q = await c.newPage(), R = []; q.on('request', r => R.push(r.url())); await q.goto(U + 'rosetas.html#e/malaga/colorear'); await q.waitForTimeout(700);
    const o = { pidio: R.some(u => /en-textos\.js/.test(u)), h2: await q.textContent('#etapa h2') }; await c.close(); return o; };
  const es = await pide('es-ES'), en = await pide('en-GB');
  ok(!es.pidio && /Paletas/.test(es.h2), 'En español no se pide en-textos.js');
  ok(en.pidio && /Palettes/.test(en.h2), 'En inglés se pide y la página sale traducida');
  for (const f of ['estrellas.html', 'rosetas.html', 'alicatados.html']) ok(!/const TEXTOS_EN\s*=/.test(fs.readFileSync(path.join(__dirname, '..', f), 'utf8')), `${f} ya no lleva dentro el diccionario de inglés`);
  { const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
    ok(!/const PRECACHE = [^\n]*en-textos\.js/.test(sw), '3.97 · sw.js ya no baja en-textos.js para quien usa el castellano');
    ok(/const SI_YA_ESTABA = \["en-textos\.js"\]/.test(sw) && /SI_YA_ESTABA\.map/.test(sw), '3.97 · sw.js vuelve a guardar en-textos.js al actualizar si ya estaba (inglés sin conexión)');
    ok(!fs.readdirSync(path.join(__dirname, '..')).some(f => /^undefined-\d+\.png$/.test(f)), '3.97 · No hay capturas «undefined-N.png» en la raíz'); }

  ok(!errs.length, 'sin errores de página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(`Pantallas 3.35: ${mal ? mal + ' mal' : 'todo bien'}`); process.exit(mal ? 1 : 0);
})();
