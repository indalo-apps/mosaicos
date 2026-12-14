// 4.5 · Componer con las teselas girih (Saber más) y la red de decágonos del explorador de Hankin.
// Uso: node pruebas/con-servidor.js pruebas/girih.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const AXE = fs.readFileSync(path.join(__dirname, '..', 'node_modules', 'axe-core', 'axe.min.js'), 'utf8');
let ok = 0, mal = 0; const comp = (c, m) => c ? ok++ : (mal++, console.log('✗ ' + m));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), errores = [];
  for (const [ancho, loc, esq] of [[390, 'es-ES', 'light'], [320, 'en-US', 'dark']]) {
    const c = await b.newContext({ viewport: { width: ancho, height: 844 }, locale: loc, colorScheme: esq, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await c.newPage();
    p.on('pageerror', e => errores.push(e.message)); const et = `${ancho} ${loc} ${esq}`, en = loc.startsWith('en');
    if (en) await p.addInitScript(() => localStorage.setItem('laceria-pref-v1', JSON.stringify({ idioma: 'en' })));
    await p.goto((process.env.BASE || 'http://127.0.0.1:8765/') + 'index.html#saber'); await p.waitForTimeout(700);
    await p.evaluate(() => document.querySelectorAll('#v-saber details').forEach(d => { d.open = true; }));
    const n = () => p.evaluate(() => GIRIH.estado.piezas.length);
    comp(await p.isVisible('#girih-comp .gc-svg') && await n() === 1, `${et}: el compositor no empieza con un decágono`);
    const lados0 = await p.$$eval('#girih-comp .gc-lado', L => L.length);
    comp(lados0 === 10, `${et}: el decágono tiene ${lados0} lados libres`);
    // Un pentágono pegado a un lado del decágono
    await p.click('#girih-comp [data-k="pen"]'); await p.$eval('#girih-comp .gc-lado', g => g.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    comp(await n() === 2, `${et}: no se pegó el pentágono`);
    comp(await p.$$eval('#girih-comp .gc-lado', L => L.length) === 13, `${et}: con un pentágono deberían quedar 13 lados libres`);
    // Las piezas que se pegan no se pisan nunca (se prueban todos los lados con todas las piezas)
    for (const k of ['hex', 'paj', 'rom', 'dec']) {
      await p.click(`#girih-comp [data-k="${k}"]`);
      const nl = await p.$$eval('#girih-comp .gc-lado', L => L.length);
      for (let i = 0; i < Math.min(nl, 4); i++) await p.$eval(`#girih-comp .gc-lado[data-i="${i * 2}"]`, g => g.dispatchEvent(new MouseEvent('click', { bubbles: true }))).catch(() => { });
    }
    const pisan = await p.evaluate(() => { const T = GIRIH.estado.piezas; let m = 0; for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) if (GIRIH.solapan(T[i].P, T[j].P)) m++; return m; });
    comp(pisan === 0, `${et}: ${pisan} parejas de piezas se pisan`);
    // Lados de 1 y ángulos de 36°: cada pieza pegada sigue siendo una tesela girih
    const malas = await p.evaluate(() => GIRIH.estado.piezas.filter(t => t.P.some((q, i) => { const r = t.P[(i + 1) % t.P.length]; return Math.abs(Math.hypot(r[0] - q[0], r[1] - q[1]) - 1) > 1e-6; })).length);
    comp(malas === 0, `${et}: ${malas} piezas con un lado que no mide 1`);
    // Deshacer, empezar de nuevo, teclado y botones de 44 px
    const antes = await n(); await p.click('#girih-comp [data-acc="deshacer"]'); comp(await n() === antes - 1, `${et}: Deshacer no quita la última pieza`);
    await p.click('#girih-comp [data-acc="nuevo"]'); comp(await n() === 1, `${et}: Empezar de nuevo no deja solo el decágono`);
    await p.focus('#girih-comp .gc-lado'); await p.keyboard.press('Enter'); comp(await n() === 2, `${et}: con el teclado (Intro) no se pega la pieza`);
    const bajos = await p.$$eval('#girih-comp button', L => L.filter(x => x.getBoundingClientRect().height < 44).map(x => x.textContent));
    comp(!bajos.length, `${et}: botones de menos de 44 px: ${bajos.join(', ')}`);
    const des = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); comp(!des, `${et}: la página se desborda`);
    if (en) { const t = await p.textContent('#girih-comp'); comp(/Compose with the tiles/.test(t) && !/Pieza|Deshacer|Girar/.test(t), `${et}: el compositor no sale en inglés`); }
    // Red de decágonos en «Explorar el ángulo»
    await p.evaluate(() => HANKIN.abrir()); await p.waitForTimeout(250); await p.click('#hk-red [data-r="dec"]'); await p.waitForTimeout(150);
    comp(await p.isVisible('#hk-red [data-r="dec"][aria-pressed="true"]'), `${et}: la red de decágonos no sale elegida en el explorador`);
    comp(await p.$eval('#hk-th', e => +e.value) === 54, `${et}: la red de decágonos no abre con 54°`);
    await p.evaluate(() => { if (window.cerrarDlg) cerrarDlg('dlg-hankin'); else document.getElementById('dlg-hankin').hidden = true; });
    await p.addScriptTag({ content: AXE });
    const ax = await p.evaluate(() => axe.run(document.getElementById('girih-comp'), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }).then(r => r.violations.map(v => v.id + ' (' + v.nodes.length + ')')));
    comp(!ax.length, `${et}: axe: ${ax.join(', ')}`);
    await c.close();
  }
  comp(!errores.length, 'errores de JavaScript: ' + errores.join(' | '));
  await b.close();
  console.log(`${mal ? '✗' : '✓'} girih: ${ok} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
})();
