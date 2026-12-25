// 7.3 · Usabilidad (auditoría de la 7.2.2): lo que falló una vez, con su prueba.
//  · «Empezar a trazar» no sale cortado en el iPhone (375 a 430 px), en las tres colecciones, y se queda a la vista
//  · La Cricut no lleva número y no cuenta: Pintar es la 4 y Terminar la 5; con todo hecho a mano, «Mis dibujos» dice «5 de 5 · Terminado»
//  · «Empezar a trazar» deja Empezar hecha
//  · Ningún texto nombra una etapa con número («5 · Pintar»): se desfasaban al cambiar el orden
//  · El aviso de la red menuda sale en Empezar y se va al elegir menos repeticiones
//  · Las fotos, solo en Terminar; ninguna pestaña se llama «Más»; «Repetir la pieza» no se titula «Teselar»
//  · El buscador pone primero los patrones que llevan en el nombre lo escrito y recoge los filtros al escribir
// Uso: node pruebas/con-servidor.js pruebas/usabilidad-73.js
const chromium = require('playwright').chromium;
const URL0 = (process.env.BASE || 'http://127.0.0.1:8080/'); let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), errs = [];
  const pagina = async (w, h) => { const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, serviceWorkers: 'block', locale: 'es-ES', userAgent: UA }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.ir = async (u, t = 1300) => { await p.goto('about:blank'); await p.goto(URL0 + u); await p.waitForTimeout(t); }; return p; };
  const etapas = p => p.$$eval('[id^="et-"]', L => L.map(e => e.innerText.replace(/\s+/g, ' ').trim()));
  const pestanas = p => p.$$eval('[role="tab"]', L => L.filter(e => e.offsetParent && !/^et-/.test(e.id)).map(e => e.innerText.trim()));

  // 1 · El botón de Empezar, entero y a la vista
  for (const [w, h] of [[375, 667], [390, 844], [430, 932]]) {
    const p = await pagina(w, h);
    for (const u of ['alicatados.html#e/toledanos/proyecto', 'estrellas.html#e/fez/proyecto', 'rosetas.html#e/malaga/proyecto']) {
      await p.ir(u);
      const r = await p.evaluate(() => { const e = document.getElementById('pie-sig'), q = e.getBoundingClientRect(); return { cabe: e.scrollWidth <= q.width + 1, dentro: q.right <= innerWidth + 1 && q.left >= 0, ancho: document.documentElement.scrollWidth <= innerWidth + 20, alto: q.height }; });
      ok(r.cabe && r.dentro && r.alto >= 43.5, `${w} px · ${u.split('.')[0]}: «Empezar a trazar» se lee entero y mide 44 px o más`);
    }
    if (h >= 740) { await p.ir('alicatados.html#e/toledanos/proyecto'); ok(await p.evaluate(() => { const q = document.getElementById('pie-sig').getBoundingClientRect(); return q.top >= 0 && q.bottom <= innerHeight; }), `${w} × ${h}: «Empezar a trazar» está a la vista al entrar, sin bajar`); }
    await p.context().close();
  }

  const p = await pagina(390, 844);
  // 2 · Números de las etapas y «Empezar a trazar»
  await p.ir('alicatados.html#e/toledanos/proyecto', 1800);
  let E = await etapas(p);
  ok(E.join('|') === '1 Empezar|2 Trazar|3 Calcar|o Cricut|4 Pintar|5 Terminar', 'las etapas son 1 Empezar · 2 Trazar · 3 Calcar · o Cricut · 4 Pintar · 5 Terminar: ' + E.join(' · '));
  // 6 · El aviso de la red menuda, en Empezar
  ok(/red de «Trazar» mide 0,77 cm/.test(await p.evaluate(() => (document.getElementById('rep-red') || {}).innerText || '')), 'Hexágonos y triángulos, A4 lleno: Empezar avisa de que la red mide 0,77 cm');
  await p.locator('#pn [data-n="1"]').scrollIntoViewIfNeeded(); await p.locator('#pn [data-n="1"]').tap(); await p.waitForTimeout(700);
  ok(await p.evaluate(() => !document.getElementById('rep-red')), 'con 1 × 1 el aviso desaparece');
  await p.locator('#pie-sig').tap(); await p.waitForTimeout(1000);
  E = await etapas(p);
  ok(/^✓ Empezar/.test(E[0]) && /trazar$/.test(p.url()), '«Empezar a trazar» lleva a Trazar y deja Empezar hecha: ' + E[0]);
  ok((await pestanas(p)).join('|') === 'Paso a paso|Cómo leerlo', 'Trazar tiene dos pestañas (sin «Fotos»): ' + (await pestanas(p)).join(' / '));

  // 3 · Textos de las seis etapas (y «Repetir la pieza»): sin número de etapa, sin «Más», fotos solo en Terminar
  const conNum = [], mas = [], fotos = {};
  for (const e of ['proyecto', 'trazar', 'teselar', 'papel', 'cricut', 'colorear', 'obra']) {
    await p.ir('alicatados.html#e/toledanos/' + e, 1500);
    const T = await pestanas(p); if (T.includes('Más')) mas.push(e);
    fotos[e] = await p.$$eval('#fotos-tarj', L => L.length);
    const ids = await p.$$eval('[role="tab"]', L => L.filter(x => x.offsetParent && !/^et-/.test(x.id)).map(x => x.id));
    for (const id of ids.length ? ids : [null]) {
      if (id) { await p.locator('#' + id).tap(); await p.waitForTimeout(250); }
      const m = await p.evaluate(() => (document.querySelector('main').innerText.match(/[«“][1-6] · [A-ZÁÉÍÓÚ][a-záéíóú]+/g) || []).join(', '));
      if (m) conNum.push(e + (id ? ' › ' + id : '') + ': ' + m);
    }
    if (e === 'teselar') ok(!(await p.$$eval('#etapa h2', L => L.map(x => x.innerText.trim()))).includes('Teselar'), '«Repetir la pieza» no se titula «Teselar»');
  }
  ok(!conNum.length, 'ningún texto nombra una etapa con su número' + (conNum.length ? ': ' + conNum.join(' | ') : ''));
  ok(!mas.length, 'ninguna pestaña se llama «Más»' + (mas.length ? ': ' + mas.join(', ') : ''));
  ok(fotos.obra === 1 && Object.entries(fotos).every(([k, n]) => k === 'obra' || n === 0), '«Tu dibujo en fotos» sale solo en Terminar: ' + JSON.stringify(fotos));
  ok(await p.evaluate(() => { const s = document.getElementById('foto-et'), i = document.getElementById('foto-in'); return !!s && s.value === 'obra' && s.options.length === 4 && !i.hasAttribute('capture'); }), 'en Terminar se dice de qué etapa es la foto y se puede elegir una ya hecha (sin «capture»)');

  // 4 · Todo hecho a mano (sin Cricut): 5 de 5 y terminado
  for (const e of ['trazar', 'papel', 'colorear', 'obra']) {
    await p.ir('alicatados.html#e/toledanos/' + e, 1300);
    if (!(await p.evaluate(() => document.getElementById('pie-hecho').checked))) { await p.evaluate(() => document.querySelector('.pie-hecho').scrollIntoView({ block: 'center' })); await p.locator('.pie-hecho').tap(); await p.waitForTimeout(350); }
  }
  E = await etapas(p);
  ok(E.filter(x => /^✓/.test(x)).length === 5 && E[3] === 'o Cricut', 'las cinco etapas llevan ✓ y Cricut sigue con «o»: ' + E.join(' · '));
  await p.ir('index.html#mis', 1500);
  const mis = await p.evaluate(() => document.getElementById('lista-mis').innerText.replace(/\s+/g, ' '));
  ok(/5 de 5/.test(mis) && /Terminado/.test(mis) && !/Cricut/.test(mis), '«Mis dibujos»: 5 de 5, terminado y sin «Sigue: Cricut»: ' + mis.slice(0, 120));
  // …y un resumen guardado con la 7.2 (seis etapas, «Sigue: Cricut») se lee bien; hecho con la Cricut en lugar de calcar, cuenta como Calcar
  await p.evaluate(() => { const k = 'mosaicos-colecciones-v1', R = JSON.parse(localStorage.getItem(k) || '{}'); R.dib = R.dib || {};
    R.dib['estrellas.html'] = [{ id: 'fez', nombre: 'Fez de prueba', et: ['proyecto', 'trazar', 'papel', 'colorear', 'obra'], n: 6, sig: 'cricut' }];
    R.dib['rosetas.html'] = [{ id: 'malaga', nombre: 'Málaga de prueba', et: ['proyecto', 'trazar', 'cricut'], n: 6, sig: 'colorear' }]; localStorage.setItem(k, JSON.stringify(R)); });
  await p.ir('index.html#mis', 1500);
  const viejo = await p.$$eval('#lista-mis li', L => L.map(x => x.innerText.replace(/\s+/g, ' ')));
  const fz = viejo.find(x => /Fez de prueba/.test(x)) || '', mg = viejo.find(x => /Málaga de prueba/.test(x)) || '';
  ok(/5 de 5/.test(fz) && /Terminado/.test(fz) && !/Cricut/.test(fz), 'un resumen de la 7.2 («5 de 6 · Sigue: Cricut») sale como 5 de 5, terminado: ' + fz.slice(0, 90));
  ok(/3 de 5/.test(mg) && /Sigue: Pintar/.test(mg), 'hecho con la Cricut en lugar de calcar: cuenta como Calcar (3 de 5 · Sigue: Pintar): ' + mg.slice(0, 90));

  // 5 · Buscador
  await p.ir('index.html#buscar', 1200); await p.locator('#bus-q').fill('estrella de doce'); await p.waitForTimeout(500);
  const bus = await p.evaluate(() => ({ uno: document.querySelector('#lista-buscar li a').innerText.split('\n')[0], y: document.querySelector('#lista-buscar li').getBoundingClientRect().top, f: document.getElementById('bus-filtros').hidden, b: document.getElementById('bus-verf').hidden }));
  ok(/doce/i.test(bus.uno), '«estrella de doce» empieza por una estrella de doce: ' + bus.uno);
  ok(bus.f && !bus.b && bus.y < 340, `al escribir, los filtros se recogen en «Filtros» y el primer resultado queda a ${Math.round(bus.y)} px`);
  await p.locator('#bus-verf').tap(); await p.waitForTimeout(250);
  ok(await p.evaluate(() => !document.getElementById('bus-filtros').hidden && document.getElementById('bus-verf').hidden), '«Filtros» los vuelve a enseñar');
  await p.locator('#bus-q').fill(''); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !document.getElementById('bus-filtros').hidden && document.getElementById('bus-verf').hidden), 'sin texto, los filtros están a la vista');

  ok(!errs.length, 'sin errores de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(mal ? `\n${mal} fallos` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})();
