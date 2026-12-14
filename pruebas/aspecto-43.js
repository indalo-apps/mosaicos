// 4.3 y 4.3.1 · Portada «Mosaicos con regla y compás» y visor de acabados (auditoría de la 4.3, 14-12-2026).
// Lo que falló o se echó en falta en la 4.3 queda comprobado aquí:
//  · cada versión tiene su entrada en Novedades (la 4.3 salió sin ella y no avisaba de la actualización);
//  · la portada: título claramente mayor que el nombre de las colecciones, sin botones, con la esquina de las tarjetas y apagada en oscuro;
//  · el visor: el botón está en Pintar › Exportar (no entre las paletas), un solo nombre, nada tapa la imagen, el acabado elegido
//    se marca como la paleta (borde grueso y ✓), deslizadores de 44 px con su cifra, mover un mando no recalcula el acabado entero,
//    recuerda el acabado, «atrás» lo cierra sin salir de Pintar y el PNG lleva el nombre del acabado;
//  · no quedan restos del nombre anterior («Lacería con regla y compás»).
// Uso: node pruebas/con-servidor.js pruebas/aspecto-43.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const U = process.env.BASE || 'http://127.0.0.1:8765/', RAIZ = path.join(__dirname, '..');
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  // 0 · Archivos: el nombre nuevo en todas partes
  for (const f of ['README.md', 'package.json', 'herramientas/og.html', 'manifest.webmanifest', 'src/plantilla.html', 'src/cuerpo.html'])
    ok(!/Lacería con regla y compás/.test(fs.readFileSync(path.join(RAIZ, f), 'utf8')), `${f}: sin el nombre anterior («Lacería con regla y compás»)`);

  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  for (const [ancho, loc, esq] of [[390, 'es-ES', 'light'], [320, 'en-US', 'dark']]) {
    const ctx = await b.newContext({ viewport: { width: ancho, height: 844 }, locale: loc, hasTouch: true, isMobile: true, colorScheme: esq, serviceWorkers: 'block', acceptDownloads: true });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    const ir = async (u, ms = 900) => { await p.goto(U + u); await p.waitForTimeout(ms); }, et = `${ancho} ${loc} ${esq}`, en = loc.startsWith('en');

    // 1 · Novedades: la versión de la app es la primera de la lista, y al llegar de la anterior sale el aviso
    await ir('index.html');
    const nv = await p.evaluate(() => NOV.cargar().then(() => ({ app: document.querySelector('meta[name="app-version"]').content, es: NOV.lista(false)[0][0], en: NOV.lista(true)[0][0] })));
    ok(nv.es === nv.app && nv.en === nv.app, `${et} Novedades: la versión ${nv.app} tiene su entrada en castellano y en inglés`);
    const ctx2 = await b.newContext({ viewport: { width: ancho, height: 844 }, locale: loc, serviceWorkers: 'block' }), p2 = await ctx2.newPage();
    await p2.addInitScript(() => { try { if (!sessionStorage.getItem('prueba-43')) { localStorage.setItem('mosaicos-version', JSON.stringify('4.2')); sessionStorage.setItem('prueba-43', '1'); } } catch (e) { } });
    await p2.goto(U + 'index.html'); await p2.waitForTimeout(1500);
    const av = await p2.evaluate(() => { const t = document.getElementById('nov-titulo'), l = document.getElementById('nov-lista'); return { visible: !!(t && t.offsetParent), lista: l ? l.textContent : '' }; });
    // 4.7: el aviso enseña las 4 versiones más recientes desde la 4.2 (antes se pedía siempre la 4.3, que con la 4.7 ya no cabe)
    const cuarta = await p.evaluate(() => { const L = NOV.lista(false).map(x => x[0]).filter(v => NOV.verCmp(v, '4.2') > 0); return L[Math.min(3, L.length - 1)]; });
    ok(av.visible && av.lista.includes(nv.app) && av.lista.includes('Versión ' + cuarta) === !en && (!en || av.lista.includes('Version ' + cuarta)), `${et} Al llegar de la 4.2 sale el aviso de actualización, de la ${nv.app} a la ${cuarta}`);
    await ctx2.close();

    // 1b · 4.3.2 · Miniaturas de los alicatados de red hexagonal (Estrellas de doce, Ruedas de doce zafates): la estrella, en el centro del icono
    await ir('index.html#alhambra', 1500);
    for (const id of ['arrayanes', 'reyes29']) {
      const mi = await p.evaluate(id => { const q = PATS[id], b = document.querySelector(`#galeria [data-pat="${id}"] svg`); if (!b) return null; const [x, y, w, h] = b.getAttribute('viewBox').split(/\s+/).map(Number), m = q.modulo, ax = Math.sqrt(3) * q.k, ay = 1.5 * q.k;
        const j = Math.round((y + h / 2 - m.cy) / ay), dx = (x + w / 2 - m.cx - (j % 2 ? ax / 2 : 0)) / ax; return { cuadrada: Math.abs(w - h) < 1e-6, dy: Math.abs(y + h / 2 - m.cy - j * ay), dx: Math.abs(dx - Math.round(dx)) * ax, nombre: q.nombre }; }, id);
      ok(mi && mi.cuadrada && mi.dx < 0.01 && mi.dy < 0.01, `${et} Miniatura de «${mi ? mi.nombre : id}»: el centro del icono cae en el centro de una estrella`);
    }
    // 1c · 4.3.3 · Octógonos y estrellas de cuatro (Alcázar) y Estrellas de ocho y llaves (Alhambra): la pieza principal, en el centro del icono
    for (const [id, pag] of [['octogonos', 'index.html#alicatados'], ['mexuar', 'index.html#alhambra']]) {
      await ir(pag, 1500);
      const vb = await p.evaluate(id => { const s = document.querySelector(`#galeria [data-pat="${id}"] svg`); return s && s.getAttribute('viewBox').split(/\s+/).map(Number); }, id);
      ok(vb && Math.abs(vb[0] + vb[2] / 2 - 36) < 0.01 && Math.abs(vb[1] + vb[3] / 2 - 36) < 0.01, `${et} Icono de ${id}: centrado en su pieza principal`);
    }
    // 1d · 4.3.3 · Rosetas con muchas líneas: el icono enseña menos mosaico, para que no sea una mancha
    await ir('rosetas.html#inicio', 1500);
    const rz = await p.evaluate(() => ['samarcanda', 'el-cairo', 'magrebi', 'malaga'].map(id => { const s = document.querySelector(`a.tarjeta[href^="#e/${id}"] svg.dib`); return s ? +s.getAttribute('viewBox').split(/\s+/)[2] : 0; }));
    ok(rz[0] > 0 && rz[0] < 2.5 && rz[1] < 2 && rz[2] < 2.5 && rz[3] > 3, `${et} Rosetas: Doce del imán, Doce y seis y Cuatro del Magreb, más de cerca (${rz.map(x => x.toFixed(1)).join(' · ')})`);
    await ir('index.html');

    // 2 · Portada
    const po = await p.evaluate(() => {
      const P = document.getElementById('portada'), t = P.querySelector('.portada-t'), s = P.querySelector('.portada-s'), m = document.querySelector('#v-inicio .monu'), r = document.createRange(), cs = getComputedStyle;
      r.selectNodeContents(s); const fin = r.getBoundingClientRect().right, pr = P.getBoundingClientRect();
      return { botones: P.querySelectorAll('button, a').length, emblema: !!P.querySelector('.pc'), t: parseFloat(cs(t).fontSize), col: parseFloat(cs(m.querySelector('h2')).fontSize), dentro: fin <= pr.right - 4, alto: pr.height,
        rp: cs(P).borderTopLeftRadius, rm: cs(m).borderTopLeftRadius, filtro: cs(P.querySelector('.azulejo')).filter, grano: !!P.querySelector('feTurbulence'), titulo: document.title,
        desborda: document.documentElement.scrollWidth > document.documentElement.clientWidth, oculto: P.querySelector('.portada-txt').getAttribute('aria-hidden') === 'true' && P.querySelector('.azulejo').getAttribute('aria-hidden') === 'true' };
    });
    ok(po.botones === 0 && !po.emblema, `${et} Portada: sin botones ni el emblema antiguo`);
    ok(po.t >= po.col * 1.4, `${et} Portada: «Mosaicos» (${Math.round(po.t)} px) pesa más que el nombre de una colección (${Math.round(po.col)} px)`);
    ok(po.dentro && !po.desborda, `${et} Portada: el subtítulo cabe en la banda y la página no se desborda`);
    ok(po.alto <= 150, `${et} Portada: la banda no pasa de 150 px de alto en el móvil (${Math.round(po.alto)})`);
    ok(po.rp === po.rm && parseFloat(po.rm) >= 12, `${et} Portada: la banda y las tarjetas de colección llevan la misma esquina (${po.rp})`);
    ok(esq === 'dark' ? /brightness/.test(po.filtro) : po.filtro === 'none', `${et} Portada: el azulejo ${esq === 'dark' ? 'se apaga en oscuro' : 'va sin filtro en claro'}`);
    ok(!po.grano && po.oculto, `${et} Portada: sin filtro de ruido, y el dibujo y el rótulo no se leen dos veces (aria-hidden)`);
    ok(po.titulo === (en ? 'Mosaicos with ruler and compass' : 'Mosaicos con regla y compás'), `${et} Título de la página: «${po.titulo}»`);

    // 3 · Visor de acabados: dónde está el botón
    await ir('estrellas.html#e/bagdad/colorear', 1500);
    ok(await p.evaluate(() => { const e = document.getElementById('ver-materia'); return !!e && !e.offsetParent && !!e.closest('#pp-exportar #tarj-img'); }), `${et} Pintar › Colores: el botón del visor no está entre las paletas`);
    await p.click('#pp-t-exportar'); await p.waitForTimeout(300);
    const bt = await p.evaluate(() => { const e = document.getElementById('ver-materia'), g = document.getElementById('bajar'), c = getComputedStyle; return { vis: !!e.offsetParent, igual: c(e).backgroundColor === c(g).backgroundColor, txt: e.textContent, tras: g.nextElementSibling === e, uno: document.querySelectorAll('#ver-materia').length }; });
    ok(bt.vis && bt.tras && bt.igual && bt.uno === 1, `${et} Pintar › Exportar: «${bt.txt}» va junto a «Guardar imagen», como un botón normal (no relleno)`);
    ok(bt.txt === (en ? 'See finishes' : 'Ver acabados'), `${et} El botón se llama «${bt.txt}»`);

    // 4 · Visor abierto
    const abrir = async () => { await p.click('#ver-materia'); await p.waitForFunction(() => { const x = document.querySelector('#materia .mt-png'); return x && !x.disabled; }, null, { timeout: 60000 }); await p.waitForTimeout(200); };
    await abrir();
    const vi = await p.evaluate(() => {
      const d = document.getElementById('materia'), c = getComputedStyle, cv = d.querySelector('canvas').getBoundingClientRect(), v = d.querySelector('.mt-vista');
      const el = d.querySelector('.mt-lista [aria-pressed="true"]'), no = d.querySelector('.mt-lista [aria-pressed="false"]');
      return { titulo: d.querySelector('h2').textContent, nombre: d.querySelector('.mt-nombre').textContent.length > 3, mats: d.querySelectorAll('[data-mat]').length,
        sobre: [...v.children].filter(x => x.tagName !== 'CANVAS').map(x => x.className).join(' '), espaciadas: [...d.querySelectorAll('*')].filter(x => parseFloat(c(x).letterSpacing) > 1).length,
        flechas: /[↗→]/.test(d.textContent), borde: /inset/.test(c(el).boxShadow) && !/inset/.test(c(no).boxShadow), marca: /✓/.test(c(el, '::after').content), relleno: c(el).backgroundColor === c(no).backgroundColor,
        toque: [...d.querySelectorAll('button, input[type=range]')].every(x => { const r = x.getBoundingClientRect(); return r.height >= 44 && r.width >= 44; }), cifras: [...d.querySelectorAll('output')].map(x => x.textContent).join(' '),
        cabe: [...d.querySelectorAll('.mt-lista button')].every(x => x.scrollWidth <= x.clientWidth + 1), lienzo: cv.width > 100 && cv.height > 100 };
    });
    ok(vi.titulo === (en ? 'Finishes' : 'Acabados') && vi.nombre && vi.mats === 5, `${et} Visor: se llama «${vi.titulo}», con el nombre del dibujo en el panel y cinco acabados`);
    ok(vi.sobre === 'mt-ampliar mt-zoom', `${et} Visor: sobre la imagen solo van el zoom y la pantalla completa (${vi.sobre})`);
    ok(vi.espaciadas === 0 && !vi.flechas, `${et} Visor: sin mayúsculas espaciadas ni flechas de «salir» en los botones`);
    ok(vi.borde && vi.marca && vi.relleno, `${et} Visor: el acabado elegido, con borde grueso y ✓, sin relleno (como la paleta)`);
    ok(vi.toque && vi.cabe && vi.lienzo, `${et} Visor: botones y deslizadores de 44 px o más, y ningún nombre cortado`);
    ok(/^\d+ \d+$/.test(vi.cifras), `${et} Visor: Brillo y Relieve enseñan su cifra (${vi.cifras})`);

    // 5 · Los mandos: cambian la imagen y no recalculan el acabado entero (antes, 0,6 s por paso)
    const mn = await p.evaluate(async () => {
      const d = document.getElementById('materia'), cv = d.querySelector('canvas'), cx = cv.getContext('2d'), [br] = d.querySelectorAll('input'), marco = () => new Promise(k => requestAnimationFrame(() => requestAnimationFrame(k)));
      const suma = () => { const a = cx.getImageData(cv.width / 2 - 40, cv.height / 2 - 40, 80, 80).data; let s = 0; for (let i = 0; i < a.length; i += 4) s += a[i] + a[i + 1] + a[i + 2]; return s; };
      const t0 = performance.now(); d.querySelector('[data-mat="3"]').click(); await marco(); const cambio = performance.now() - t0, s0 = suma();
      const pasos = []; for (const v of [10, 90, 30, 70, 50]) { const t = performance.now(); br.value = v; br.dispatchEvent(new Event('input', { bubbles: true })); await marco(); pasos.push(performance.now() - t); }
      br.value = 95; br.dispatchEvent(new Event('input', { bubbles: true })); br.dispatchEvent(new Event('change', { bubbles: true })); await marco(); const s1 = suma();
      d.querySelector('[data-mat="4"]').click(); await marco(); const plano = br.disabled; d.querySelector('[data-mat="3"]').click(); await marco();
      return { cambio, paso: Math.min(...pasos), distinta: s0 !== s1, cifra: d.querySelector('output').textContent, plano, libre: !br.disabled };
    });
    ok(mn.distinta && mn.cifra === '95', `${et} Visor: mover Brillo cambia la imagen y su cifra`);
    ok(mn.paso < mn.cambio * 0.6, `${et} Visor: un paso del deslizador (${Math.round(mn.paso)} ms) cuesta bastante menos que preparar un acabado (${Math.round(mn.cambio)} ms)`);
    ok(mn.plano && mn.libre, `${et} Visor: en «Color plano» los mandos quedan desactivados, y vuelven con otro acabado`);

    // 6 · PNG con el nombre del acabado; Escape cierra y el foco vuelve; recuerda el acabado; «atrás» cierra sin salir de Pintar
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }).catch(() => null), p.click('#materia .mt-png')]);
    ok(dl && dl.suggestedFilename() === 'mosaicos-bagdad-madera.jpg', `${et} Visor: el PNG se llama ${dl ? dl.suggestedFilename() : '(no se descargó)'}`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => !document.getElementById('materia') && document.activeElement.id === 'ver-materia' && location.hash === '#e/bagdad/colorear' && !(history.state && history.state.acabados)), `${et} Visor: Escape lo cierra, el foco vuelve al botón y no deja nada en el historial`);
    await abrir();
    ok(await p.evaluate(() => { const d = document.getElementById('materia'); return d.querySelector('[aria-pressed="true"]').dataset.mat === '3' && d.querySelector('input').value === '95'; }), `${et} Visor: recuerda el acabado (Madera) y el Brillo (95)`);
    await p.goBack(); await p.waitForTimeout(500);
    ok(await p.evaluate(() => !document.getElementById('materia') && location.hash === '#e/bagdad/colorear' && !!document.getElementById('tarj-img')), `${et} Visor: «atrás» lo cierra y sigue en Pintar`);
    for (const e2 of ['teselar', 'colorear']) await ir('estrellas.html#e/bagdad/' + e2, 700);
    ok(await p.evaluate(() => document.querySelectorAll('#ver-materia').length === 1), `${et} Al volver a Pintar hay un solo botón del visor`);

    // 7 · También en los alicatados y en Rosetas
    for (const u of ['alicatados.html#e/toledanos/colorear', 'rosetas.html#e/malaga/colorear']) {
      await ir(u, 1500); await p.click('#pp-t-exportar'); await p.waitForTimeout(300); await abrir();
      ok(await p.evaluate(() => { const c = document.querySelector('#materia canvas'); return c.width >= 1000 && c.height >= 1000 && !document.querySelector('#materia [role=status]').textContent; }), `${et} ${u}: el visor abre`);
      await p.click('#materia .mt-cerrar'); await p.waitForTimeout(400);
      ok(await p.evaluate(() => !document.getElementById('materia')), `${et} ${u}: «×» lo cierra`);
    }
    await ctx.close();
  }
  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
