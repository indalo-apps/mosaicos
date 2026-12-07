// 3.48 · El glosario con más dibujos: cada término con dibujo lo tiene (en castellano y en inglés, claro y oscuro),
// con su pie, sin errores, y los costadillos y las aspillas con sus dos líneas sobre un zafate. axe con el glosario abierto.
// Uso: node pruebas/con-servidor.js pruebas/glosario.js
const { chromium } = require('playwright'), fs = require('fs');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const CON = ['Alfardón', 'Almendrilla', 'Candilejo', 'Sino', 'Zafate (o azafate)', 'Rueda', 'Costadillo', 'Aspilla', 'Alicer', 'Tesela', 'Alicatado', 'Mosaico', 'Teselar', 'Lacería (o lazo)',
  'Alfarje', 'Artesonado', 'Armadura', 'Alhanía', 'Qubba', 'Iwán', 'Mocárabe', 'Arista (azulejo de)', 'Ataujerado', 'Sebka', 'Yesería'];

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  for (const [loc, cs] of [['es-ES', 'light'], ['en-GB', 'dark']]) {
    const errs = [];
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, locale: loc, colorScheme: cs });
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(U + 'index.html'); await p.waitForTimeout(1200);
    await p.click('#btn-glosario'); await p.waitForTimeout(500);
    const R = await p.evaluate(() => [...document.querySelectorAll('#glo-lista dd')].map(d => {
      const dt = d.previousElementSibling, sv = d.querySelector('.glo-img svg'), fc = d.querySelector('figcaption');
      const es = (d.querySelector('small') || {}).textContent;
      return { t: (es ? es.replace(/^Spanish:\s*/, '') : dt.textContent).trim(), sv: !!sv, piezas: sv ? sv.querySelectorAll('polygon,path,rect,line,ellipse,circle').length : 0,
        pie: fc ? fc.textContent.trim() : '', oculto: sv ? sv.getAttribute('aria-hidden') === 'true' : true, ancho: sv ? Math.round(sv.getBoundingClientRect().width) : 0,
        lineas: sv ? sv.querySelectorAll('line[stroke="#1d2726"]').length : 0, nan: sv ? /NaN|undefined/.test(sv.outerHTML) : false };
    }));
    const tag = `${loc}, ${cs}`;
    const conDib = R.filter(r => r.sv);
    ok(conDib.length >= CON.length, `${tag}: ${conDib.length} términos con dibujo (antes 6; se esperan ${CON.length})`);
    const faltan = CON.filter(t => !R.find(r => r.t === t && r.sv));
    ok(!faltan.length, `${tag}: todos los términos previstos llevan dibujo${faltan.length ? ' (faltan: ' + faltan.join(', ') + ')' : ''}`);
    { const v = conDib.filter(r => r.piezas < 5 || r.nan); ok(!v.length, `${tag}: ningún dibujo vacío ni con números rotos ${v.map(r => r.t + ' (' + r.piezas + (r.nan ? ', NaN' : '') + ')').join(', ')}`); }
    ok(conDib.every(r => r.pie.length > 15 && !/\{[nl]\}|undefined/.test(r.pie)), `${tag}: cada dibujo con su pie, sin huecos sin rellenar`);
    ok(conDib.every(r => r.oculto && r.ancho >= 100), `${tag}: los dibujos, ocultos al lector de pantalla (los explica el pie) y de 100 px o más`);
    const L = t => (R.find(r => r.t === t) || {}).lineas;
    ok(L('Costadillo') === 2 && L('Aspilla') === 2, `${tag}: costadillos y aspillas con sus dos líneas gruesas (${L('Costadillo')} y ${L('Aspilla')})`);
    if (loc === 'en-GB') ok(conDib.every(r => !/ en | las | los |Las |Los /.test(r.pie)), `${tag}: los pies, en inglés`);
    await p.fill('#glo-buscar', loc === 'es-ES' ? 'qubba' : 'dome'); await p.waitForTimeout(200);
    ok(await p.evaluate(() => document.querySelectorAll('#glo-lista .glo-img svg').length === 1), `${tag}: al buscar, el dibujo sale con su término`);
    await p.fill('#glo-buscar', ''); await p.waitForTimeout(200);
    await p.addScriptTag({ content: AXE });
    const ax = await p.evaluate(() => axe.run(document.getElementById('dlg-glosario'), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] }).then(r => r.violations.map(v => v.id + ': ' + v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', '))));
    ok(!ax.length, `${tag}: axe sin avisos con el glosario abierto ${ax.join(' | ')}`);
    ok(!errs.length, `${tag}: sin errores en la página ${errs.slice(0, 2).join(' | ')}`);
    await p.close();
  }
  await b.close();
  console.log(mal ? `✗ Glosario: ${mal} fallo(s)` : '✓ Glosario: todo bien');
  process.exit(mal ? 1 : 0);
})();
