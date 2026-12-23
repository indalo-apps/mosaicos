// 5.7 · Zoom dinámico del tamaño de la pieza en «En papel»: deslizador, botones − y +, pellizcar la vista (dos dedos y
// trackpad), sin estropear los botones 1 × 1 … 4 × 4; el tamaño se guarda; sin el zoom en una obra.
// Uso: node pruebas/con-servidor.js pruebas/zoom-57.js
const { chromium } = require('playwright'), fs = require('fs');
require('./abrir-ajustar')(chromium);   // 7.1: lo plegado en «Ajustar», a la vista
const U = process.env.BASE || 'http://127.0.0.1:8765/';
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const radio = async () => { const t = await p.textContent('#pt-txt'); const m = t.match(/Radio ([\d,]+) cm/) || t.match(/lado (?:corto )?([\d,]+) cm/); return m ? parseFloat(m[1].replace(',', '.')) : NaN; };
  const cols = async () => { const m = (await p.textContent('#pt-txt')).match(/caben unas (\d+)/); return m ? +m[1] : 0; };
  const mover = async v => { await p.$eval('#pz', (z, v) => { z.value = v; z.dispatchEvent(new Event('input', { bubbles: true })); }, v); await p.waitForTimeout(250); };

  for (const [pag, id] of [['estrellas.html', 'kairuan'], ['rosetas.html', 'malaga'], ['alicatados.html', 'toledanos']]) {
    await p.goto(U + pag); await p.evaluate(() => localStorage.clear());
    await p.goto(U + pag + `#e/${id}/proyecto`); await p.waitForTimeout(1500);
    ok(await p.isVisible('#pz'), `${pag}: sale el deslizador del zoom`);
    await mover(0); const r0 = await radio(), c0 = await cols();
    await mover(1000); const r1 = await radio(), c1 = await cols();
    ok(r1 > r0 * 5, `${pag}: del zoom más pequeño al más grande la pieza crece (${r0} → ${r1} cm)`);
    ok(c0 > c1, `${pag}: con piezas pequeñas caben más (${c0} → ${c1} columnas)`);
    ok(await p.isHidden('#pt-aviso'), `${pag}: en el zoom más grande la pieza aún cabe entera`);
    ok(await p.isDisabled('#pz-mas'), `${pag}: en el máximo, «+» está desactivado`);
    await mover(500); const rm = await radio();
    await p.click('#pz-mas'); await p.waitForTimeout(250); const rp = await radio();
    ok(rp > rm, `${pag}: «+» agranda la pieza (${rm} → ${rp})`);
    await p.click('#pz-menos'); await p.waitForTimeout(250); await p.click('#pz-menos'); await p.waitForTimeout(250);
    ok(await radio() < rp, `${pag}: «−» la achica`);
    ok(/caben/.test(await p.getAttribute('#pz', 'aria-valuetext')), `${pag}: el deslizador dice el tamaño y cuántas caben (lector de pantalla)`);
    // Pellizcar en el trackpad (ctrl + rueda) y con dos dedos
    const rA = await radio();
    await p.$eval('#vista', v => v.dispatchEvent(new WheelEvent('wheel', { deltaY: -120, ctrlKey: true, bubbles: true, cancelable: true })));
    await p.waitForTimeout(250);
    ok(await radio() > rA, `${pag}: pellizcar en el trackpad agranda la pieza`);
    const rB = await radio();
    await p.$eval('#vista', v => {
      const T = (x, i) => new Touch({ identifier: i, target: v, clientX: x, clientY: 300 });
      v.dispatchEvent(new TouchEvent('touchstart', { touches: [T(150, 1), T(250, 2)], bubbles: true, cancelable: true }));
      v.dispatchEvent(new TouchEvent('touchmove', { touches: [T(175, 1), T(225, 2)], bubbles: true, cancelable: true }));
      v.dispatchEvent(new TouchEvent('touchend', { touches: [], bubbles: true, cancelable: true }));
    });
    await p.waitForTimeout(250);
    const rC = await radio();
    ok(rC < rB * 0.7, `${pag}: juntar dos dedos sobre la vista achica la pieza (${rB} → ${rC})`);
    // Los botones rápidos siguen igual, y el zoom los deja sin marcar
    await p.evaluate(() => { const d = document.getElementById('pt-otras'); if (d) d.open = true; }); await p.click('#pn [data-n="2"]'); await p.waitForTimeout(250);
    ok(/Mosaico de 2 × 2/.test(await p.textContent('#pt-txt')), `${pag}: el 2 × 2 sigue funcionando`);
    await mover(300);
    ok(!/Mosaico de 2 × 2/.test(await p.textContent('#pt-txt')) && await p.$$eval('#pn [aria-pressed="true"]', x => x.length) === 0, `${pag}: al mover el zoom se deja el 2 × 2`);
    // Se guarda
    const rG = await radio(); await p.reload(); await p.waitForTimeout(1500);
    ok(Math.abs(await radio() - rG) < 0.11, `${pag}: el tamaño del zoom se guarda (${rG} cm)`);
    const v = await p.evaluate(async a => { if (!window.axe) eval(a); const pv = document.getElementById('pv'); if (pv) pv.scrollIntoView({ block: 'end' });   /* 6.3: con «− +» al lado, que no los tape el dibujo fijo */ const r = await axe.run(document.querySelector('#pz-f').closest('.tarj'), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }); return r.violations.map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ') + ' ' + ((n.any[0] || {}).message || '')).join(' | ')); }, AXE);
    ok(!v.length, `${pag}: axe sin avisos en «Tamaño de la pieza»` + (v.length ? ': ' + v.join(', ') : ''));
  }
  ok(!errs.length, 'Sin errores en la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  process.exit(mal ? 1 : 0);
})();
