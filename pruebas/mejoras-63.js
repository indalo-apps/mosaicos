// 6.3 · Mejoras del análisis de la 6.2 (puntos 1, 4 a 17 y 21): bandeja de colores al tocar una pieza, franja bajo las pestañas
// pegadas, iPhone en horizontal, iconos de línea, reloj en la cabecera, ayuda de los botones solo al pulsarlos, explicaciones
// plegadas, dificultad en la lista, «Tu obra» plegada, final de Terminar, Trazar y Teselar más cortos, la obra en cuatro pasos,
// medidas con «− +», la prueba de valores en Pintar › Más y versiones de un dibujo.
const { chromium } = require('playwright');
require('./abrir-ajustar')(chromium);   // 7.1: lo plegado en «Ajustar», a la vista
const BASE = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', hasTouch: true, isMobile: true }); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 1200) => { await p.goto(BASE + u); await p.waitForTimeout(ms); };
  const EMO = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{23E9}-\u{23FA}]/u;
  const emojis = () => p.evaluate(re => { const R = new RegExp(re, 'u'), o = [], w = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const el = n.parentElement; if (!el || el.closest('script,style,svg,[aria-hidden=true]') || !el.checkVisibility()) continue; if (R.test(n.nodeValue)) o.push(n.nodeValue.trim().slice(0, 30)); } return o; }, EMO.source);

  // 1 · Pintar: el primer toque abre la bandeja y no pinta; sin cambiar de pestaña
  await ir('alicatados.html#e/zaguan/colorear');
  ok(await p.isHidden('#bandeja') && await p.isHidden('#ayuda-rd'), '1 y 9 · Pintar empieza sin la bandeja y sin la explicación de los botones redondos');
  const f0 = await p.evaluate(() => document.querySelector('#dib .cara[data-i="1"]').getAttribute('fill'));
  await p.evaluate(() => document.querySelector('#dib .cara[data-i="1"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(200);
  ok(await p.isVisible('#bandeja') && await p.getAttribute('#pp-t-paletas', 'aria-selected') === 'true' && await p.evaluate(() => document.querySelector('#dib .cara[data-i="1"]').getAttribute('fill')) === f0, '1 · Al tocar: bandeja abierta, sigue en «Colores» y la pieza sin pintar');
  const nB = await p.$$eval('#bandeja-c button', x => x.length); ok(nB >= 2 && await p.evaluate(() => [...document.querySelectorAll('#bandeja-c button')].every(b => b.getBoundingClientRect().width >= 44)), `1 · La bandeja trae los colores de la paleta (${nB}), de 44 px`);
  const cU = await p.evaluate(() => { const f = (document.querySelector('#dib .cara[data-i="1"]').getAttribute('fill') || '').toLowerCase(); return [...document.querySelectorAll('#bandeja-c [data-c]')].map(b => b.dataset.c).find(c => c.toLowerCase() !== f); });
  await p.click(`#bandeja-c [data-c="${cU}"]`); await p.waitForTimeout(200);
  ok(((await p.evaluate(() => document.querySelector('#dib .cara[data-i="1"]').getAttribute('fill'))) || '').toLowerCase() === cU.toLowerCase(), '1 · El color elegido en la bandeja va a la pieza tocada');
  await p.click('#bandeja-x'); await p.waitForTimeout(150); ok(await p.isHidden('#bandeja'), '1 · ✕ cierra la bandeja');
  // 9 · La explicación de «En grises» sale al pulsarlo
  await p.click('#ver-gris'); await p.waitForTimeout(150); ok(await p.isVisible('#ayuda-rd') && /En grises/.test(await p.textContent('#ayuda-rd')), '9 · «En grises» explica qué hace al pulsarlo'); await p.click('#ver-gris');
  // 9 · Acuarela: los párrafos largos, plegados
  await p.click('[data-pp="plan"]'); await p.waitForTimeout(200);
  ok(await p.$$eval('#pp-plan details.expl', x => x.length) >= 2 && /Cómo se calcula/.test(await p.textContent('#pp-plan')), '9 · Acuarela: explicaciones plegadas en «Cómo se calcula» y «Para qué sirve»');
  // 17 · La prueba de valores, en Pintar › Más
  await p.click('[data-pp="mas"]'); await p.waitForTimeout(200); ok(await p.isVisible('#va-tarj'), '17 · Pintar › Más lleva la prueba de valores');
  // 8 · El reloj, en la cabecera
  ok(await p.evaluate(() => document.getElementById('cab').contains(document.getElementById('crono-b'))) && await p.getAttribute('#crono-b', 'aria-label') === 'Contar el tiempo', '8 · El reloj va en la cabecera, con su nombre');
  ok(!(await emojis()).length, '7 · Pintar sin emojis a la vista: ' + (await emojis()).join(' | '));
  // 4 · Las pestañas pegadas llevan la franja; arriba del todo no
  ok(!(await p.evaluate(() => document.querySelector('.pp-pest').classList.contains('pegada'))), '4 · Arriba del todo, sin la franja (no tapa el texto de encima)');
  await p.evaluate(() => scrollTo(0, 600)); await p.waitForTimeout(200);
  ok(await p.evaluate(() => document.querySelector('.pp-pest').classList.contains('pegada')), '4 · Al bajar, las pestañas pegadas llevan la franja');

  // 13 · Trazar: «Empezar ›» en la primera pantalla y la descripción, debajo
  await ir('alicatados.html#e/zaguan/trazar');
  ok(await p.evaluate(() => { const e = [...document.querySelectorAll('button')].find(x => x.checkVisibility() && /^\s*Empezar\s*›/.test(x.textContent)); return !!e && e.getBoundingClientRect().top <= innerHeight - 30; })   /* 7.0: en el iPhone va en la barra fija de abajo, : basta con que se vea entero o casi */, '13 · Trazar: «Empezar ›» en la primera pantalla');
  ok(await p.evaluate(() => !!document.querySelector('#pp-paso #intro-tarj .intro')), '13 · La descripción del patrón va en «Sobre este patrón», debajo');

  // 14 · Teselar
  await ir('alicatados.html#e/zaguan/teselar');
  ok(await p.evaluate(() => document.getElementById('pp-porque').contains(document.getElementById('ts-grupo'))), '14 · El grupo de simetría va en «Por qué así»');
  ok(await p.evaluate(() => { const d = document.getElementById('ts-mas'); return !!d && d.contains(document.getElementById('ts-sim')) && !d.open; }), '14 · Las casillas y el juego, en «Más opciones» (plegado)');
  ok(await p.isHidden('#ts-rap'), '14 · 6.6: sin «Rápido» (el mosaico es el de «Empezar»)');

  // 10 · Lista de alicatados: la dificultad y sin título repetido
  await ir('alicatados.html');
  ok(await p.evaluate(() => /Fácil|Media|Difícil/.test(document.querySelector('.galeria').innerText) && !/Pieza:/.test(document.querySelector('.galeria').innerText)), '10 · Las tarjetas de los alicatados dicen la dificultad');
  ok(await p.evaluate(() => [...document.querySelectorAll('main h2')].filter(h => !h.classList.contains('sr-only') && /^Alicatados del/.test(h.textContent)).length === 0), '10 · Sin «Alicatados» dos veces seguidas');
  { const bp = await p.$('.banda p'); ok(!bp || /pintar/.test(await bp.textContent()), '10 · El subtítulo dice «pintar», como la etapa (6.7: la lista de alicatados es la de la portada)'); }

  // 16 · Medidas con − +
  await ir('alicatados.html#e/zaguan/proyecto');
  const num = async s => +String(await p.inputValue(s)).replace(',', '.'); const pm0 = await num('#pm');
  await p.click('#pm + .cm-b, .cm-paso:has(#pm) .cm-b:last-of-type').catch(() => {}); await p.waitForTimeout(200);
  ok(await p.isVisible('.cm-paso:has(#pm) .cm-u') && await num('#pm') === pm0 + 0.5, `16 · El margen con «− +» y «cm» (${pm0} → ${await p.inputValue('#pm')})`);
  // 21 · Versiones
  await p.click('[data-pp="mas"]'); await p.waitForTimeout(150);
  await p.click('#ver-dup'); await p.waitForTimeout(200);
  ok(/Versión 2/.test(await p.textContent('#ver-act')) && await p.$$eval('#ver-lista li', x => x.length) === 1, '21 · «Duplicar» deja la versión 1 en la lista y sigue con la 2');
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('alicatados-v1')); s.p.zaguan.palN = 'otra'; localStorage.setItem('alicatados-v1', JSON.stringify(s)); });
  await p.click('#ver-lista [data-va="0"]'); await p.waitForTimeout(900);
  ok(/Versión 1/.test(await p.textContent('#ver-act')) && /Versión 2/.test(await p.textContent('#ver-lista')), '21 · «Abrir» cambia a la versión 1 y la 2 pasa a la lista');
  await ir('index.html#mis'); ok(/2 versiones/.test(await p.textContent('#lista-mis')), '21 · «Mis dibujos» dice cuántas versiones hay');

  // 15 · Empezar con una obra: cuatro pasos
  await ir('alicatados.html#e/zaguan/proyecto');
  await p.evaluate(() => { const b = document.querySelector('#plan [data-v="obra"]'); if (b) b.click(); }); await p.waitForTimeout(900);
  ok(await p.isVisible('#po-nav') && await p.$$eval('#po-nav button', x => x.length) === 4 && await p.isVisible('#mr-tarj') && await p.isHidden('#fo-tarj'), '15 · Obra: cuatro pasos; en el primero, el marco (lo demás, oculto)');
  await p.click('#po-sig'); await p.waitForTimeout(200); ok(await p.isVisible('#fo-tarj') && await p.isHidden('#mr-tarj') && await p.getAttribute('#po-nav [data-po="1"]', 'aria-current') === 'step', '15 · «Siguiente» lleva a la hoja');
  await p.click('#po-todo'); await p.waitForTimeout(900); ok(await p.isVisible('#mr-tarj') && await p.isVisible('#fo-tarj') && !(await p.$('#po-nav')), '15 · «Ver los cuatro pasos juntos» lo enseña todo');
  await p.click('#po-todo'); await p.waitForTimeout(900);
  // 11 · «Tu obra», plegada
  ok(await p.evaluate(() => { const d = document.querySelector('#prog details'); return !!d && !d.open && document.getElementById('prog').getBoundingClientRect().height < 90; }), '11 · «Tu obra: n de 12» plegada (menos de 90 px)');
  // 12 · Terminar acaba con «Obra terminada» y «Otro patrón»
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('alicatados-v1')); delete s.p.zaguan.plan; localStorage.setItem('alicatados-v1', JSON.stringify(s)); });
  await ir('alicatados.html#e/zaguan/obra');
  ok(await p.isVisible('#pie-otro'), '12 · El pie de la última etapa lleva «Otro patrón ›»');
  await p.evaluate(() => { const pn = document.getElementById('diario-tarj').closest('.pp-panel'); if (pn) document.querySelector(`[data-pp="${pn.id.slice(3)}"]`).click(); }); await p.waitForTimeout(200); await p.click('#diario-g'); await p.waitForTimeout(600);
  ok(await p.isVisible('#fin-obra') && /Obra terminada/.test(await p.textContent('#fin-obra')) && await p.isVisible('#fin-otro'), '12 · Al guardar en el diario: «Obra terminada» con «Otro patrón parecido ›»');
  await p.click('#fin-otro'); await p.waitForTimeout(900); ok(/#e\/(?!zaguan)/.test(p.url()), '12 · «Otro patrón parecido» abre otro alicatado');

  // 5 · iPhone en horizontal: el dibujo empieza en la primera pantalla
  await p.setViewportSize({ width: 844, height: 390 }); await ir('alicatados.html#e/zaguan/colorear');
  ok(await p.evaluate(() => { const d = document.querySelector('#lz svg.dib').getBoundingClientRect(); return d.top < 260 && document.documentElement.scrollWidth <= 844; }), '5 · En horizontal, el dibujo empieza antes de la mitad de la pantalla');
  ok(await p.evaluate(() => { const t = document.querySelector('.etapas'); return [...t.children].every(x => x.getBoundingClientRect().height <= 44); }), '5 · En horizontal, las etapas en una fila baja');

  ok(!errs.length, 'Sin errores de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); process.exit(mal ? 1 : 0);
})();
