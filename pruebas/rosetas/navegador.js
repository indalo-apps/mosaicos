// Prueba en el navegador (Playwright + axe-core): todas las pantallas en claro y oscuro, móvil y ordenador,
// sin errores ni avisos de accesibilidad; recorre los pasos, pinta una pieza y prepara la plantilla en PDF.
// Uso: node pruebas/con-servidor.js pruebas/rosetas/navegador.js
// Con COLECCION=estrellas (pruebas/estrellas/motor.js), lo mismo con las losetas de Eric Broug en estrellas.html (motor común, 3.1)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'); require('../abrir-plegables')(chromium);
require('../abrir-ajustar')(chromium);   // 7.1: lo plegado en «Ajustar», a la vista
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const ALIC = process.env.COLECCION === 'alicatados', EST = process.env.COLECCION === 'estrellas' || ALIC;
const URL0 = `${process.env.BASE || 'http://127.0.0.1:8765/'}${ALIC ? 'alicatados' : EST ? 'estrellas' : 'rosetas'}.html`;
global.GEO = require('../../src/dibujo/geometria.js');
if (EST) { global.TRAZOS = require('../../src/estrellas/js/trazos.js'); global.PATRONES = require('../../src/estrellas/js/patrones.js'); global.TRAZOS2 = require('../../src/estrellas/js/trazos2.js'); global.LOSETAS = require('../../src/estrellas/js/losetas.js'); }
if (ALIC) { const vm = require('vm'), fs0 = require('fs'), S = require('path').join(__dirname, '../../src/'); for (const f of ['js/motor.js', 'js/patrones.js']) vm.runInThisContext(fs0.readFileSync(S + f, 'utf8') + '\n;globalThis.MOTOR = typeof MOTOR !== "undefined" ? MOTOR : globalThis.MOTOR; globalThis.PATRONES = typeof PATRONES !== "undefined" ? PATRONES : globalThis.PATRONES;'); }
const IDS = (ALIC ? require('../../src/alicatados/js/coleccion.js').todos() : EST ? require('../../src/estrellas/js/coleccion.js').todos().filter(p => p.rep) : require('../../src/rosetas/js/patrones.js')).map(p => p.id);
const TAM = `#pt [data-v="${ALIC ? 'lado' : 'radio'}"]`;
const alPrincipio = async p => { while (!(await p.isDisabled('#ant'))) await p.click('#ant'); };
let ok = 0, mal = 0; const fallo = m => { mal++; console.log('✗ ' + m); };
async function axe(p, donde) {
  await p.evaluate(() => scrollTo(0, 0));   // 3.40: target-size depende de qué tapa lo pegado arriba; se mira siempre desde arriba
  await p.waitForFunction(() => !document.querySelector('.lienzo.encogido'), null, { timeout: 2000 }).catch(() => {}); await p.waitForTimeout(120);   // 7.1: y con el dibujo ya a su tamaño (a veces se medía mientras se agrandaba)
  await p.addScriptTag({ content: AXE });
  const r = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }).then(r => r.violations.map(v => v.id + ' (' + v.nodes.length + '): ' + v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', '))));
  if (r.length) fallo(`axe en ${donde}: ${r.join(' | ')}`); else ok++;
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  for (const [w, h, nombre] of [[390, 844, 'móvil'], [1280, 800, 'ordenador']]) for (const tema of ['light', 'dark']) {
    const ctx = await b.newContext({ locale: 'es-ES', viewport: { width: w, height: h }, colorScheme: tema, hasTouch: w < 700, isMobile: w < 700 });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(URL0 + '#inicio'); await p.waitForTimeout(300);
    await axe(p, `inicio (${nombre}, ${tema})`);
    await p.click('#btn-ajustes'); await p.waitForTimeout(250); await axe(p, `ajustes (${nombre}, ${tema})`); await p.keyboard.press('Escape');
    for (const id of IDS) for (const et of ALIC ? ['proyecto', 'teselar', 'colorear', 'papel'] : ['proyecto', 'trazar', 'teselar', 'colorear', 'papel']) {
      await p.goto(URL0 + `#e/${id}/${et}`); await p.waitForTimeout(150);
      if (tema === 'light' || id === 'alhambra-barca' || id === 'kairuan') await axe(p, `${id}/${et} (${nombre}, ${tema})`);
      if (et === 'trazar' && tema === 'light') {
        const n = await p.evaluate(i => PATS.find(x => x.id === i).pasos.length, id);
        for (let k = 0; k < n; k++) await p.click('#sig');
        const t = await p.textContent('#paso-t'), s = await p.textContent('#sig');
        if (!/Terminado/.test(t) || !/repetir la pieza/.test(s)) fallo(`${id}: al final de Trazar no sale «Terminado» y «Siguiente: repetir la pieza» (7.0)`); else ok++;
        // El paso de repetir enseña la pieza repetida con su borde (los packs de Samira Mian tienen ese paso)
        if (!EST) { await p.click('#ant'); const vb = await p.getAttribute('#dib', 'viewBox'), nb = await p.$$eval('#dib .borde', x => x.length);
        if (!(nb >= 4) || !/^-2/.test(vb)) fallo(`${id}: el paso de repetir no enseña el mosaico (${nb} bordes, viewBox ${vb})`); else ok++;
        await p.waitForTimeout(900); await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(250);   // 7.0: antes, que acabe el desplazamiento suave al título del paso; 3.35: con la cabecera más baja, las etapas quedaban a medias bajo la cabecera fija y axe las daba por tapadas
        await axe(p, `${id}/repetir (${nombre})`); }
      }
      if (et === 'teselar' && tema === 'light') {
        // Teselar: la pieza marcada, más piezas al subir columnas, y el texto de la cuenta
        const n0 = await p.$$eval('#dib .borde, #dib .ts-pieza, #dib .ts-espejo', x => x.length), np = await p.$$eval('#dib .ts-pieza', x => x.length);
        const cu = await p.textContent('#ts-cuenta');   // 6.6: el mosaico es el de tu papel de «Empezar» (sin columnas ni filas propias)
        if (!(np === 1 && n0 >= 4 && /^Tu papel lleva \d+ piezas? enteras?/.test(cu))) fallo(`${id}: Teselar no repite bien la pieza (${np} marcada, ${n0} piezas, «${cu}»)`); else ok++;
        const refl = await p.evaluate(i => !!PATS.find(x => x.id === i).rep.copias, id), ne = await p.$$eval('#dib .ts-espejo', x => x.length);
        if (refl !== (ne >= 1)) fallo(`${id}: Teselar ${refl ? 'no marca el reflejo' : 'marca un reflejo que no hay'}`); else ok++;
        // 1.11 · Módulo: el mínimo (una copia marcada, reflejos rayados, cuenta de módulos) y el bloque; vuelta a la pieza
        const mods = await p.$$eval('[name="ts-mod"]', x => x.map(r => r.value));
        if (!(mods[0] === 'pieza' && mods.length >= 2)) fallo(`${id}: Teselar no deja elegir otro módulo (${mods})`); else ok++;
        if (mods.includes('minimo')) {
          await p.check('[name="ts-mod"][value="minimo"]'); await p.waitForTimeout(30);
          const m1 = await p.$$eval('#dib .ts-pieza', x => x.length), mr = await p.$$eval('#dib .ts-espejo', x => x.length), mf = await p.$$eval('#dib .ts-fina', x => x.length), cm = await p.textContent('#ts-cuenta'), tx = await p.textContent('#ts-mod-txt');
          const nm = +(cm.match(/^(\d+) módulos/) || [])[1], np2 = +(cm.match(/en (\d+) piezas/) || [])[1], fr = await p.evaluate(i => MODULOS.de(PATS.find(x => x.id === i)).minimo.ops.length, id);
          const hayR = await p.evaluate(i => (q => !!q.rep.copias || MODULOS.de(q).minimo.ops.some(o => MODULOS.det(o) < 0))(PATS.find(x => x.id === i)), id);
          if (!(m1 === 1 && (hayR ? mr >= 1 : mr === 0) && mf === np2 && nm === np2 * fr && tx.length > 20)) fallo(`${id}: Teselar › módulo mínimo mal (${m1} marcado, ${mr} reflejos, ${mf} piezas finas, «${cm}»)`); else ok++;
          await p.evaluate(() => scrollTo(0, 0)); await axe(p, `${id}/teselar módulo mínimo (${nombre})`);
        }
        if (mods.includes('bloque')) {
          await p.check('[name="ts-mod"][value="bloque"]'); await p.waitForTimeout(30);
          const b1 = await p.$$eval('#dib .ts-pieza', x => x.length), cb = await p.textContent('#ts-cuenta');
          if (!(b1 === 1 && /^\d+ bloques en \d+ piezas/.test(cb))) fallo(`${id}: Teselar › bloque mal (${b1} marcado, «${cb}»)`); else ok++;
        }
        await p.check('[name="ts-mod"][value="pieza"]');
        // 1.12 · Girar el mosaico: Teselar, Colorear y la plantilla del mosaico, con el mismo giro; «Recto» lo quita
        // 6.6: el giro se elige en «Empezar»
        await p.goto(URL0 + `#e/${id}/proyecto`); await p.waitForTimeout(150); await p.click('#pt-giro .g90'); await p.waitForTimeout(30);
        const gv = await p.textContent('#pt-giro-v');
        await p.goto(URL0 + `#e/${id}/teselar`); await p.waitForTimeout(150);
        const gt = await p.$eval('#dib', d => d.innerHTML.includes('rotate(90)')), ga = await p.getAttribute('#dib', 'aria-label');
        await p.goto(URL0 + `#e/${id}/colorear`); await p.waitForTimeout(150);
        const gc = await p.$eval('#dib', d => d.innerHTML.includes('rotate(90)'));
        await p.goto(URL0 + `#e/${id}/papel`); await p.waitForTimeout(150);
        const gp = await p.textContent('#pt-giro-v'), gl = await p.evaluate(() => (document.querySelector('#vista [aria-label]') || {}).getAttribute?.('aria-label') || '');
        await p.goto(URL0 + `#e/${id}/proyecto`); await p.waitForTimeout(150); await p.click('#pt-giro [data-g="0"]'); await p.goto(URL0 + `#e/${id}/teselar`); await p.waitForTimeout(100);
        const g0 = await p.$eval('#dib', d => !d.innerHTML.includes('<g transform="rotate('));
        if (!(gt && gv === '90°' && /girado 90° a la derecha/.test(ga) && gc && gp === '90°' && g0)) fallo(`${id}: Girar el mosaico no se aplica igual (${gt} ${gv} ${gc} ${gp} ${g0} «${ga}»)`); else ok++;
        // 1.13 · Mosaicos rápidos: 2 × 2 en Teselar; en «En papel», que quepa justo un 2 × 2 (solo sus piezas, centradas)
        await p.goto(URL0 + `#e/${id}/proyecto`); await p.waitForTimeout(150);
        await p.evaluate(() => { const d = document.getElementById('pt-otras'); if (d) d.open = true; }); await p.click('#pn [data-n="2"]'); await p.waitForTimeout(50);
        const pt = await p.textContent('#pt-txt'), pl = await p.textContent('#lista'), pp = await p.getAttribute('#pn [data-n="2"]', 'aria-pressed'), oc2 = await p.isHidden('#pv-f');
        const dentro = await p.evaluate(() => { const v = document.querySelector('#vista svg'); if (!v) return false; const ls = [...v.querySelectorAll('line.borde-pieza')]; return ls.length > 0; /* 3.17: el borde de las piezas, a rayas gruesas */ });
        if (!(/^Mosaico de 2 × 2 \(\d+ piezas\): [\d,]+ × [\d,]+ cm/.test(pt) && /Mosaico de 2 × 2/.test(pl) && pp === 'true' && oc2 && dentro)) fallo(`${id}: mosaico rápido 2 × 2 mal (${pp} ${oc2} «${pt.slice(0, 60)}»)`); else ok++;
        if (id === IDS[0]) await axe(p, `${id}/papel 2 × 2 (${nombre})`);
        await p.evaluate(() => { const d = document.getElementById('pt-otras'); if (d) d.open = true; }); await p.click(TAM); await p.goto(URL0 + `#e/${id}/teselar`); await p.waitForTimeout(100);
        // 1.15 · Cómo se forma: copia a copia hasta la última; Simetrías: espejos y centros de giro
        await p.check('[name="ts-ver"][value="formar"]'); await p.waitForTimeout(30);
        const NF = await p.evaluate(i => MODULOS.formacion(PATS.find(x => x.id === i)).ops.length, id);
        await p.click('#ts-otra'); const f1 = await p.textContent('#ts-n');
        for (let k = 1; k < NF; k++) await p.click('[data-nf="1"]');
        const f2 = await p.textContent('#ts-n'), fp = await p.textContent('#ts-paso'), fa = await p.$$eval('#dib .ts-pieza', x => x.length), ft = await p.$$eval('#dib .t1', x => x.length), fm = await p.isHidden('#ts-mos');
        if (!(f1 === `1 de ${NF}` && f2 === `${NF} de ${NF}` && /Ya está/.test(fp) && fa === 1 && ft > 0 && fm)) fallo(`${id}: «Cómo se forma» mal («${f1}», «${f2}», «${fp}», ${fa} marcada, ${ft} tramos nuevos)`); else ok++;
        if (id === IDS[0]) await axe(p, `${id}/teselar cómo se forma (${nombre})`);
        await p.check('[name="ts-ver"][value="mosaico"]'); await p.evaluate(() => { const d = document.getElementById('ts-mas'); if (d) d.open = true; });   /* 6.3: las casillas, en «Más opciones» */ await p.check('#ts-sim'); await p.waitForTimeout(30);
        const se = await p.$$eval('#dib .ts-sim', x => x.length), sc = await p.$$eval('#dib .ts-cgiro', x => x.length), stx = await p.textContent('#ts-sim-txt');
        if (!((se > 0 || id === 'alhambra' || (ALIC && /Sin espejos/.test(stx))) && (id === 'samarcanda' ? sc === 0 : sc > 0) && /Espejos en|Sin espejos/.test(stx))) fallo(`${id}: Ver las simetrías mal (${se} espejos, ${sc} centros, «${stx}»)`); else ok++;
        await p.uncheck('#ts-sim');
        // 1.10 · Rosetas en rombo: figuras recortadas, más al subir, Colorear igual y vuelta a piezas
        if (await p.evaluate(i => !!PATS.find(x => x.id === i).sinRombo, id)) { if (await p.isVisible('[name="ts-forma"][value="rombo"]')) fallo(`${id}: sale «Rosetas en rombo» sin rosetas`); else ok++; } else {
        await p.check('[name="ts-forma"][value="rombo"]'); await p.waitForTimeout(50);
        const r0 = await p.$$eval('#dib .t0', x => x.length), c0 = await p.textContent('#ts-cuenta'), oc = await p.isHidden('#ts-piezas');
        await p.click('[data-rb="a"][data-d="1"]'); const r1 = await p.$$eval('#dib .t0', x => x.length), c1 = await p.textContent('#ts-cuenta');
        if (!(oc && r0 > 3 && r1 > r0 && /^4 rosetas/.test(c0) && /^6 rosetas/.test(c1))) fallo(`${id}: Teselar en rombo no recorta bien (${r0} → ${r1} figuras, «${c0}», «${c1}»)`); else ok++;
        // 1.15 · Módulo también en rombo: se marcan las piezas o módulos, recortados por las figuras
        if (await p.isHidden('#ts-mod')) fallo(`${id}: en rombo no se puede elegir el módulo`); else ok++;
        await p.evaluate(() => { const d = document.getElementById('ts-mas'); if (d) d.open = true; });   /* 6.3: las casillas, en «Más opciones» */ await p.check('#ts-marcar'); const mr0 = await p.$$eval('#dib g[clip-path] .ts-pieza, #dib g[clip-path] .borde, #dib g[clip-path] .ts-espejo', x => x.length);
        if (!(mr0 > 0)) fallo(`${id}: en rombo no se marcan las piezas`); else ok++;
        await p.click('[data-rb="a"][data-d="-1"]'); await axe(p, `${id}/teselar en rombo (${nombre})`);
        await p.goto(URL0 + `#e/${id}/colorear`); await p.waitForTimeout(150);
        const nc = await p.$$eval('#dib .cara', x => x.length);
        if (nc !== r0) fallo(`${id}: Colorear no sale recortado como en Teselar (${nc} figuras, ${r0} en Teselar)`); else ok++;
        await p.goto(URL0 + `#e/${id}/teselar`); await p.waitForTimeout(100); await p.check('[name="ts-forma"][value="obra"]'); }
      }
      // 1.9 · Kit de dibujo: zoom en Trazar, Teselar y Colorear y «Mantener la pantalla encendida» en Trazar
      if (tema === 'light' && id === IDS[0] && et !== 'papel' && et !== 'proyecto') {
        await p.goto(URL0 + `#e/${id}/${et}`); await p.waitForTimeout(100);
        await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(300); await p.evaluate(() => { const e = document.querySelector('.lienzo.encogido .enc-b'); if (e) e.click(); }); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('#lz [data-z="mas"]').click());   /* 7.0: el dibujo sin encoger, con su botón; el toque, sin desplazar la página */ await p.waitForTimeout(50);   // 6.7: con el dibujo sin encoger await p.waitForTimeout(50);
        const z1 = await p.evaluate(() => ({ a: document.getElementById('lz').classList.contains('ampliado'), t: getComputedStyle(document.getElementById('dib')).transform }));
        await p.click('#lz [data-z="normal"]'); await p.waitForTimeout(50);
        const z2 = await p.evaluate(() => document.getElementById('lz').classList.contains('ampliado'));
        if (!(z1.a && z1.t !== 'none' && !z2)) fallo(`${id}/${et}: el zoom no amplía o no vuelve al tamaño normal`); else ok++;
        if (et === 'trazar' && (await p.$$('#fila-enc')).length !== 1) fallo(`${id}: falta «Mantener la pantalla encendida»`); else if (et === 'trazar') ok++;
      }
      if (et === 'colorear' && tema === 'light') {
        // Las paletas de Estrellas y de Mosaicos, cada una con su tira de colores (1.5)
        const tiras = await p.$$eval('#paletas button', x => x.map(b => b.querySelectorAll('.pal-tira i').length));
        if (!(tiras.length >= 23 && tiras.every(n => n >= 2) && (n => ALIC ? n === 6 || n === 7 : n === 5)(new Set(await p.$$eval('#paletas .grupo-pal', x => x.map(g => g.textContent))).size)))   /* 3.36: «De una sola pintura» y, en los alicatados, «Como el original» y sus variantes */ fallo(`${id}: faltan paletas o su tira de colores (${tiras})`); else ok++;
        // Al elegir una paleta de Mosaicos (Alhambra) se pinta todo el mosaico con sus colores
        await p.evaluate(() => { const d = document.getElementById('mas-pal'); if (d) d.open = true; }); await p.click(await p.evaluate(() => `#paletas button[data-p="${PALETAS.findIndex(x => x.n === 'Alhambra' && !x.oculta)}"]`));
        const pint = await p.evaluate(() => { const l = [...document.querySelectorAll('#dib path.cara')].map(x => x.getAttribute('fill')); return [l.length, l.filter(f => f !== '#fffdf8').length, new Set(l).size]; });
        if (!(pint[0] > 0 && pint[1] === pint[0] && pint[2] >= 2)) fallo(`${id}: al elegir la paleta Alhambra no se pinta el mosaico (${pint})`); else ok++;
        if (id === IDS[0] || id === 'samarcanda') {
          // Carta de acuarela: los colores pasan a sus pinturas, el pincel muestra la carta y sale «Con qué pintar»
          await p.click('#cartas [data-cv="vg"]');
          const ca = await p.evaluate(() => { const c = new Set(CARTAS.vg.colores.map(x => x[3].toLowerCase())), l = [...document.querySelectorAll('#dib path.cara')].map(x => x.getAttribute('fill')); return [l.every(f => c.has(f)), document.querySelectorAll('#muestras button').length, document.querySelectorAll('#lista-pint li b').length, document.getElementById('con-que').hidden]; });
          if (!(ca[0] && ca[1] > 30 && ca[2] >= 2 && !ca[3])) fallo(`${id}: la carta de acuarela no pasa los colores o no da la lista (${ca})`); else ok++;
          await axe(p, `${id}/colorear con carta (${nombre})`);
          // Otro color: miniaturas (el tuyo, las paletas y 4 al azar); al elegir una se pinta el mosaico (no en Estrellas: descartado)
          if (EST && !ALIC) { if (await p.$('#otro')) fallo(`${id}: sale «Otro color» en Estrellas`); else ok++; } else {
          await p.click('#otro'); await p.waitForTimeout(100);
          // 3.89 · Variaciones: «Con esta paleta» (el tuyo y hasta 8 repartos), cada una con su contraste; fijar, grises y guardar
          const v1 = await p.evaluate(() => ({ n: document.querySelectorAll('#cmp-grid .cmp-op').length, con: [...document.querySelectorAll('#cmp-grid .var-con')].every(x => /^Contraste (alto|medio|bajo)$/.test(x.textContent) && /^[123]$/.test(x.dataset.n)) }));
          await p.waitForTimeout(400); await axe(p, `${id}/variaciones (${nombre})`);   // la ventana entra con una animación: se espera a que acabe
          await p.click('#var-gris'); const gr = await p.evaluate(() => document.getElementById('cmp-grid').classList.contains('grises') && document.getElementById('dib').classList.contains('grises')); await p.click('#var-gris');
          await p.click('#cmp-grid .cmp-op[data-i="1"]');
          const fj = await p.evaluate(() => { const c = [...document.querySelectorAll('#dib path.cara')].map(x => x.getAttribute('fill')); return c.length; });
          await p.check('#var-fijar'); await p.waitForTimeout(50);
          const n2 = await p.$$eval('#cmp-grid .cmp-op', x => x.length);
          await p.uncheck('#var-fijar');
          await p.click('#var-guardar'); await p.click('#var-modo [data-v="fav"]');
          const fav = await p.evaluate(() => [document.querySelectorAll('#cmp-grid .cmp-op').length, document.getElementById('var-n').textContent, document.getElementById('var-guardar').textContent]);
          await p.click('#var-guardar'); const fav2 = await p.$$eval('#cmp-grid .cmp-op', x => x.length);
          if (!(v1.n >= 4 && v1.con && gr && fj > 0 && n2 >= 2 && fav[0] === 1 && fav[1] === ' (1)' && fav[2] === 'Quitar de guardadas' && fav2 === 0)) fallo(`${id}: «Variaciones» no funciona (${JSON.stringify([v1, gr, n2, fav, fav2])})`); else ok++;
          await p.click('#var-modo [data-v="otras"]');
          const nop = await p.$$eval('#cmp-grid .cmp-op', x => x.length); await axe(p, `${id}/otro color (${nombre})`);
          await p.click('#cmp-grid .cmp-op[data-i="1"]');
          const tras = await p.evaluate(() => [...document.querySelectorAll('#dib path.cara')].filter(x => x.getAttribute('fill') !== '#fffdf8').length);
          await p.click('#cmp-otras'); const nop2 = await p.$$eval('#cmp-grid .cmp-op', x => x.length);
          await p.click('#cmp-cerrar');
          if (!(nop >= 18 && nop2 === nop && tras === pint[0] && await p.isHidden('#dlg-comparar'))) fallo(`${id}: «Otro color» no funciona (${nop}/${nop2} opciones, ${tras} pintadas)`); else ok++; }
          await p.click('#cartas [data-cv=""]');
          // Teclado: la flecha lleva a la pieza de al lado (una copia concreta, marcada con el borde grueso)
          await p.focus('#dib'); await p.keyboard.press('ArrowRight');
          const k1 = await p.evaluate(() => { const a = document.querySelector('#dib .cara.aqui'); return a && a.getAttribute('d'); });
          await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowDown');
          const k2 = await p.evaluate(() => { const a = document.querySelectorAll('#dib .cara.aqui'); return a.length === 1 && a[0].getAttribute('d'); });
          if (!(k1 && k2 && k1 !== k2)) fallo(`${id}: las flechas no llevan a la pieza de al lado`); else ok++;
          await p.locator('#borrar').focus();
        }
        await p.click('#paletas button[data-p="1"]'); await p.click('#borrar');
        const antes = await p.getAttribute('#dib path.cara', 'fill');
        await p.evaluate(() => { const c = document.querySelector('#dib path.cara'); c.dispatchEvent(new MouseEvent('click', { bubbles: true })); const f = (c.getAttribute('fill') || '').toLowerCase(), o = [...document.querySelectorAll('#bandeja-c [data-c]')].find(x => x.dataset.c.toLowerCase() !== f); if (o) o.click(); });   // 6.3: el toque abre la bandeja y se elige el color
        const despues = await p.getAttribute('#dib path.cara', 'fill');
        if (antes === despues) fallo(`${id}: al tocar una pieza no se pinta`); else ok++;
        // La misma pieza se pinta en todas sus copias del mosaico
        const copias = await p.evaluate(() => { const i = document.querySelector('#dib path.cara').dataset.i, l = [...document.querySelectorAll(`#dib path.cara[data-i="${i}"]`)]; return [l.length, new Set(l.map(x => x.getAttribute('fill'))).size]; });
        if (!(copias[0] > 1 && copias[1] === 1)) fallo(`${id}: la pieza no se pinta en todas sus copias (${copias})`); else ok++;
        await p.evaluate(() => { const e = document.querySelector('.lienzo.encogido .enc-b'); if (e) e.click(); }); await p.waitForTimeout(300); /* 7.0: el dibujo encogido esconde sus botones; «Agrandar el dibujo» los devuelve */ await p.click('#desh'); if (await p.getAttribute('#dib path.cara', 'fill') !== antes) fallo(`${id}: Deshacer no devuelve el color`); else ok++;
        // Piezas vecinas (kit 1.1): cada paleta dice si cumple; con la paleta, ningún choque que se pueda evitar;
        // «No dejar» no pinta una pieza del color de una vecina; «Arreglar choques» los quita
        if (tema === 'light' && (id === IDS[0] || id === 'samarcanda' || id === 'el-cairo' || id === 'shah-jahan')) {
          const est = await p.$$eval('#paletas button .pal-est', x => x.map(b => b.textContent));
          if (!((est.length === 0 || (est.length >= 23 && est.every(t => /Cumple|Falta/.test(t)))) &&   /* 3.81: si todas cumplen, no se dice */ /hacen falta al menos \d/.test(await p.textContent('#vec-nota')))) fallo(`${id}: las paletas no dicen si cumplen (${est.slice(0, 3)})`); else ok++;
          await p.click('#paletas button[data-p="1"]');
          const vec = () => p.evaluate(i => { const pat = PATS.find(x => x.id === i), { caras } = CARAS.calcular(pat), pv = caras.map(c => c.vec), cols = {}; document.querySelectorAll('#dib path.cara').forEach(x => cols[x.dataset.i] = x.getAttribute('fill')); const U = VECINAS.unidades(caras, pv, 'familia'); return VECINAS.choques(cols, pv).filter(([a, b]) => U.de[a] !== U.de[b]).length; }, id);
          if (await vec()) fallo(`${id}: la paleta deja piezas vecinas del mismo color`); else ok++;
          await p.click('#vec-modo [data-m="no"]');
          const bloq = await p.evaluate(async () => { const n = document.querySelectorAll('#muestras button').length; for (let k = 0; k < n; k++) { document.querySelectorAll('#muestras button')[k].click(); await new Promise(r => setTimeout(r, 20)); const x = document.querySelector('#dib path.cara'), a = x.getAttribute('fill'); x.dispatchEvent(new MouseEvent('click', { bubbles: true })); await new Promise(r => setTimeout(r, 20)); if (/No se ha pintado/.test(document.getElementById('vec-msg').textContent)) return [document.querySelector('#dib path.cara').getAttribute('fill') === a, document.querySelectorAll('#muestras button.choca').length, document.querySelectorAll('#dib .m-choque').length]; } return null; });
          if (!(bloq && bloq[0] && bloq[1] >= 1 && bloq[2] >= 1)) fallo(`${id}: «No dejar» pinta igual o no tacha ni marca (${bloq})`); else ok++;
          await p.click('#vec-modo [data-m="permitir"]'); await p.uncheck('#igual');
          await p.evaluate(() => { const l = [...document.querySelectorAll('#dib path.cara')]; for (const x of l.slice(0, 12)) x.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
          await p.check('#igual'); await p.click('#vec-modo [data-m="avisar"]'); await p.click('#arreglar');
          const tras = await vec(), msg = await p.textContent('#vec-msg');
          if (tras || !/Ya no hay|no hay nada|piezas iguales que se tocan/.test(msg)) fallo(`${id}: «Arreglar choques» deja ${tras} choques (${msg})`); else ok++;
          await axe(p, `${id}/colorear con choques (${nombre})`);
          await p.click('#borrar');
        }
      }
      if (et === 'colorear' && tema === 'light' && nombre === 'ordenador') {
        // 1.15: reflejos más oscuros, solo donde hay piezas reflejadas; cambia el color de algunas piezas y nada más
        const nR = await p.evaluate(i => MODULOS.reflejadas(PATS.find(x => x.id === i)).filter(Boolean).length, id);
        if ((await p.$('#refl-osc') !== null) !== nR > 0) fallo(`${id}: «Reflejos más oscuros» ${nR ? 'no sale' : 'sale sin reflejos'}`); else ok++;
        if (nR) {
          await p.click('#paletas button, [data-pal]').catch(() => {}); await p.waitForTimeout(50);
          const antes = await p.$$eval('#dib .cara', x => x.map(c => c.getAttribute('fill')));
          await p.check('#refl-osc'); await p.waitForTimeout(50);
          const despues = await p.$$eval('#dib .cara', x => x.map(c => c.getAttribute('fill')));
          const cambian = antes.filter((c, i) => c !== despues[i]).length, pint = antes.filter(c => c !== '#fffdf8').length;
          if (!(antes.length === despues.length && (pint === 0 || (cambian > 0 && cambian < antes.length)))) fallo(`${id}: reflejos más oscuros mal (${cambian} de ${antes.length} cambian, ${pint} pintadas)`); else ok++;
          await p.uncheck('#refl-osc');
        }
      }
      if (et === 'trazar' && tema === 'light' && nombre === 'ordenador') {
        // 1.6: medidas en cada paso, con la figura de partida en el papel en el paso 1
        await p.goto(URL0 + `#e/${id}/trazar`); await p.waitForTimeout(100); await alPrincipio(p); await p.click('#sig');
        const m1 = await p.evaluate(() => { const c = document.getElementById('med-paso'); return [c.hidden, c.textContent, !!c.querySelector('svg[role="img"]')]; });
        if (m1[0] || !/Radio de la circunferencia/.test(m1[1]) || !/Centro/.test(m1[1]) || !m1[2]) fallo(`${id}: el paso 1 no da las medidas ni la figura en el papel`); else ok++;
        // 1.15: medidas rotuladas sobre el dibujo (el radio del paso 1, en cm) y se pueden quitar
        // (el primer paso con circunferencia o arco: en el Magreb, el paso 1 es solo una línea)
        const kc = await p.evaluate(i => PATS.find(x => x.id === i).pasos.findIndex(q => (q.cons || []).some(e => e.t === 'c' || e.t === 'k')), id);
        for (let k = 0; k < kc; k++) await p.click('#sig');
        const md = await p.$$eval('#dib text.med', x => x.map(t => t.textContent)); await p.uncheck('#ver-med'); const md0 = await p.$$eval('#dib text.med', x => x.length); await p.check('#ver-med');
        if (!(md.length >= 1 && md.every(t => /^\d+,\d cm$/.test(t)) && md0 === 0)) fallo(`${id}: medidas sobre el dibujo mal (${md}, ${md0} sin ellas)`); else ok++;
        for (let k = 0; k < kc; k++) await p.click('#ant');
        let marcas = 0; const np = await p.evaluate(i => PATS.find(x => x.id === i).pasos.length, id);
        for (let k = 1; k < np; k++) { await p.click('#sig'); if (/Marcas en los lados/.test(await p.textContent('#med-paso'))) marcas++; }
        if (['el-cairo', 'magrebi', 'lisboa-rabat', 'malaga'].includes(id) && !(marcas >= 2)) fallo(`${id}: faltan las marcas en los lados de las líneas guía (${marcas} pasos)`); else ok++;
      }
      if (et === 'papel' && tema === 'light' && nombre === 'ordenador') {
        // 1.6: tamaño de la pieza por radio, lado, columnas o la más grande que quepa (3.10: se elige en «Tu papel»)
        await p.goto(URL0 + `#e/${id}/proyecto`); await p.waitForTimeout(100); 
        await p.evaluate(() => { const d = document.getElementById('pt-otras'); if (d) d.open = true; }); await p.click('#pt [data-v="lado"]'); await p.fill('#pv', '5'); await p.waitForTimeout(50);
        if (!/lado (corto )?5,0 cm/.test(await p.textContent('#pt-txt'))) fallo(`${id}: el tamaño por el lado no da 5 cm de lado`); else ok++;
        await p.evaluate(() => { const d = document.getElementById('pt-otras'); if (d) d.open = true; }); await p.click('#pt [data-v="columnas"]'); await p.fill('#pv', '3'); await p.waitForTimeout(50);
        if (!/caben unas 3 columnas/.test(await p.textContent('#pt-txt'))) fallo(`${id}: con 3 columnas no caben 3 columnas`); else ok++;
        await p.evaluate(() => { const d = document.getElementById('pt-otras'); if (d) d.open = true; }); await p.click(TAM); await p.fill('#pv', '40'); await p.waitForTimeout(50);
        if (await p.isHidden('#pt-aviso')) fallo(`${id}: una pieza enorme no avisa de que no cabe`); else ok++;
        await p.goto(URL0 + `#e/${id}/papel`); await p.waitForTimeout(100); await p.evaluate(() => { const d = document.getElementById('pq-mas'); if (d) d.open = true; }).catch(() => {}); await p.click('#pq [data-v="lapiz"]'); if (!(await p.isDisabled('#pdf'))) fallo(`${id}: deja hacer la plantilla de una pieza que no cabe`); else ok++;
        await axe(p, `${id}/papel con aviso (${nombre})`);
        await p.goto(URL0 + `#e/${id}/proyecto`); await p.waitForTimeout(100); await p.click('#pt-max'); if (!(await p.isHidden('#pt-aviso')) || await p.isDisabled('#pdf')) fallo(`${id}: «la más grande que quepa» no arregla el aviso`); else ok++;
        // Las medidas de Trazar siguen el tamaño elegido
        await p.evaluate(() => { const d = document.getElementById('pt-otras'); if (d) d.open = true; }); await p.click(TAM); await p.fill('#pv', '5');
        if (!ALIC) { await p.goto(URL0 + `#e/${id}/trazar`); await p.waitForTimeout(100); await alPrincipio(p); await p.click('#sig');
        if (!/Radio de la circunferencia\s*5,0 cm/.test(await p.textContent('#med-paso'))) fallo(`${id}: Trazar no usa el tamaño elegido en «En papel»`); else ok++; }
        // 1.9 · Kit de dibujo: en A3, la plantilla del mosaico también en hojas A4 (varias páginas); en A4, no
        if (id === IDS[0]) {
          await p.goto(URL0 + `#e/${id}/proyecto`); await p.waitForTimeout(100); await p.click('#pp button[data-v="A3"]'); await p.goto(URL0 + `#e/${id}/papel`); await p.waitForTimeout(100); await p.evaluate(() => { const d = document.getElementById('pq-mas'); if (d) d.open = true; }).catch(() => {}); await p.click('#pq [data-v="mosaico"]');
          if (await p.isHidden('#pdf-a4')) fallo(`${id}: en A3 no sale «En hojas A4»`); else ok++;
          const pags = await p.evaluate(() => new Promise(ok => { const o = URL.createObjectURL; URL.createObjectURL = b => { b.text().then(t => ok((t.match(/\/Type \/Page /g) || []).length)); URL.createObjectURL = o; return o.call(URL, b); }; document.getElementById('pdf-a4').click(); }));
          if (pags < 2) fallo(`${id}: la plantilla en hojas A4 tiene ${pags} páginas`); else ok++;
          await p.goto(URL0 + `#e/${id}/proyecto`); await p.waitForTimeout(100); await p.click('#pp button[data-v="A4"]'); await p.goto(URL0 + `#e/${id}/papel`); await p.waitForTimeout(100); 
          if (!(await p.isHidden('#pdf-a4'))) fallo(`${id}: en A4 sale «En hojas A4»`); else ok++;
        }
        // 1.15 · Módulo para calcar (si hay módulo mínimo) y marcas para calcar en el mosaico
        await p.goto(URL0 + `#e/${id}/papel`); await p.waitForTimeout(100); 
        const hayMod = await p.evaluate(i => !!MODULOS.de(PATS.find(x => x.id === i)).minimo, id);
        if ((await p.$('#pq [data-v="modulo"]') !== null) !== hayMod) fallo(`${id}: «Módulo para calcar» ${hayMod ? 'no sale' : 'sale sin módulo'}`); else ok++;
        await p.click('[data-pp="plantilla"]').catch(() => {}); await p.evaluate(() => { const d = document.getElementById('pq-mas'); if (d) d.open = true; }).catch(() => {}); await p.click('#pq [data-v="mosaico"]');
        await p.check('#pt-guias'); const gu = await p.$$eval('#vista .guias circle', x => x.length);   // 6.4: de partida sin marcas; se piden con la casilla
        await p.uncheck('#pt-guias'); const gu0 = await p.$$eval('#vista .guias circle', x => x.length);
        if (!(gu > 0 && gu0 === 0)) fallo(`${id}: marcas para calcar mal (${gu} rosetas con marcas, ${gu0} sin ellas)`); else ok++;
        for (const q of ['mosaico', 'lapiz', 'dibujo', ...(hayMod ? ['modulo'] : [])]) {
          await p.evaluate(() => { const d = document.getElementById('pq-mas'); if (d) d.open = true; }).catch(() => {}); await p.click(`#pq [data-v="${q}"]`);
          if (await p.isDisabled('#pdf')) { fallo(`${id}: el botón del PDF (${q}) está desactivado`); continue; }
          const tam = await p.evaluate(() => new Promise(ok => { const o = URL.createObjectURL; URL.createObjectURL = b => { ok(b.size); URL.createObjectURL = o; return o.call(URL, b); }; document.getElementById('pdf').click(); }));
          if (!(tam > 500)) fallo(`${id}: la plantilla en PDF (${q}) sale vacía`); else ok++;
        }
      }
    }
    if (errs.length) fallo(`errores en la consola (${nombre}, ${tema}): ${errs.slice(0, 3).join(' | ')}`); else ok++;
    await ctx.close();
  }
    // 3.72 · Lazo en el mosaico repetido: solo en los que tienen cruces de dos líneas; en El objetivo y en Pintar
  if (!ALIC) {
    const ctx = await b.newContext({ locale: 'es-ES', viewport: { width: 1280, height: 800 } }), p = await ctx.newPage();
    p.on('pageerror', e => fallo('lazo del mosaico: ' + e.message));
    await p.goto(URL0 + '#inicio'); await p.waitForTimeout(300);
    const ids = await p.evaluate(() => PATS.filter(x => x.rep).map(x => [x.id, !!x.cintaTrazado]));
    for (const [id, tiene] of ids) {
      await p.goto(URL0 + `#e/${id}/trazar`); await p.waitForTimeout(150);
      if ((await p.locator('#acabado-sel').count() > 0) !== tiene) { fallo(`${id}: ${tiene ? 'falta' : 'sobra'} «¿Cómo la quieres terminar?»`); continue; }
      if (!tiene) continue;
      // 6.0 · El acabado se elige en «1 · Empezar»
      await p.goto(URL0 + `#e/${id}/proyecto`); await p.waitForTimeout(150); await p.click('#acabado-ops [data-acabado="lazo"]');
      await p.goto(URL0 + `#e/${id}/trazar`); await p.waitForTimeout(150);
      const lazo = await p.locator('#dib .cinta-cruces line').count();
      if (!lazo) fallo(`${id}: con lazo, El objetivo no enseña la cinta`); else ok++;
      await p.goto(URL0 + `#e/${id}/colorear`); await p.waitForTimeout(250);
      if (await p.locator('#dib .lazo-pintado .cinta-cruces line').count() !== lazo || !await p.locator('#dib path.cara').count() || await p.locator('#cc-rib').count() !== 1) fallo(`${id}: Pintar con lazo no enseña piezas, cinta y colores de la cinta`); else ok++;
      await p.goto(URL0 + `#e/${id}/proyecto`); await p.waitForTimeout(150);
      await p.click('#acabado-ops [data-acabado="alicatado"]');
    }
    await ctx.close();
  }
  await b.close();
  console.log(`Navegador: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
