// Formas del módulo en Teselar (3.4), en el navegador: cada botón cambia el dibujo, el rótulo, la explicación
// y la medida de «Imprimir», sin errores; solo salen las formas que admite cada alicatado.
// Uso: node pruebas/con-servidor.js pruebas/formas-navegador.js
const { chromium } = require('playwright');
const URL0 = 'http://127.0.0.1:8765/';
let ok = 0, mal = 0; const comprobar = (c, m) => { if (c) ok++; else { mal++; console.log('✗ ' + m); } };
const CASOS = {
  arrayanes: { formas: ['hex', 'tri', 'rombo', 'rect'], chip: { hex: /módulos hexagonales/, tri: /el triángulo y su reflejo/, rombo: /rombos · el primero/, rect: /rectángulos · el primero/ }, papel: { rombo: /de lado \(rombo de 60° y 120°\)/, rect: /× [\d,]+ cm \(rectángulo\)/ } },
  felipe: { formas: ['cuad', 'rombo', 'rect'], chip: { cuad: /módulos · el primero/, rombo: /cuadrado girado 45°/, rect: /rectángulos de 2 × 1/ }, papel: { rombo: /de lado \(rombo; diagonales/, rect: /\(rectángulo de 2 × 1\)/ } },
  zaguan: { formas: ['cuad', 'rombo'], chip: { cuad: /módulos · el primero/, rombo: /rombos, uno resaltado/ }, papel: { rombo: /de lado \(rombo; diagonales/ } }
};
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1100, height: 850 }, locale: 'es-ES' })).newPage(); const errs = []; await p.addInitScript(() => { try { localStorage.setItem('mosaicos-etapas-viejas', '1'); } catch (e) { } });
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  for (const [id, C] of Object.entries(CASOS)) {
    await p.goto(URL0 + `#a/${id}/teselar`); await p.waitForTimeout(600);
    const fs = await p.$$eval('#ts-forma [data-forma]', x => x.map(b => b.dataset.forma));
    comprobar(JSON.stringify(fs) === JSON.stringify(C.formas), `${id}: formas ${fs}`);
    for (const fo of C.formas) {
      await p.click(`#ts-forma [data-forma="${fo}"]`); await p.waitForTimeout(250);
      const st = await p.evaluate(f => ({ on: document.querySelector(`#ts-forma [data-forma="${f}"]`).getAttribute('aria-pressed'), foco: document.activeElement && document.activeElement.dataset.forma, chip: document.getElementById('ts-chip').textContent, como: document.getElementById('ts-como').textContent, hi: document.querySelectorAll('#tssvg [fill="#e0a526"]').length }), fo);
      comprobar(st.on === 'true' && st.foco === fo, `${id}/${fo}: el botón no queda pulsado o pierde el foco`);
      comprobar(C.chip[fo].test(st.chip), `${id}/${fo}: rótulo «${st.chip}»`);
      comprobar(st.como.length > 30, `${id}/${fo}: falta la explicación`);
      comprobar(st.hi >= 1, `${id}/${fo}: no se resalta ninguna forma`);
      if (C.papel[fo]) {
        await p.click('#tab-btn-imprimir, [data-tab="imprimir"], .tabs [data-etapa="imprimir"]').catch(() => p.goto(URL0 + `#a/${id}/imprimir`)); await p.waitForTimeout(400);
        const txt = await p.textContent('#pp-res');
        comprobar(C.papel[fo].test(txt), `${id}/${fo}: «Imprimir» no da la medida de la forma (${(txt.match(/Cada módulo.{0,60}/) || [''])[0]})`);
        await p.goto(URL0 + `#a/${id}/teselar`); await p.waitForTimeout(400);
      }
    }
    await p.click(`#ts-forma [data-forma="${C.formas[0]}"]`);
  }
  // Una forma elegida que no vale para el siguiente alicatado vuelve a la del libro
  await p.goto(URL0 + '#a/arrayanes/teselar'); await p.waitForTimeout(500); await p.click('#ts-forma [data-forma="tri"]');
  await p.goto(URL0 + '#a/felipe/teselar'); await p.waitForTimeout(500);
  comprobar(await p.getAttribute('#ts-forma [data-forma="cuad"]', 'aria-pressed') === 'true', 'Tras el triángulo, un alicatado de red cuadrada no vuelve al cuadrado');
  comprobar(!errs.length, 'Errores: ' + errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(`Formas en el navegador: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
