// 4.7 · «Foto» del Trazar de los 20 alicatados, para pasar Trazar al motor común (5.0) sin perder nada.
// Recorre, en castellano y en inglés, cada paso de cada alicatado (y el método B, si lo tiene) y guarda lo que ve la persona:
//  · los textos: «Paso n de N», título, explicación, consejo y «Comprueba antes de seguir»;
//  · el dibujo: cuántas formas hay de cada clase (línea, círculo, trazado, polígono…), cuáles son del paso actual («actual»,
//    en azul) y cuáles de los anteriores («previo», en gris), los colores de relleno y una huella de la geometría.
// La primera vez (o con ACTUALIZAR=1) escribe pruebas/alicatados/trazar-foto.json; después compara con él y dice qué ha cambiado.
// En la 5.0 se pasa la misma comparación contra el Trazar nuevo: los textos y las cuentas deben coincidir.
// Uso: node pruebas/con-servidor.js pruebas/alicatados/trazar-foto.js        (ACTUALIZAR=1 para rehacer la foto)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const URL0 = (process.env.BASE_L || 'http://localhost:8765/'), FOTO = path.join(__dirname, 'trazar-foto.json');
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const huella = L => crypto.createHash('sha1').update(L.join('|')).digest('hex').slice(0, 12);

// Lo que se lee del paso que está en pantalla (se ejecuta dentro de la página)
function leerPaso() {
  const T = id => { const e = document.getElementById(id); return e && !e.hidden ? e.textContent.replace(/\s+/g, ' ').trim() : ''; };
  const raiz = document.querySelector('#tzsvg .capas>.nuevo') || document.getElementById('tzsvg');
  const sv = raiz.querySelector('svg'), r2 = v => v == null ? '' : (Math.round(parseFloat(v) * 100) / 100).toString();
  const formas = [], rellenos = new Set(), cuenta = {};
  if (sv) for (const e of sv.querySelectorAll('line,circle,ellipse,path,polygon,polyline,rect')) {
    if (e.closest('.trazos,defs,clipPath,mask,pattern')) continue;
    const rol = e.closest('.actual') ? 'actual' : e.closest('.previo') ? 'previo' : 'resto', t = e.tagName.toLowerCase();
    cuenta[rol + '.' + t] = (cuenta[rol + '.' + t] || 0) + 1;
    const f = e.getAttribute('fill'); if (f && f !== 'none' && !/^url/.test(f)) rellenos.add(f.toLowerCase());
    let g;
    if (t === 'line') g = ['x1', 'y1', 'x2', 'y2'].map(a => r2(e.getAttribute(a))).join(',');
    else if (t === 'circle' || t === 'ellipse') g = ['cx', 'cy', 'r', 'rx', 'ry'].map(a => r2(e.getAttribute(a))).join(',');
    else if (t === 'rect') g = ['x', 'y', 'width', 'height'].map(a => r2(e.getAttribute(a))).join(',');
    else g = (e.getAttribute(t === 'path' ? 'd' : 'points') || '').replace(/-?\d*\.?\d+(e-?\d+)?/g, n => r2(n));
    formas.push(rol + ':' + t + ':' + g);
  }
  return { n: T('stepn'), h: T('steph'), t: T('stept'), c: T('stepc'), ok: T('stepok'),
    cuenta, rellenos: [...rellenos].sort(), formas };
}

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const foto = {}, errs = [];
  for (const [lengua, locale] of [['es', 'es-ES'], ['en', 'en-US']]) {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 900 }, locale, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(lengua + ': ' + e.message));
    await p.goto(URL0 + 'alicatados.html#e/lazo8/trazar'); await p.waitForTimeout(600);   // 7.0: alicatados.html a secas lleva a la galería de index.html
    const L = await p.evaluate(() => ['lazo8'].concat(ALICATADOS_COL.PRUEBA));
    for (const id of L) {
      for (const met of ['A', 'B']) {
        // 5.0 · Los que ya se trazan en el motor común (TRAZAR_AQUI) se fotografían allí: deben salir igual que en index.html
        const aqui = await p.evaluate(id => typeof TRAZAR_AQUI !== 'undefined' && TRAZAR_AQUI.includes(id), id);
        await p.goto(URL0 + (aqui ? 'alicatados.html#e/' + id + '/trazar' : 'index.html#a/' + id + '/trazado'));
        await p.evaluate(([id, met]) => { try { localStorage.setItem('laceria-metodo-' + id, met); localStorage.setItem('laceria-paso-' + id + (met === 'B' ? '-B' : ''), '0'); } catch (e) {} }, [id, met]);
        await p.reload(); await p.waitForTimeout(500);
        // 5.0: antes miraba window.PAT, que no existe (PAT es let), y la foto de la 4.7 no tenía el método B
        const info = await p.evaluate(met => ({ hayB: !!(typeof LIBRO !== 'undefined' ? (LIBRO.PATS[location.hash.split('/')[1]] || {}).pasosB : typeof PAT !== 'undefined' && PAT.pasosB), n: document.querySelectorAll('#dots [data-step]').length - 1 }), met);
        if (met === 'B' && !info.hayB) continue;
        const pasos = [];
        for (let k = 1; k <= info.n; k++) {
          await p.click(`#dots [data-step="${k}"]`);
          const x = await p.evaluate(leerPaso);
          pasos.push({ n: x.n, h: x.h, t: x.t, c: x.c, ok: x.ok, cuenta: x.cuenta, rellenos: x.rellenos,
            actual: huella(x.formas.filter(f => f.startsWith('actual:')).sort()), todo: huella(x.formas.slice().sort()) });
        }
        foto[lengua + '/' + id + (met === 'B' ? '/B' : '')] = pasos;
      }
    }
    await ctx.close();
  }
  // 5.0 · Los de TRAZAR_AQUI: index.html manda su Trazar al motor común, y allí la pestaña Trazar y «‹ Trazar» de Teselar no salen de la página
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-ES', reducedMotion: 'reduce' }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push('aquí: ' + e.message));
    await p.goto(URL0 + 'alicatados.html#e/lazo8/trazar'); await p.waitForTimeout(400);
    for (const id of await p.evaluate(() => TRAZAR_AQUI)) {
      await p.goto(URL0 + 'index.html#a/' + id + '/trazado'); await p.waitForURL(/alicatados\.html#e\/[\w-]+\/trazar$/, { timeout: 5000 }).catch(() => {});
      ok(p.url().endsWith('alicatados.html#e/' + id + '/trazar'), `${id}: index.html manda Trazar a alicatados.html`);
      await p.waitForSelector('#steph'); await p.click('[data-sub="teselar"]'); await p.waitForTimeout(300); await p.click('[data-sub="trazar"]'); await p.waitForTimeout(400);   // 7.0: Repetir la pieza va dentro de Trazar
      ok(p.url().endsWith('alicatados.html#e/' + id + '/trazar') && await p.isVisible('#dots'), `${id}: «Dibujar la pieza» de Repetir vuelve al Trazar de esta página`);
      ok(await p.evaluate(() => [...document.querySelectorAll('#dots button')].every(b => b.getBoundingClientRect().height >= 44)), `${id}: los botones de los pasos miden 44 px`);
    }
    await ctx.close(); }
  await b.close();
  ok(!errs.length, 'sin errores en la página' + (errs.length ? ': ' + errs.slice(0, 3).join(' · ') : ''));
  const claves = Object.keys(foto), pasosTot = claves.reduce((s, k) => s + foto[k].length, 0);
  ok(claves.filter(k => k.startsWith('es/') && !k.endsWith('/B')).length === 20, `los 20 alicatados en Trazar (${claves.length} recorridos, ${pasosTot} pasos)`);
  ok(claves.every(k => foto[k].length >= 3 && foto[k].every(q => q.h && q.t)), 'cada paso tiene título y explicación');
  ok(claves.filter(k => k.startsWith('en/')).every(k => { const es = foto['es/' + k.slice(3)]; return es && es.length === foto[k].length && foto[k].some((q, i) => q.h !== es[i].h); }), 'en inglés, los mismos pasos y traducidos');
  if (process.env.ACTUALIZAR || !fs.existsSync(FOTO)) {
    fs.writeFileSync(FOTO, JSON.stringify(foto, null, 0).replace(/\],"/g, '],\n"'));
    console.log('· foto guardada en pruebas/alicatados/trazar-foto.json');
  } else {
    const viejo = JSON.parse(fs.readFileSync(FOTO, 'utf8')), dif = [];
    for (const k of new Set([...Object.keys(viejo), ...claves])) {
      const a = viejo[k], n = foto[k];
      if (!a || !n) { dif.push(`${k}: ${a ? 'ya no está' : 'nuevo'}`); continue; }
      if (a.length !== n.length) { dif.push(`${k}: ${a.length} pasos → ${n.length}`); continue; }
      a.forEach((q, i) => { for (const c of ['n', 'h', 't', 'c', 'ok', 'cuenta', 'rellenos', 'actual', 'todo']) if (JSON.stringify(q[c]) !== JSON.stringify(n[i][c])) dif.push(`${k} paso ${i + 1}: cambia «${c}»`); });
    }
    dif.slice(0, 25).forEach(d => console.log('  · ' + d));
    ok(!dif.length, dif.length ? `${dif.length} diferencias con la foto (si son a propósito: ACTUALIZAR=1)` : 'Trazar igual que en la foto: textos, formas, colores y geometría');
  }
  process.exit(mal ? 1 : 0);
})().catch(e => { console.log('✗ ' + e.message); process.exit(1); });
