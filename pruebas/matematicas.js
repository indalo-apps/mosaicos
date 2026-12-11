// 3.54 · Matemáticas: comprueba las cuentas del apartado (sin navegador) y que la pantalla se pinta y responde (con navegador).
const M = require('../src/js/matematicas.js');
let mal = 0; const ok = (c, m) => { if (!c) { mal++; console.log('✗ ' + m); } };
// Gauss–Wantzel: los n de 3 a 40 que se construyen con regla y compás
ok(JSON.stringify([...Array(38).keys()].map(i => i + 3).filter(M.constructible)) === JSON.stringify([3, 4, 5, 6, 8, 10, 12, 15, 16, 17, 20, 24, 30, 32, 34, 40]), 'n construibles de 3 a 40');
ok(M.constructible(255) && !M.constructible(9) && !M.constructible(7) && !M.constructible(257 * 3 * 3), 'casos sueltos de Gauss–Wantzel');
ok(Math.abs(M.cuerda(10, 6) - 10) < 1e-9 && Math.abs(M.cuerda(1, 4) - Math.SQRT2) < 1e-9, 'cuerda del hexágono (= radio) y del cuadrado (√2)');
// 17 maneras de sumar 360°, 10 con teselación
const V = M.vertices(); ok(V.length === 17, 'hay 17 combinaciones que suman 360° (' + V.length + ')');
ok(V.filter(v => M.tesela(v).length).length === 10 && M.TESELAN.length === 11, '10 combinaciones con 11 teselaciones');
ok(V.every(v => Math.abs(v.reduce((s, n) => s + M.ang(n), 0) - 360) < 1e-9), 'todas suman 360°');
// restricción cristalográfica
ok(JSON.stringify(M.ORDENES_RED) === '[1,2,3,4,6]', 'giros de red 1, 2, 3, 4, 6');
ok(M.cabenEn(5).length === 0 && M.cabenEn(7).length === 0 && JSON.stringify(M.cabenEn(10)) === '[2]' && JSON.stringify(M.cabenEn(8)) === '[2,4]' && JSON.stringify(M.cabenEn(12)) === '[2,3,4,6]' && JSON.stringify(M.cabenEn(9)) === '[3]', 'qué giros de red dividen a n');
// anchuras exactas
const S2 = Math.SQRT2, S3 = Math.sqrt(3);
ok(Math.abs(M.anchura(4) - 1) < 1e-12 && Math.abs(M.anchura(6) - S3) < 1e-12 && Math.abs(M.anchura(8) - (1 + S2)) < 1e-12 && Math.abs(M.anchura(10) - Math.sqrt(5 + 2 * Math.sqrt(5))) < 1e-12 && Math.abs(M.anchura(12) - (2 + S3)) < 1e-12, 'anchuras exactas de los polígonos pares');
if (typeof process !== 'undefined' && !process.env.BASE) { console.log(mal ? '✗ ' + mal + ' fallos' : '✓ cuentas de Matemáticas'); process.exit(mal ? 1 : 0); }
(async () => {
  const { chromium } = require('playwright'), b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
  for (const loc of ['es-ES', 'en-US']) {
    const p = await b.newPage({ locale: loc, viewport: { width: 390, height: 844 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(process.env.BASE + 'index.html#aprende'); await p.waitForTimeout(300);   // 3.94: Matemáticas, en «Aprender»
    await p.click('a[href="#matematicas"]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => location.hash) === '#matematicas' && await p.locator('#mates > details').count() === 6, loc + ': la pantalla tiene 6 temas');
    const vertice = p.locator('#mates > details').first();
    ok(await vertice.getAttribute('data-i') === '1' && await vertice.getAttribute('open') !== null, loc + ': el vértice es el primer tema y empieza abierto');
    ok((await vertice.textContent()).includes('90° + 135° + 135° = 360°') && await p.locator('#mat-vertice polygon').count() === 3, loc + ': tres piezas con la suma de ángulos de 4.8.8');
    await p.click('#mat-extender');
    ok(await p.locator('#mat-vertice polygon.mat-vecina').count() > 0 && await p.getAttribute('#mat-extender', 'aria-pressed') === 'true', loc + ': extiende el mosaico');
    await p.click('#mat-extender');
    ok(await p.locator('#mat-vertice polygon').count() === 3, loc + ': vuelve al vértice');
    await p.click('#mates [data-i="1"] [data-mat-hankin]');
    ok(await p.locator('#dlg-hankin').isVisible() && await p.getAttribute('#hk-red [data-r="oct"]', 'aria-pressed') === 'true', loc + ': abre Hankin con 4.8.8');
    await p.click('#hk-x');
    await p.evaluate(() => document.querySelectorAll('#mates details').forEach(d => d.open = true));
    for (const [n, posible] of [[5, true], [8, true], [7, false]]) {
      await p.click(`[data-mat-n="${n}"]`);
      ok((await p.textContent('#mat-txt')).includes(posible ? '✓' : '✗') && await p.getAttribute(`[data-mat-n="${n}"]`, 'aria-pressed') === 'true', loc + ': acceso directo a ' + n);
    }
    for (let i = 0; i < 3; i++) await p.click('#mat-n-menos');          // 7 → 4
    ok((await p.textContent('#mat-txt')).includes('4 = 2'), loc + ': 4 = 2² se pinta');
    await p.click('#mat-n-mas'); await p.click('#mat-n-mas');             // 6
    await p.fill('#mat-R', '10'); ok((await p.textContent('#mat-txt')).includes(loc === 'es-ES' ? 'cuerda 10 cm' : 'chord 10 cm'), loc + ': la cuerda del hexágono con radio 10 mide 10 cm');
    for (let i = 0; i < 3; i++) await p.click('#mat-n-mas');              // 9 → no se puede
    ok((await p.textContent('#mat-txt')).includes('✗'), loc + ': 9 no se puede');
    ok(!(await p.locator('#mat-lineas-ejes').isVisible()), loc + ': los ejes empiezan ocultos');
    await p.check('#mat-ejes');
    ok(await p.locator('#mat-lineas-ejes').isVisible() && await p.locator('#mat-lineas-ejes line').count() === 5, loc + ': muestra los cinco ejes');
    await p.click('#mat-girar');
    ok((await p.getAttribute('#mat-estrella-giro', 'style')).includes('-72deg') && (await p.textContent('#mat-giro-estado')).includes('72°'), loc + ': un giro mueve la punta marcada');
    await p.click('#mat-comparar');
    ok(await p.getAttribute('#mat-comparar', 'aria-pressed') === 'true' && (await p.getAttribute('#mat-giro-red', 'style')).includes('-72deg') && (await p.getAttribute('#mat-giro-sola', 'style')).includes('-72deg'), loc + ': gira la estrella y la red a la vez');
    await p.click('#mat-comparar');
    ok(await p.getAttribute('#mat-comparar', 'aria-pressed') === 'false', loc + ': recupera la posición inicial');
    for (let i = 0; i < 11; i++) await p.click("#mat-s-mas");
    ok((await p.textContent('#mat-s')).startsWith('16'), loc + ': las puntas paran en 16');
    ok(await p.locator('#mat-s-mas').isDisabled(), loc + ': «+» desactivado en 16');
    ok(await p.locator('#mates svg.sab2-svg').count() >= 2 && await p.locator('.mat-chips li').count() === 17, loc + ': dibujos y 17 combinaciones');
    const mixto = p.locator('.mat-chips li').filter({ hasText: '3.3.4.12' });
    ok((await mixto.textContent()).includes(loc === 'es-ES' ? 'otros tipos de vértice' : 'other vertex types'), loc + ': distingue el vértice mixto de los que no se prolongan');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), loc + ': sin desplazamiento horizontal en móvil');
    ok(!errs.length, loc + ': sin errores ' + errs.join('|')); await p.close();
  }
  await b.close(); console.log(mal ? '✗ ' + mal + ' fallos' : '✓ Matemáticas'); process.exit(mal ? 1 : 0);
})();
