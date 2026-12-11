// 3.54 · Utilidades en el navegador: la tarjeta de Inicio, las cuatro herramientas, el PDF, los botones de 44 px, nada que se salga y axe sin avisos.
// Uso: node pruebas/con-servidor.js pruebas/utilidades-navegador.js   (con CAPTURAS=carpeta guarda capturas)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  for (const [loc, w, h, tema] of [['es-ES', 390, 844, 'light'], ['es-ES', 320, 700, 'light'], ['en-GB', 390, 844, 'dark'], ['es-ES', 1100, 800, 'light']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: loc, colorScheme: tema, acceptDownloads: true });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    const en = loc.startsWith('en'), et = `${loc} ${w}px ${tema}`;
    await p.goto(U + 'index.html'); await p.waitForTimeout(1300);
    // 3.94 · La tarjeta está en «Herramientas», en la barra de abajo
    await p.click('#barra-inf a[href="#herramientas"]'); await p.waitForTimeout(500);
    const card = p.locator('#v-herramientas a.acceso[href="#utilidades"]');
    ok(await card.count() === 1 && /Utilidades|Utilities/.test(await card.innerText()), `${et}: Herramientas tiene la tarjeta «${en ? 'Utilities' : 'Utilidades'}»`);
    await card.click(); await p.waitForTimeout(700);
    ok(/#utilidades/.test(p.url()) && await p.locator('#v-utilidades').isVisible(), `${et}: la tarjeta abre la pantalla`);
    ok(await p.locator('#v-utilidades details.u-tool').count() === 4, `${et}: cuatro herramientas`);
    ok(await p.locator('#titulo').innerText().then(t => /Utilidades|Utilities/.test(t)), `${et}: el título dice Utilidades`);
    ok(await p.locator('#volver').isVisible(), `${et}: hay botón para volver`);
    // 1 · Tamaños
    ok(await p.locator('#u-lista [data-usar]').count() === 23, `${et}: 23 tamaños en la lista`);
    await p.locator('[data-usar="A3"]').click(); await p.waitForTimeout(150);
    ok(/A3/.test(await p.locator('#u-resumen').innerText()) && /29[,.]7 × 42/.test(await p.locator('#u-resumen').innerText()), `${et}: «Usar A3» cambia Tu papel (${(await p.locator('#u-resumen').innerText()).slice(0, 60)}…)`);
    ok(/(En uso|In use)/.test(await p.locator('[data-usar="A3"]').innerText()) && /A3/.test(await p.locator('[data-usar="A3"]').getAttribute('aria-label')), `${et}: el botón dice «En uso» y su nombre accesible conserva el tamaño`);
    ok(/A3/.test(await p.locator('#u-msg').innerText()), `${et}: se anuncia la elección`);
    await p.locator('[data-k="o"][data-v="h"]').click(); await p.waitForTimeout(100);
    ok(/(horizontal|landscape)/i.test(await p.locator('#u-resumen').innerText()), `${et}: orientación horizontal`);
    await p.locator('[data-k="o"][data-v="v"]').click();
    // Un tamaño propio
    await p.fill('#u-nn', 'Mi lámina'); await p.fill('#u-nw', '12,5'); await p.fill('#u-nh', '18'); await p.locator('#u-nuevo button[type=submit]').click(); await p.waitForTimeout(150);
    ok(/Mi lámina/.test(await p.locator('#u-resumen').innerText()) && /12[,.]5 × 18/.test(await p.locator('#u-resumen').innerText()), `${et}: guardar un tamaño propio lo deja como papel`);
    await p.reload(); await p.waitForTimeout(1200); ok(await p.locator('#u-lista').innerText().then(t => /Mi lámina/.test(t)), `${et}: el tamaño propio sigue tras recargar`);
    await p.locator('[data-quitar]').first().click(); await p.waitForTimeout(100);
    ok(!/Mi lámina/.test(await p.locator('#u-lista').innerText()) && /A4/.test(await p.locator('#u-resumen').innerText()), `${et}: quitarlo vuelve a A4`);
    // 2 · Calculadora (A4, margen 2, módulo 3,4 → 5 × 7)
    await p.locator('[data-usar="A4"]').click();
    await p.locator('#u-d2 > summary').click(); await p.waitForTimeout(150);
    await p.fill('#u-m', '2'); await p.fill('#u-mw', en ? '3.4' : '3,4'); await p.waitForTimeout(150);
    const res = await p.locator('#u-cres').innerText();
    ok(/5 × 7/.test(res) && /35/.test(res), `${et}: A4, margen 2, módulo 3,4 → 5 × 7 = 35`);
    ok(await p.locator('#u-cvista svg').count() === 1, `${et}: se dibuja el papel con los módulos`);
    await p.locator('#u-cuad').uncheck(); ok(await p.locator('#u-mh').isVisible(), `${et}: sin «cuadrado» aparece el alto del módulo`); await p.locator('#u-cuad').check();
    await p.locator('[data-k="mod.modo"][data-v="reparto"]').click(); await p.fill('#u-nx', '4'); await p.fill('#u-ny', '6'); await p.waitForTimeout(150);
    ok(/4 × 6/.test(await p.locator('#u-cres').innerText()), `${et}: «Quiero 4 × 6 repeticiones»`);
    await p.locator('[data-k="mod.modo"][data-v="dado"]').click(); await p.fill('#u-mw', '30'); await p.waitForTimeout(100);
    ok(/(no cabe|does not fit)/.test(await p.locator('#u-cres').innerText()), `${et}: un módulo que no cabe se avisa`);
    await p.fill('#u-mw', en ? '3.4' : '3,4');
    // 3 · Escalador
    await p.locator('#u-d3 > summary').click(); await p.waitForTimeout(150);
    await p.fill('#u-e0', '12'); await p.fill('#u-e1', '30'); await p.waitForTimeout(100);
    ok(/250/.test(await p.locator('#u-eres').innerText()) && await p.inputValue('#u-ef') !== '', `${et}: de 12 a 30 cm → 250 %`);
    await p.fill('#u-o0', en ? '4.5' : '4,5'); await p.waitForTimeout(100);
    ok(/11[,.]25/.test(await p.locator('#u-os0').innerText()), `${et}: otra medida de 4,5 cm → 11,25 cm`);
    await p.fill('#u-o0', '3'); await p.type('#u-o0', en ? '.5' : ',5'); ok(await p.inputValue('#u-o0') === (en ? '3.5' : '3,5'), `${et}: se pueden escribir decimales sin que el campo se reescriba`);
    await p.fill('#u-ef', '200'); await p.waitForTimeout(100); ok(await p.inputValue('#u-e1') === '24', `${et}: escribir 200 % pone 24 cm`);
    await p.locator('[data-k="esc.modo"][data-v="papel"]').click(); await p.fill('#u-lw', '12'); await p.fill('#u-lh', '12'); await p.waitForTimeout(100);
    ok(/141[,.]7/.test(await p.locator('#u-lres').innerText()), `${et}: que 12 × 12 llene el área de 17 × 25,7 → 141,7 %`);
    // 4 · Plantilla y PDF
    await p.locator('#u-d4 > summary').click(); await p.waitForTimeout(200);
    ok(await p.locator('#u-pvista svg line').count() > 30, `${et}: la vista previa lleva la rejilla`);
    ok(await p.locator('#u-pdf4').isHidden(), `${et}: en A4 no hace falta trocear`);
    const [d1] = await Promise.all([p.waitForEvent('download'), p.locator('#u-pdf').click()]);
    const f1 = await d1.path(), t1 = fs.readFileSync(f1, 'latin1');
    ok(/^%PDF-1\.4/.test(t1) && /\/Count 1 /.test(t1) && /plantilla-a4-(vertical|portrait)-1a1\.pdf/.test(d1.suggestedFilename()), `${et}: el PDF se descarga (${d1.suggestedFilename()}, ${fs.statSync(f1).size} bytes)`);
    await p.locator('[data-usar="A3"]').click(); await p.waitForTimeout(150);
    ok(await p.locator('#u-pdf4').isVisible() && /4 /.test(await p.locator('#u-pnota').innerText()), `${et}: en A3 aparece «en hojas A4» y dice cuántas (${(await p.locator('#u-pnota').innerText()).slice(-70)})`);
    const [d2] = await Promise.all([p.waitForEvent('download'), p.locator('#u-pdf4').click()]);
    const t2 = fs.readFileSync(await d2.path(), 'latin1'); ok(/\/Count 4 /.test(t2), `${et}: el PDF en hojas A4 tiene 4 páginas`);
    // Medidas y desbordes
    await p.evaluate(() => document.querySelectorAll('#v-utilidades details').forEach(d => d.open = true)); await p.waitForTimeout(150);
    const m = await p.evaluate(() => {
      const v = document.getElementById('v-utilidades'), vis = x => x.offsetParent !== null, B = [];
      v.querySelectorAll('button,input:not([type=hidden]),select,summary').forEach(x0 => { if (!vis(x0)) return; const x = x0.type === 'checkbox' ? x0.closest('label') : x0, r = x.getBoundingClientRect(); if (r.height < 43.5 || (x.matches('button,summary') && r.width < 43.5)) B.push((x.id || x.textContent.trim() || x.tagName).slice(0, 30) + ' ' + Math.round(r.width) + '×' + Math.round(r.height)); });
      return { pequenos: B, ancho: document.documentElement.scrollWidth, vw: innerWidth, sale: [...v.querySelectorAll('*')].filter(x => vis(x) && x.getBoundingClientRect().right > innerWidth + 1 && !x.closest('svg')).map(x => x.tagName + '.' + x.className).slice(0, 5) };
    });
    ok(m.pequenos.length === 0, `${et}: todo se toca (44 px o más)${m.pequenos.length ? ': ' + m.pequenos.slice(0, 6).join(', ') : ''}`);
    ok(m.ancho <= m.vw + 1 && m.sale.length === 0, `${et}: nada se sale por la derecha (${m.ancho} de ${m.vw} px${m.sale.length ? ' · ' + m.sale.join(', ') : ''})`);
    // Con la letra «Muy grande»
    await p.evaluate(() => document.documentElement.style.setProperty('--esc', '1.5')); await p.waitForTimeout(100);
    const g = await p.evaluate(() => ({ ancho: document.documentElement.scrollWidth, vw: innerWidth })); ok(g.ancho <= g.vw + 1, `${et}: con letra muy grande tampoco se sale (${g.ancho} de ${g.vw})`);
    await p.evaluate(() => document.documentElement.style.removeProperty('--esc'));
    // axe
    await p.evaluate(() => document.querySelectorAll('#v-utilidades details').forEach(d => d.open = true)); await p.waitForTimeout(300);
    await p.addScriptTag({ content: AXE });
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(150); // la cabecera fija tapa lo que queda justo debajo al desplazarse: axe lo mide desde arriba
    const ax = await p.evaluate(async () => { const r = await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] }); return r.violations.map(v => v.id + ' (' + v.nodes.length + '): ' + v.nodes.slice(0, 2).map(n => n.target.join(' ') + ' — ' + n.any.concat(n.all).map(a => a.message).join(' / ')).join(' | ')); });
    ok(ax.length === 0, `${et}: axe sin avisos${ax.length ? ' · ' + ax.join(' ; ') : ''}`);
    if (process.env.CAPTURAS) { fs.mkdirSync(process.env.CAPTURAS, { recursive: true }); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: path.join(process.env.CAPTURAS, `util-${loc}-${w}-${tema}.png`), fullPage: true }); }
    await ctx.close();
  }
  ok(errs.length === 0, 'Sin errores en la consola' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(mal ? `\n${mal} fallo(s)` : '\nTodo bien'); process.exit(mal ? 1 : 0);
})();
