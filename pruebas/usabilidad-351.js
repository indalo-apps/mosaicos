// 3.51 · Arreglos de la auditoría de usabilidad de la 3.47 (iPhone SE, 320 × 568, con el aviso de instalar):
// Estrellas y Rosetas no se salen a 320 px; la cabecera tiene los mismos botones en las cuatro páginas; el aviso de instalar es una
// franja baja y «Empieza aquí» se ve en la primera pantalla; ningún botón pisa el dibujo; las subpestañas, en filas iguales;
// «Mi primera obra» no ofrece hacer una obra dentro de la obra. («Atrás» tras cambiar de etapa: en navegacion.js.)
// Uso: node pruebas/con-servidor.js pruebas/usabilidad-351.js
const { chromium, devices } = require('playwright');
const URL0 = (process.env.BASE_L || 'http://localhost:8765/');
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const ctx = await b.newContext({ ...devices['iPhone SE'], locale: 'es-ES' });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ir = async (u, ms = 1800) => { await p.goto(URL0 + u); await p.waitForTimeout(ms); };
  // 0 · Portada (la primera vez, sin «Seguir donde lo dejaste»): aviso de instalar en una franja baja y «Empieza aquí» en la primera pantalla
  await ir('index.html');
  const po = await p.evaluate(() => { const k = document.getElementById('ik-banner'), r = document.querySelector('.accesos-inicio').getBoundingClientRect(); return { k: k ? k.getBoundingClientRect().height : null, ini: r.bottom, vh: innerHeight, txt: document.querySelector('.accesos-inicio').textContent }; });
  ok(po.k !== null && po.k <= 90, `el aviso de instalar mide ${Math.round(po.k)} px (90 como mucho)`);
  ok(po.ini <= po.vh && /Empieza aquí/i.test(po.txt), '«Empieza aquí · Recorrido para empezar» en la primera pantalla');
  // 1 · Nada se sale a 320 px
  for (const u of ['estrellas.html', 'rosetas.html', 'estrellas.html#e/fez/trazar', 'rosetas.html#e/malaga/trazar', 'alicatados.html#e/zaguan/obra']) {
    await ir(u); const w = await p.evaluate(() => document.documentElement.scrollWidth);
    ok(w <= 320, `${u}: no se sale de la pantalla (${w} px)`);
  }
  // 2 · La misma cabecera: «‹ volver», casa, Glosario (libro de 44 px) y Ajustes, y «‹ Alcázar» sin cortar
  const cab = () => p.evaluate(() => [...document.querySelectorAll('#cab a, #cab button')].filter(e => e.checkVisibility() && e.id !== 'crono-b' && e.id !== 'desc-b')   /* 7.0: «Descargas», solo en los dibujos */   /* 6.3: el reloj, solo en las etapas */.map(e => {
    const n = (e.getAttribute('aria-label') || e.innerText || e.title).trim().replace(/^‹\s*/, '').replace(/^Volver a /, ''); return { n, w: Math.round(e.getBoundingClientRect().width), corta: e.scrollWidth > e.clientWidth + 1 }; }));
  const C = {};
  for (const u of ['index.html#c/tri-lado', 'alicatados.html#e/zaguan/colorear', 'estrellas.html#e/fez/colorear', 'rosetas.html#e/malaga/colorear']) { await ir(u); C[u] = await cab(); }
  const forma = L => L.slice(1).map(x => x.n + ':' + x.w).join(' ');
  const F = Object.values(C).map(forma);
  ok(F.every(x => x === F[0]), 'la misma cabecera en las cuatro páginas: ' + F[0]);
  ok(C['alicatados.html#e/zaguan/colorear'][0].n === 'Alcázar' && !C['alicatados.html#e/zaguan/colorear'][0].corta, '«‹ Alcázar» entero');
  // 4 · Ningún botón del dibujo pisa el mosaico
  for (const u of ['alicatados.html#e/zaguan/colorear', 'alicatados.html#e/zaguan/teselar', 'estrellas.html#e/fez/colorear', 'rosetas.html#e/malaga/colorear']) {
    await ir(u);
    const n = await p.evaluate(() => { const s = document.querySelector('.lienzo svg.dib'); if (!s) return -1; const sr = s.getBoundingClientRect();
      return [...document.querySelectorAll('.lienzo .zoom-ui button, .lienzo .sobre button')].filter(e => e.checkVisibility()).filter(e => { const r = e.getBoundingClientRect(); return r.top < sr.bottom - 1 && r.bottom > sr.top + 1 && r.left < sr.right - 1 && r.right > sr.left + 1; }).length; });
    ok(n === 0, `${u}: ningún botón encima del dibujo` + (n ? ` (${n})` : ''));
  }
  // 5 · Subpestañas: cuatro en una fila (también Obra desde la 3.93); cinco, tres y dos; sin que ninguna se desborde
  for (const [u, filas] of [['alicatados.html#e/zaguan/colorear', 1], ['alicatados.html#e/zaguan/papel', 1], ['alicatados.html#e/zaguan/obra', 1]]) {
    await ir(u);
    const r = await p.evaluate(() => { const B = [...document.querySelectorAll('.pp-pest > button')].filter(e => e.checkVisibility()); return { filas: new Set(B.map(e => Math.round(e.getBoundingClientRect().top))).size, desborda: B.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.innerText) }; });
    ok(r.filas === filas && !r.desborda.length, `${u.split('/').pop()}: subpestañas en ${r.filas} fila(s)` + (r.desborda.length ? ', se desborda ' + r.desborda.join(', ') : ''));
  }
  // 6 · «Mi primera obra»: es una obra para colgar y no ofrece «Hacer una obra para colgar»
  await ctx.clearCookies(); await p.evaluate(() => localStorage.clear());
  await ir('index.html#aprende'); await p.click('#primera-obra'); await p.waitForTimeout(2500);   // 3.94: en «Aprender»
  const pr = await p.evaluate(() => { const x = document.getElementById('prog'); return x && !x.hidden ? x.innerText : ''; });
  ok(/Tu obra: \d+ de 12 pasos/.test(pr) && !/Hacer una obra/.test(pr) && /Enmarcar/.test(await p.textContent('#et-obra')), '«Mi primera obra» abre como obra para colgar (6.0: pasos de la obra arriba y «Enmarcar»): ' + pr.slice(0, 80));
  ok(!errs.length, 'sin errores en la página' + (errs.length ? ': ' + errs[0] : ''));
  await b.close(); console.log(mal ? `usabilidad-351: ${mal} mal` : 'usabilidad-351: todo bien'); process.exit(mal ? 1 : 0);
})();
