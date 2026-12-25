// 6.5 · Cricut («análisis de Cricut (6.4)»): acceso «Cricut» en la ficha de cada patrón y en Herramientas; la pestaña «Cricut»
// de Calcar (también en las estrellas sueltas); el SVG cabe en la base de la Joy, va en mm, con capas con nombre, las rectas
// enteras (muchos menos trazos que tramos) y sin perder líneas; foil, papel negro, contorno de corte y avisos.
// Uso: node pruebas/con-servidor.js pruebas/cricut-65.js
const { chromium } = require('playwright'), fs = require('fs');
require('./abrir-ajustar')(chromium);   // 7.1: lo plegado en «Ajustar», a la vista
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
// Del SVG: tamaño, capas y los tramos de la capa de dibujo
function leer(s) {
  const [, w, h] = /width="([\d.]+)mm" height="([\d.]+)mm"/.exec(s) || [];
  const capas = [...s.matchAll(/<g id="([^"]+)"/g)].map(m => m[1]);
  const d = (/<g id="1-[^"]+">.*?<path d="([^"]*)"/s.exec(s) || [])[1] || '';
  const trazos = d.split('M').filter(Boolean), segs = [];
  for (const t of trazos) { if (/A/.test(t)) continue; const P = t.split('L').map(q => q.split(',').map(Number)); for (let i = 0; i + 1 < P.length; i++) segs.push([P[i], P[i + 1]]); }
  return { w: +w, h: +h, capas, trazos: trazos.length, segs };
}

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', hasTouch: true, isMobile: true, acceptDownloads: true });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 1300) => { await p.goto(U + u); await p.waitForTimeout(ms); };
  const bajar = async sel => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }).catch(() => null), p.click(sel)]); return d ? { nombre: d.suggestedFilename(), txt: fs.readFileSync(await d.path(), 'utf8') } : null; };
  const axe = async sel => p.evaluate(async ([a, s]) => { if (!window.axe) eval(a); const r = await axe.run(document.querySelector(s), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }); return r.violations.map(v => v.id + ': ' + v.nodes.length); }, [AXE, sel]);
  await ir('alicatados.html'); await p.evaluate(() => localStorage.clear());

  // 7.0 · La Cricut es una etapa (antes, un acceso en la ficha y una pestaña de Calcar)
  await ir('alicatados.html#e/toledanos/trazar');
  ok(await p.isVisible('#et-cricut') && !(await p.$('.ficha .cri-pill')), '7.0: la Cricut es una etapa, sin acceso aparte en la ficha');
  await p.click('#et-cricut'); await p.waitForTimeout(1300);
  ok(/#e\/toledanos\/cricut$/.test(p.url()) && await p.getAttribute('[data-pp="cricut"]', 'aria-selected') === 'true' && await p.isVisible('#cri-tarj'), 'La etapa «Cricut» abre con la máquina');
  ok((await p.$$eval('.pp-pest [role=tab]', x => x.map(e => e.textContent))).join() === 'Tu Cricut,Marcapáginas', 'Cricut: Tu Cricut y Marcapáginas (7.3: las fotos, solo en Terminar)');
  ok(!!(await p.$('#pp-marca #marca-tarj')), 'El marcapáginas calado, en su pestaña');
  // 6.6 · La pestaña parte siempre de tu papel de «Empezar»: un A4 no cabe en la Joy y lo avisa, con los papeles de la Cricut a mano
  ok(!(await p.$('#cri-f')) && !(await p.$('#cri-tam')) && !(await p.$('#cri-lazo')), '6.6: sin formatos, «Cuánto mosaico» ni lazo propios en la pestaña');
  ok(/no cabe/.test(await p.textContent('#cri-nocabe')) && await p.isVisible('#cri-pp'), 'Con un A4 de «Empezar»: avisa de que no cabe y ofrece los papeles de la Cricut');
  ok(await p.isVisible('#cri-vista') && await p.isHidden('#vista'), 'El dibujo grande es el de la máquina (la plantilla de Calcar, oculta)');
  await p.click('#cri-pp [data-cri="postal"]'); await p.waitForTimeout(1300);
  ok(/10,5 × 14,8 cm/.test(await p.textContent('#cri-medida')) && /10,5 × 14,8/.test(await p.textContent('#cri-papel')), 'Al elegir la postal, tu papel de «Empezar» pasa a 10,5 × 14,8 cm');

  // El SVG de la postal: cabe en la Joy, en mm, capas con nombre y rectas enteras
  let f = await bajar('#cri-svg'), S = leer(f.txt);
  ok(/^cricut-joy-rotulador-toledanos-10\.5x14\.8\.svg$/.test(f.nombre), `Nombre del archivo con la máquina, la herramienta y la hoja (${f.nombre})`);
  ok(S.w === 105 && S.h === 148 && S.w <= 114, `Mide 105 × 148 mm: cabe en la Joy (${S.w} × ${S.h})`);
  ok(S.capas.join() === '0-hoja-no-se-dibuja,1-dibujar-rotulador', `Capas con nombre: ${S.capas.join(', ')}`);
  const nTramos = +(/sin juntar serían ([\d.]+)/.exec(await p.textContent('#cri-datos')) || [])[1]?.replace('.', '');
  ok(S.trazos > 0 && nTramos > 5 * S.trazos, `Rectas enteras y trazos encadenados: ${S.trazos} trazos (sin juntar, ${nTramos})`);
  // Ninguna línea se pierde al juntarlas: cada tramo de antes (sus extremos y su punto medio) cae en un trazo de después
  for (const [u, nom] of [['alicatados.html#e/toledanos/cricut', 'Toledanos'], ['alicatados.html#e/felipe/cricut', 'Felipe II'], ['estrellas.html#e/kairuan/cricut', 'Kairuán']]) {
    if (nom !== 'Toledanos') await ir(u);
    const r = await p.evaluate(() => { const { L, orden } = window.MOSAICOS_CRI, S = orden.filter(x => x.p).flatMap(x => x.p.slice(1).map((q, i) => [x.p[i], q]));
      const sobre = (p) => S.some(([a, b]) => { const vx = b[0] - a[0], vy = b[1] - a[1], l2 = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / l2)); return Math.hypot(a[0] + vx * t - p[0], a[1] + vy * t - p[1]) < 0.003; });
      let perdidos = 0; for (const [x1, y1, x2, y2] of L) if (Math.hypot(x2 - x1, y2 - y1) > 0.001 && ![[x1, y1], [x2, y2], [(x1 + x2) / 2, (y1 + y2) / 2]].every(sobre)) perdidos++;
      return { n: L.length, perdidos, trazos: orden.length }; });
    ok(r.n > 50 && r.perdidos === 0, `${nom}: ${r.n} tramos en ${r.trazos} trazos, ninguno perdido (${r.perdidos})`);
  }
  await ir('alicatados.html#e/toledanos/cricut');

  // Papel negro con rotulador fino: aviso; con foil, sin aviso y capa «1-foil»
  await ir('alicatados.html#e/toledanos/proyecto'); await p.click('#pap-col [data-v="negro"]'); await p.waitForTimeout(300);   // 7.0: el papel negro se elige en Empezar
  await ir('alicatados.html#e/toledanos/cricut');
  await p.click('#cri-h [data-v="r04"]'); await p.waitForTimeout(300);
  ok(/papel negro/.test(await p.textContent('#cri-aviso')), 'Papel negro con rotulador fino: avisa de que no se ve');
  await p.click('#cri-h [data-v="foil"]'); await p.waitForTimeout(300);
  f = await bajar('#cri-svg'); S = leer(f.txt);
  ok(S.capas.includes('1-foil') && /foil/.test(f.nombre), 'Foil: capa «1-foil» y el nombre lo dice');
  ok(/Operación › Foil/.test(await p.textContent('#cri-pasos')) && /hoja de foil/.test(await p.textContent('#cri-pasos')), 'Foil: los pasos de Design Space hablan del foil y de pegar la hoja');
  ok(/no la tienes marcada/.test(await p.textContent('#cri-aviso')), 'Foil sin marcar en «Tu Cricut»: lo avisa');
  await p.evaluate(() => document.getElementById('cri-mia').open = true);
  await p.check('#cri-herrs [data-h="foil"]'); await p.waitForTimeout(200);
  ok(!/no la tienes marcada/.test(await p.textContent('#cri-aviso') || ''), 'Al marcarla, el aviso se va');
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('mosaicos-cricut-v1')).herr.foil === 1), '«Tu Cricut» se guarda para todas las colecciones');
  await ir('alicatados.html#e/toledanos/proyecto'); await p.click('#pap-col [data-v="blanco"]'); await p.waitForTimeout(300); await ir('alicatados.html#e/toledanos/cricut');   // 7.0: el papel, en Empezar

  // Los papeles de la Cricut se eligen en «Empezar»: el marcapáginas de 6 × 20 pide la base larga
  const papelEmp = async (pid, w, h) => { await ir(pid + '/proyecto');
    if (w) { await p.getByRole('button', { name: 'A medida', exact: true }).first().click(); await p.waitForTimeout(200); for (const [n, v] of [['Ancho (cm)', w], ['Alto (cm)', h]]) { const i = p.getByLabel(n).filter({ visible: true }).first(); await i.fill(String(v)); await i.press('Tab'); } }
    await ir(pid + '/cricut'); };
  await ir('alicatados.html#e/toledanos/proyecto'); await p.click('#pp-cri [data-cri="marca"]'); await p.waitForTimeout(300);
  ok(await p.getAttribute('#pp-cri [data-cri="marca"]', 'aria-pressed') === 'true', 'Empezar: «Para la Cricut» › Marcapáginas queda elegido');
  await ir('alicatados.html#e/toledanos/cricut');
  ok(/30,5/.test(await p.textContent('#cri-datos')) && /no tienes marcada/.test(await p.textContent('#cri-aviso')), 'Marcapáginas de 6 × 20: pide la base larga de 11,4 × 30,5, que no está marcada');
  // A medida, más ancho que la Joy: no cabe
  await papelEmp('alicatados.html#e/toledanos', 15, 10);
  ok(/no cabe/.test(await p.textContent('#cri-aviso')), 'Papel de 15 cm de ancho: «no cabe» en la Joy');
  // Contorno de corte: capa «2-cortar»
  await papelEmp('alicatados.html#e/toledanos', 9, 9);
  await p.click('#cri-c [data-v="circulo"]'); await p.waitForTimeout(300);
  f = await bajar('#cri-svg'); S = leer(f.txt);
  ok(S.capas.includes('2-cortar') && S.w === 90, `Con contorno: capa «2-cortar» (${S.capas.join(', ')})`);
  ok(/Corte básico/.test(await p.textContent('#cri-pasos')), 'Con contorno: el paso de la capa de corte');
  // La prueba de escala
  f = await bajar('#cri-prueba');
  ok(f && f.nombre === 'cricut-prueba-de-escala-5cm.svg' && /width="50mm"/.test(f.txt), 'Prueba de escala de 5 cm');
  // Lazo: se elige en «Empezar» (¿Cómo la quieres terminar?), también en los alicatados de cinta doble
  await ir('alicatados.html#e/felipe/cricut');
  await p.click('#cri-h [data-v="r04"]'); await p.waitForTimeout(300);
  ok(/CORTA la hoja/.test(await p.textContent('#cri-pasos')), 'Rotulador: avisa de que, sin cambiar la operación, la máquina corta');
  ok(/Alicatado/.test(await p.textContent('#cri-lazo-t')), 'De partida, alicatado (como en «Empezar»)');
  // 6.5.1 · Con «Lazo», la cinta ocupa lo mismo que el dibujo de líneas (Damas 37). Una pieza y 2 × 2, elegidas en «Empezar»
  const caja = L => L.reduce((c, [a, b, x, y]) => [Math.min(c[0], a, x), Math.max(c[1], a, x), Math.min(c[2], b, y), Math.max(c[3], b, y)], [1e9, -1e9, 1e9, -1e9]);
  const acabado = async v => { await ir('alicatados.html#e/damas37/proyecto'); await p.click(`#acabado-ops [data-acabado="${v}"]`); await p.waitForTimeout(200); };
  await papelEmp('alicatados.html#e/damas37', 10, 14);
  for (const n of ['1', '2']) {
    await ir('alicatados.html#e/damas37/proyecto'); await p.evaluate(() => { const d = document.getElementById('pt-otras'); if (d) d.open = true; }); await p.click(`#pn [data-n="${n}"]`); await p.waitForTimeout(300);
    await acabado('lazo'); await ir('alicatados.html#e/damas37/cricut');
    ok(/Lazo/.test(await p.textContent('#cri-lazo-t')), `Damas 37 (${n} × ${n}): el lazo elegido en «Empezar» sale en la Cricut`);
    const Cz = caja(await p.evaluate(() => window.MOSAICOS_CRI.L));
    await acabado('alicatado'); await ir('alicatados.html#e/damas37/cricut');
    const Cl = caja(await p.evaluate(() => window.MOSAICOS_CRI.L));
    const dentro = Cz[0] >= Cl[0] - 0.01 && Cz[1] <= Cl[1] + 0.01 && Cz[2] >= Cl[2] - 0.01 && Cz[3] <= Cl[3] + 0.01, casi = Math.abs((Cz[1] - Cz[0]) - (Cl[1] - Cl[0])) < 0.3 && Math.abs((Cz[3] - Cz[2]) - (Cl[3] - Cl[2])) < 0.3;
    ok(dentro && casi, `Damas 37 (${n} × ${n}): la cinta entrelazada ocupa lo mismo que las líneas (${Cz.map(v => v.toFixed(2))} · ${Cl.map(v => v.toFixed(2))})`);
  }
  // 6.5.2 / 6.6 · La misma hoja y el mismo dibujo que la plantilla; al volver a Plantilla, la vista de la izquierda es la del papel
  await papelEmp('alicatados.html#e/damas37', 10, 10);
  ok(/10 × 10 cm/.test(await p.textContent('#cri-medida')), 'Damas 37 en 10 × 10 cm: la pestaña Cricut usa tu papel de «Empezar»');
  await ir('alicatados.html#e/damas37/papel'); await p.click('[data-pp="plantilla"]'); await p.waitForTimeout(300);   // 7.0: la plantilla está en Calcar; la Cricut, en su etapa
  ok(await p.isVisible('#vista') && await p.isHidden('#cri-vista'), 'En Calcar › Plantilla, la vista de la izquierda es la del papel');
  // Estrella suelta (Fez): ahora también, con un papel de la Cricut elegido en «Empezar»
  await ir('estrellas.html#e/fez/proyecto'); await p.click('#pp-cri [data-cri="postal"]'); await p.waitForTimeout(300);
  await ir('estrellas.html#e/fez/cricut');
  ok(await p.isVisible('#cri-tarj') && !(await p.$('#cri-tam')), 'Fez (suelta): pestaña Cricut, sin «Cuánto mosaico»');
  f = await bajar('#cri-svg'); S = leer(f.txt);
  ok(S.segs.length > 30 && S.w <= 114, `Fez: SVG con ${S.segs.length} tramos, ${S.w} mm de ancho`);
  await ir('estrellas.html#e/fez/papel'); ok((await p.$$eval('#cm-m [data-v]', x => x.map(e => e.dataset.v))).includes('cricut'), 'Fez: el método «Con Cricut» sale también (en Calcar)');
  await ir('estrellas.html#e/fez/cricut');
  // Accesibilidad de la pestaña
  ok((await axe('#cri-tarj')).length === 0, 'axe sin avisos en la pestaña Cricut');
  // Portada (Mosaicos): Herramientas › Cricut lleva a la pestaña de un patrón
  await ir('index.html#herramientas', 900);
  ok(await p.isVisible('a.acceso[href="#cricut"]'), 'Herramientas: acceso «Cricut»');
  await p.click('a.acceso[href="#cricut"]'); await p.waitForTimeout(500);
  const enl = await p.$$eval('#v-cricut a', x => x.map(e => e.getAttribute('href')));
  ok(enl.length > 40 && enl.includes('alicatados.html#e/zaguan/cricut') && enl.some(h => /^estrellas\.html#e\/fez\/cricut$/.test(h)), `Herramientas › Cricut: ${enl.length} patrones, cada uno a su pestaña Cricut`);
  ok(errs.length === 0, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  process.exit(mal ? 1 : 0);
})();
