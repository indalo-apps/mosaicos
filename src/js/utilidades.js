/* ===== 3.54 · Utilidades: tamaños de papel, calculadora de módulos, escalador y plantilla a tamaño real =====
   © 2026 Carlos Moreno Otto. Todas las medidas, en centímetros.
   Primero va la parte que calcula (sin pantalla, para poder probarla con Node); después, la pantalla («montar»). */
const UTILIDADES = (function () {
  const en = () => typeof EN !== 'undefined' && EN;
  const T = (es, ing) => (en() ? ing : es);
  // Un número para leer: hasta 2 decimales, sin ceros de más, con coma en castellano
  const nf = (v, d = 2) => { const s = String(Math.round(v * 10 ** d) / 10 ** d); return en() ? s : s.replace('.', ','); };
  const med = (w, h) => `${nf(w)} × ${nf(h)} cm`;
  const num = t => { const v = parseFloat(String(t).replace(',', '.').trim()); return isFinite(v) ? v : null; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- Los tamaños: [id, nombre, name, ancho, alto] en cm, siempre en vertical ----------
  const GRUPOS = [
    ['A', ['Serie A (ISO 216)', 'A series (ISO 216)'], [['A0', 'A0', 'A0', 84.1, 118.9], ['A1', 'A1', 'A1', 59.4, 84.1], ['A2', 'A2', 'A2', 42, 59.4], ['A3', 'A3', 'A3', 29.7, 42], ['A4', 'A4', 'A4', 21, 29.7], ['A5', 'A5', 'A5', 14.8, 21], ['A6', 'A6', 'A6', 10.5, 14.8]]],
    ['B', ['Serie B (ISO 216)', 'B series (ISO 216)'], [['B1', 'B1', 'B1', 70.7, 100], ['B2', 'B2', 'B2', 50, 70.7], ['B3', 'B3', 'B3', 35.3, 50], ['B4', 'B4', 'B4', 25, 35.3], ['B5', 'B5', 'B5', 17.6, 25]]],
    ['W', ['Acuarela y dibujo', 'Watercolour and drawing'], [['h3141', 'Hoja 31 × 41', 'Sheet 31 × 41', 31, 41], ['h3651', 'Hoja 36 × 51', 'Sheet 36 × 51', 36, 51], ['h5676', 'Pliego 56 × 76', 'Full sheet 56 × 76', 56, 76]]],
    ['M', ['Marcos y cuadrados', 'Frames and squares'], [['m4050', 'Marco 40 × 50', 'Frame 40 × 50', 40, 50], ['m5070', 'Marco 50 × 70', 'Frame 50 × 70', 50, 70], ['c20', 'Cuadrado 20 × 20', 'Square 20 × 20', 20, 20], ['c25', 'Cuadrado 25 × 25', 'Square 25 × 25', 25, 25], ['c30', 'Cuadrado 30 × 30', 'Square 30 × 30', 30, 30], ['c35', 'Cuadrado 35 × 35', 'Square 35 × 35', 35, 35], ['c40', 'Cuadrado 40 × 40', 'Square 40 × 40', 40, 40], ['c50', 'Cuadrado 50 × 50', 'Square 50 × 50', 50, 50]]]
  ];
  const E0 = () => ({
    p: 'A4', o: 'v', w: 30, h: 30, m: 2, mis: [],
    mod: { modo: 'dado', mw: 5, mh: 5, cuad: true, nx: 6, ny: 8, pr: 1 },
    esc: { modo: 'med', e0: 12, e1: 30, otras: [6, 9, null], lw: 12, lh: 12 },
    pl: { tipo: 'mod', n: 2, diag: true, ejes: false, marcas: true, borde: true, cotas: true }
  });
  const todos = E => GRUPOS.flatMap(g => g[2]).concat((E.mis || []).map(q => [q.id, q.n, q.n, q.w, q.h]));
  // El papel que se usa: ancho, alto (ya girado), margen y nombre
  function papelActual(E) {
    let w, h, nombre, id = E.p;
    if (E.p === 'medida') { w = E.w; h = E.h; nombre = T('A medida', 'Custom'); }
    else {
      const q = todos(E).find(x => x[0] === E.p) || todos(E).find(x => x[0] === 'A4');
      id = q[0]; [w, h] = [q[3], q[4]]; nombre = en() ? q[2] : q[1];
      if (E.o === 'h' && w !== h) { [w, h] = [h, w]; nombre += T(' horizontal', ' landscape'); } else if (w !== h) nombre += T(' vertical', ' portrait');
    }
    w = +w || 0; h = +h || 0;
    return { id, w, h, m: Math.max(0, +E.m || 0), nombre };
  }
  const area = M => ({ aw: M.w - 2 * M.m, ah: M.h - 2 * M.m });

  // ---------- 2 · Calculadora de módulos ----------
  // c: { modo: 'dado' | 'reparto', mw, mh, cuad, nx, ny, pr }. Devuelve el reparto centrado en el área útil.
  function calcular(M, c) {
    const { aw, ah } = area(M);
    if (!(M.w > 0 && M.h > 0)) return { error: 'papel' };
    if (!(aw > 0 && ah > 0)) return { error: 'margen', aw, ah };
    let mw, mh, nx, ny, lim = null;
    if (c.modo === 'dado') {
      mw = c.mw; mh = c.cuad ? c.mw : c.mh;
      if (!(mw >= 0.5 && mh >= 0.5)) return { error: 'modulo' };
      nx = Math.floor(aw / mw + 1e-9); ny = Math.floor(ah / mh + 1e-9);
      if (nx < 1 || ny < 1) return { error: 'no-cabe', aw, ah, mw, mh };
    } else {
      nx = Math.round(c.nx); ny = Math.round(c.ny); const pr = c.pr;
      if (!(nx >= 1 && ny >= 1 && nx <= 200 && ny <= 200 && pr > 0)) return { error: 'reparto' };
      const a = aw / nx, b = ah / (ny * pr);
      mw = Math.min(a, b); mh = mw * pr; lim = a <= b + 1e-9 ? 'ancho' : 'alto';
      if (mw < 0.5) return { error: 'modulo' };
    }
    const sx = aw - nx * mw, sy = ah - ny * mh, x0 = M.m + sx / 2, y0 = M.m + sy / 2;
    const xs = [], ys = [];
    for (let i = 0; i <= nx; i++) xs.push(x0 + i * mw);
    for (let j = 0; j <= ny; j++) ys.push(y0 + j * mh);
    // Ajuste exacto: cuántos módulos (con la misma proporción) llenarían el ancho justo
    const pr = mh / mw, ajustes = [];
    for (const n of [nx, nx + 1]) {
      const w2 = aw / n, h2 = w2 * pr, f = Math.floor(ah / h2 + 1e-9);
      if (f >= 1 && w2 >= 0.5) ajustes.push({ n, mw: w2, mh: h2, filas: f, sobraY: ah - f * h2 });
    }
    return { aw, ah, mw, mh, nx, ny, total: nx * ny, sx, sy, x0, y0, xs, ys, lim, ajustes };
  }

  // ---------- 3 · Escalador ----------
  const factor = (e0, e1) => (e0 > 0 && e1 > 0 ? e1 / e0 : null);
  // Que un dibujo de w × h llene el área aw × ah (centrado), y si girando el papel llenaría más
  function llenar(aw, ah, w, h) {
    if (!(aw > 0 && ah > 0 && w > 0 && h > 0)) return null;
    const f = Math.min(aw / w, ah / h), g = Math.min(ah / w, aw / h);
    return { f, W: w * f, H: h * f, sobraX: aw - w * f, sobraY: ah - h * f, girar: g > f * 1.02 ? g : null };
  }

  // ---------- 4 · Plantilla a tamaño real ----------
  // Las hojas A4 para trocear un papel grande (como en las demás apps de dibujo): 1 cm de margen y 1 cm de solape
  function hojasA4(w, h) {
    const prueba = (sw, sh) => { const uw = sw - 2, uh = sh - 2, px = uw - 1, py = uh - 1; return { sw, sh, uw, uh, px, py, nx: w <= uw ? 1 : Math.ceil((w - uw) / px) + 1, ny: h <= uh ? 1 : Math.ceil((h - uh) / py) + 1 }; };
    const a = prueba(21, 29.7), b = prueba(29.7, 21);
    return a.nx * a.ny <= b.nx * b.ny ? a : b;
  }
  const cabeEnA4 = (w, h) => (w <= 21.05 && h <= 29.75) || (w <= 29.75 && h <= 21.05);
  const MAX_DIAG = 6000, MAX_LINEAS = 1200;
  // Lo que lleva la plantilla, en cm del papel: líneas {x1,y1,x2,y2,g,w,d,pdf} (g: 0 negro a 1 blanco; w en mm; d: rayas) y textos {x,y,t,pt,pdf}
  function primitivas(M, calc, P, titulo) {
    const L = [], Tx = [], { w, h, m } = M;
    const lin = (x1, y1, x2, y2, g, wd, d, pdf) => L.push({ x1, y1, x2, y2, g, w: wd, d, pdf });
    let xs = [], ys = [], omitidas = '';
    if (P.tipo === 'mod' && calc && !calc.error) { xs = calc.xs; ys = calc.ys; }
    else if (P.tipo === 'cuad' && P.n >= 0.5) {
      const nx = Math.floor((w - 2 * m) / P.n + 1e-9), ny = Math.floor((h - 2 * m) / P.n + 1e-9);
      for (let i = 0; i <= nx; i++) xs.push(m + i * P.n);
      for (let j = 0; j <= ny; j++) ys.push(m + j * P.n);
    }
    if (xs.length > 1 && ys.length > 1) {
      if (xs.length + ys.length > MAX_LINEAS) { omitidas = 'rejilla'; xs = []; ys = []; }
    }
    if (xs.length > 1 && ys.length > 1) {
      const gx0 = xs[0], gx1 = xs[xs.length - 1], gy0 = ys[0], gy1 = ys[ys.length - 1];
      xs.forEach(x => lin(x, gy0, x, gy1, 0.5, 0.2));
      ys.forEach(y => lin(gx0, y, gx1, y, 0.5, 0.2));
      if (P.diag) {
        if ((xs.length - 1) * (ys.length - 1) * 2 > MAX_DIAG) omitidas = 'diagonales';
        else for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) { lin(xs[i], ys[j], xs[i + 1], ys[j + 1], 0.72, 0.15); lin(xs[i + 1], ys[j], xs[i], ys[j + 1], 0.72, 0.15); }
      }
      if (P.cotas) {
        const sp = Math.min(xs[1] - xs[0], ys[1] - ys[0]), k = Math.max(1, Math.ceil(1.2 / sp));
        xs.forEach((x, i) => { if (i % k === 0 && gy0 - 0.15 >= 0.45) Tx.push({ x: x - 0.22, y: gy0 - 0.15, t: nf(x, 1), pt: 6 }); });
        ys.forEach((y, j) => { const t = nf(y, 1), xx = gx0 - 0.12 - 0.11 * t.length; if (j % k === 0 && xx >= 0.05) Tx.push({ x: xx, y: y + 0.07, t, pt: 6 }); });
      }
    }
    if (P.ejes) {
      const d = [3, 2];
      lin(w / 2, 0, w / 2, h, 0.35, 0.2, d); lin(0, h / 2, w, h / 2, 0.35, 0.2, d); lin(0, 0, w, h, 0.35, 0.2, d); lin(w, 0, 0, h, 0.35, 0.2, d);
    }
    if (P.marcas) {
      lin(w / 2, 0, w / 2, 0.6, 0, 0.35); lin(w / 2, h, w / 2, h - 0.6, 0, 0.35); lin(0, h / 2, 0.6, h / 2, 0, 0.35); lin(w, h / 2, w - 0.6, h / 2, 0, 0.35);
    }
    if (P.borde && m > 0) {
      const d = [2, 1.5];
      lin(m, m, w - m, m, 0.55, 0.15, d); lin(m, h - m, w - m, h - m, 0.55, 0.15, d); lin(m, m, m, h - m, 0.55, 0.15, d); lin(w - m, m, w - m, h - m, 0.55, 0.15, d);
    }
    // Solo en el PDF: la raya de 5 cm para comprobar la escala (abajo a la izquierda) y el título
    if (w >= 6.6) {
      const yb = h - Math.max(0.6, Math.min(m, 2) / 2);
      lin(1, yb, 6, yb, 0, 0.4, null, true); lin(1, yb - 0.15, 1, yb + 0.15, 0, 0.4, null, true); lin(6, yb - 0.15, 6, yb + 0.15, 0, 0.4, null, true);
      Tx.push({ x: 6.3, y: yb + 0.12, t: '5 cm', pt: 8, pdf: true });
      if (titulo && titulo.length * 0.14 <= w - 9) Tx.push({ x: 8.6, y: yb + 0.12, t: titulo, pt: 7, pdf: true });
    }
    return { L, T: Tx, omitidas, xs, ys };
  }
  // Dibuja las primitivas en un lienzo de PDFS (con un desplazamiento y un recorte ya puestos, si trocea)
  function aPDF(doc, pr) {
    pr.L.forEach(l => doc.linea(l.x1, l.y1, l.x2, l.y2, l.g, l.w, l.d));
    pr.T.forEach(t => doc.texto(t.x, t.y, t.t, t.pt, 0.25, true));
  }
  function pdfEntero(M, pr) { const doc = PDFS.pagina(M.w, M.h); aPDF(doc, pr); return doc.blob(); }
  function pdfA4(M, pr, titulo) {
    const H = hojasA4(M.w, M.h), doc = PDFS.pagina(H.sw, H.sh);
    for (let j = 0; j < H.ny; j++) for (let i = 0; i < H.nx; i++) {
      if (i || j) doc.nuevaPagina();
      const X = i * H.px, Y = j * H.py, w = Math.min(H.uw, M.w - X), h = Math.min(H.uh, M.h - Y);
      doc.recortar(1, 1, w, h, 1 - X, 1 - Y);
      aPDF(doc, pr);
      doc.linea(0, 0, M.w, 0, 0.5, 0.2); doc.linea(0, M.h, M.w, M.h, 0.5, 0.2); doc.linea(0, 0, 0, M.h, 0.5, 0.2); doc.linea(M.w, 0, M.w, M.h, 0.5, 0.2);
      doc.finRecorte();
      doc.linea(1, 1, 1 + w, 1, 0.75, 0.15, [1, 1]); doc.linea(1, 1 + h, 1 + w, 1 + h, 0.75, 0.15, [1, 1]); doc.linea(1, 1, 1, 1 + h, 0.75, 0.15, [1, 1]); doc.linea(1 + w, 1, 1 + w, 1 + h, 0.75, 0.15, [1, 1]);
      doc.texto(1, 0.7, T(`Hoja fila ${j + 1}, columna ${i + 1} (de ${H.ny} × ${H.nx}) · ${titulo}`, `Sheet row ${j + 1}, column ${i + 1} (of ${H.ny} × ${H.nx}) · ${titulo}`), 7, 0.25, true);
      doc.texto(1, H.sh - 0.4, i < H.nx - 1 || j < H.ny - 1 ? T('Recorta por la línea de puntos y pega cada hoja sobre el centímetro de solape de la siguiente (a la derecha y abajo).', 'Cut along the dotted line and stick each sheet over the 1 cm overlap of the next (to the right and below).') : T('Última hoja.', 'Last sheet.'), 7, 0.25, true);
    }
    return doc.blob();
  }

  // ---------- La pantalla ----------
  const CLAVE = 'mosaicos-utilidades-v1';
  let E = E0(), raiz = null, ult = null;
  function cargar() {
    E = E0();
    try {
      const g = JSON.parse(localStorage.getItem(CLAVE) || 'null'); if (!g) return;
      const fusion = (a, b) => { for (const k of Object.keys(a)) { if (b[k] === undefined) continue; if (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) fusion(a[k], b[k]); else if (Array.isArray(a[k])) { if (Array.isArray(b[k])) a[k] = b[k]; } else if (typeof a[k] === typeof b[k] || b[k] === null) a[k] = b[k]; } };
      fusion(E, g);
      E.mis = (Array.isArray(g.mis) ? g.mis : []).filter(q => q && typeof q.id === 'string' && isFinite(q.w) && isFinite(q.h) && q.w > 0 && q.h > 0).slice(0, 20).map(q => ({ id: q.id, n: String(q.n || '').slice(0, 24), w: +q.w, h: +q.h }));
      if (E.o !== 'v' && E.o !== 'h') E.o = 'v';
    } catch (e) { E = E0(); }
  }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch (e) { } };
  const $ = id => document.getElementById(id);
  const campo = (id, et, k, extra) => `<label class="u-c">${et}<input type="text" inputmode="decimal" autocomplete="off" id="${id}" data-k="${k}" ${extra || ''}></label>`;
  const seg = (k, opciones, aria) => `<div class="ops" role="group" aria-label="${esc(aria)}">${opciones.map(([v, t]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="false">${t}</button>`).join('')}</div>`;
  const chk = (id, k, t) => `<label class="u-chk"><input type="checkbox" id="${id}" data-k="${k}" data-bool="1"> <span>${t}</span></label>`;
  const getK = (k) => k.split('.').reduce((o, p) => (o == null ? o : o[p]), E);
  const setK = (k, v) => { const ps = k.split('.'), u = ps.pop(); ps.reduce((o, p) => o[p], E)[u] = v; };

  function esqueleto() {
    const S = (id, n, t, cuerpo, abierto) => `<details class="u-tool" id="${id}"${abierto ? ' open' : ''}><summary><span class="u-n" aria-hidden="true">${n}</span><span class="u-st">${t}</span></summary><div class="u-cuerpo">${cuerpo}</div></details>`;
    return `
<section class="card u-papel" aria-labelledby="u-t-papel">
  <h2 id="u-t-papel">${T('Tu papel', 'Your paper')}</h2>
  <p class="u-resumen" id="u-resumen"></p>
  <div class="u-fila">
    <label class="u-c">${T('Tamaño', 'Size')}<select id="u-tam" data-k="p"></select></label>
    <div class="u-fila" id="u-medida" hidden>${campo('u-w', T('Ancho (cm)', 'Width (cm)'), 'w')}${campo('u-h', T('Alto (cm)', 'Height (cm)'), 'h')}</div>
    <div id="u-ori"><span class="u-et" id="u-ori-t">${T('Orientación', 'Orientation')}</span>${seg('o', [['v', T('Vertical', 'Portrait')], ['h', T('Horizontal', 'Landscape')]], T('Orientación del papel', 'Paper orientation'))}</div>
    ${campo('u-m', T('Margen alrededor (cm)', 'Margin all round (cm)'), 'm')}
  </div>
  <p class="hint">${T('Si vas a enmarcar, el paspartú tapa unos centímetros por cada lado: ponlos como margen y la calculadora los respeta.', 'If you are going to frame it, the mat hides a few centimetres on each side: enter them as the margin and the calculator will respect them.')}</p>
</section>
<p class="msg" id="u-msg" role="status" aria-live="polite"></p>
${S('u-d1', '1', T('Tamaños de papel', 'Paper sizes'), `
  <p class="muted">${T('Toca «Usar» para elegir el tamaño como tu papel. Cada tamaño de la serie A es la mitad del anterior (A3 = 2 × A4), y todos tienen la proporción 1 : √2, la del lado de un cuadrado y su diagonal: la misma que está en el origen de los lazos de ocho.', 'Tap “Use” to pick a size as your paper. Each size in the A series is half the previous one (A3 = 2 × A4), and all have the 1 : √2 proportion, that of a square’s side and its diagonal: the same one behind the eight-fold strapwork.')}</p>
  <div class="u-serie" aria-hidden="true">${serieA()}</div>
  <div id="u-lista"></div>
  <form class="u-nuevo" id="u-nuevo" novalidate><h3 class="grupo-t">${T('Añadir un tamaño tuyo', 'Add a size of your own')}</h3>
    <div class="u-fila"><label class="u-c u-ancho">${T('Nombre', 'Name')}<input type="text" id="u-nn" maxlength="24" autocomplete="off"></label>${campo('u-nw', T('Ancho (cm)', 'Width (cm)'), '', 'data-nuevo="1"')}${campo('u-nh', T('Alto (cm)', 'Height (cm)'), '', 'data-nuevo="1"')}</div>
    <div class="ops mt"><button type="submit">${T('Guardar tamaño', 'Save size')}</button></div></form>`, true)}
${S('u-d2', '2', T('Calculadora de módulos', 'Module calculator'), `
  <p class="muted">${T('Dice cuántas repeticiones del dibujo caben en tu papel, de qué tamaño salen y a qué distancia del borde hay que empezar para que quede centrado.', 'Tells you how many repetitions of the drawing fit on your paper, how big they come out and how far from the edge to start so that it is centred.')}</p>
  ${seg('mod.modo', [['dado', T('Tengo el módulo', 'I know the module')], ['reparto', T('Quiero un número de repeticiones', 'I want a number of repetitions')]], T('Qué sabes', 'What you know'))}
  <div class="u-fila mt" id="u-mdado">${campo('u-mw', T('Ancho del módulo (cm)', 'Module width (cm)'), 'mod.mw')}<div id="u-mhg">${campo('u-mh', T('Alto del módulo (cm)', 'Module height (cm)'), 'mod.mh')}</div>${chk('u-cuad', 'mod.cuad', T('Módulo cuadrado (alto = ancho)', 'Square module (height = width)'))}</div>
  <div class="u-fila mt" id="u-mrep" hidden>${campo('u-nx', T('Repeticiones a lo ancho', 'Repetitions across'), 'mod.nx')}${campo('u-ny', T('Repeticiones a lo alto', 'Repetitions down'), 'mod.ny')}${campo('u-pr', T('Proporción alto / ancho del módulo', 'Module height / width ratio'), 'mod.pr')}
    <div class="ops"><button type="button" data-pr="1">${T('Cuadrado (1)', 'Square (1)')}</button><button type="button" data-pr="1.732">${T('Rejilla de seis (√3 = 1,732)', 'Six-fold grid (√3 = 1.732)')}</button></div></div>
  <div id="u-cres" class="u-res" aria-live="polite"></div>
  <div class="u-vista" id="u-cvista"></div>`)}
${S('u-d3', '3', T('Escalador', 'Scaler'), `
  <p class="muted">${T('Para pasar un dibujo de un tamaño a otro (de una ficha del libro a tu papel, o para fotocopiarlo).', 'To take a drawing from one size to another (from a page of the book to your paper, or to photocopy it).')}</p>
  ${seg('esc.modo', [['med', T('Por medidas', 'By measurements')], ['papel', T('Que llene el papel', 'Fill the paper')]], T('Modo del escalador', 'Scaler mode'))}
  <div id="u-emed" class="mt"><div class="u-fila">${campo('u-e0', T('Mide ahora (cm)', 'It measures now (cm)'), 'esc.e0')}${campo('u-e1', T('Quiero que mida (cm)', 'I want it to measure (cm)'), 'esc.e1')}${campo('u-ef', T('o el factor (%)', 'or the factor (%)'), '', 'data-factor="1"')}</div>
    <p class="u-res" id="u-eres" aria-live="polite"></p>
    <h3 class="grupo-t">${T('Otras medidas del mismo dibujo', 'Other measurements of the same drawing')}</h3>
    <ul class="u-otras">${[0, 1, 2].map(i => `<li><label class="u-c">${T('Medida del original (cm)', 'Original measurement (cm)')}<input type="text" inputmode="decimal" autocomplete="off" id="u-o${i}" data-otra="${i}"></label><span class="u-fl" aria-hidden="true">→</span><output class="u-sal" id="u-os${i}" for="u-o${i}">—</output></li>`).join('')}</ul></div>
  <div id="u-epap" class="mt" hidden><div class="u-fila">${campo('u-lw', T('Ancho del dibujo (cm)', 'Drawing width (cm)'), 'esc.lw')}${campo('u-lh', T('Alto del dibujo (cm)', 'Drawing height (cm)'), 'esc.lh')}</div>
    <p class="u-res" id="u-lres" aria-live="polite"></p></div>`)}
${S('u-d4', '4', T('Plantilla a tamaño real', 'Actual-size template'), `
  <p class="muted">${T('Un PDF de tu papel, con la rejilla ya trazada, para imprimir al 100 % (sin «ajustar a la página»). Lleva una raya de 5 cm para comprobar la escala. Si tu papel no cabe en una hoja A4, se trocea en hojas A4 con 1 cm de solape para pegarlas.', 'A PDF of your paper with the grid already drawn, to print at 100 % (not “fit to page”). It has a 5 cm line to check the scale. If your paper does not fit on an A4 sheet, it is cut into A4 sheets with a 1 cm overlap to stick together.')}</p>
  <p class="u-et" id="u-pq-t">${T('Rejilla', 'Grid')}</p>
  ${seg('pl.tipo', [['mod', T('Los módulos de la calculadora', 'The calculator’s modules')], ['cuad', T('Cuadrícula cada…', 'Square grid every…')], ['nada', T('Sin rejilla', 'No grid')]], T('Qué rejilla lleva', 'Which grid it has'))}
  <div class="u-fila mt" id="u-pn-g" hidden>${campo('u-pn', T('Cada (cm)', 'Every (cm)'), 'pl.n')}</div>
  <div class="u-checks mt">${chk('u-diag', 'pl.diag', T('Diagonales de cada casilla', 'Diagonals of each cell'))}${chk('u-cotas', 'pl.cotas', T('Medidas en los bordes de la rejilla', 'Measurements along the grid edges'))}${chk('u-ejes', 'pl.ejes', T('Ejes y diagonales del papel', 'Paper axes and diagonals'))}${chk('u-marcas', 'pl.marcas', T('Marcas de centro en los bordes', 'Centre marks on the edges'))}${chk('u-borde', 'pl.borde', T('Margen punteado', 'Dotted margin'))}</div>
  <div class="u-vista" id="u-pvista"></div>
  <p class="u-res" id="u-pnota" aria-live="polite"></p>
  <div class="ops mt"><button type="button" class="prim" id="u-pdf">📄 ${T('Descargar el PDF', 'Download the PDF')}</button><button type="button" id="u-pdf4" hidden>🧩 ${T('En hojas A4 para pegar', 'On A4 sheets to stick together')}</button></div>
  <p class="msg" id="u-pmsg" role="status" aria-live="polite"></p>`)}`;
  }

  // El esquema de la serie A: rectángulos que comparten una esquina (todos en vertical), a escala
  function serieA() {
    const A = GRUPOS[0][2], s = 230 / 118.9, W = 84.1 * s, H = 118.9 * s;
    let r = '', t = '';
    A.forEach(q => { const w = q[3] * s, h = q[4] * s; r += `<rect x="1" y="${H - h + 1}" width="${w}" height="${h}" fill="none" stroke="currentColor" stroke-width="1"/>`; t += `<text x="${w - 3}" y="${H - h + 14}" text-anchor="end" font-size="11" fill="currentColor">${q[1]}</text>`; });
    return `<svg viewBox="0 0 ${W + 2} ${H + 2}" width="${Math.round(W + 2)}" height="${Math.round(H + 2)}" focusable="false">${r}${t}</svg>`;
  }

  function lista() {
    let h = '';
    const fila = q => { const [id, nm, ne, w, hh] = q, mm = Math.round(w * 10) + ' × ' + Math.round(hh * 10) + ' mm', nombre = en() ? ne : nm;
      return `<li class="u-it"><span class="u-nom">${esc(nombre)}</span><span class="u-med">${med(w, hh)}</span><span class="u-mm">${mm}</span><button type="button" data-usar="${esc(id)}" data-nom="${esc(nombre)}">${T('Usar', 'Use')}</button>${id[0] === 'u' && /^u\d+$/.test(id) ? `<button type="button" class="u-quitar" data-quitar="${esc(id)}" aria-label="${esc(T('Quitar ', 'Remove ') + nombre)}">${T('Quitar', 'Remove')}</button>` : ''}</li>`; };
    GRUPOS.forEach(g => { h += `<h3 class="grupo-t">${en() ? g[1][1] : g[1][0]}</h3><ul class="u-lista">${g[2].map(fila).join('')}</ul>`; });
    if (E.mis.length) h += `<h3 class="grupo-t">${T('Mis tamaños', 'My sizes')}</h3><ul class="u-lista">${E.mis.map(q => fila([q.id, q.n, q.n, q.w, q.h])).join('')}</ul>`;
    $('u-lista').innerHTML = h;
  }
  function selector() {
    const o = [];
    GRUPOS.forEach(g => o.push(`<optgroup label="${esc(en() ? g[1][1] : g[1][0])}">${g[2].map(q => `<option value="${q[0]}">${esc(en() ? q[2] : q[1])} · ${med(q[3], q[4])}</option>`).join('')}</optgroup>`));
    if (E.mis.length) o.push(`<optgroup label="${esc(T('Mis tamaños', 'My sizes'))}">${E.mis.map(q => `<option value="${esc(q.id)}">${esc(q.n)} · ${med(q.w, q.h)}</option>`).join('')}</optgroup>`);
    o.push(`<option value="medida">${T('A medida…', 'Custom…')}</option>`);
    $('u-tam').innerHTML = o.join('');
  }

  // El dibujo a escala del papel (300 px por el lado largo)
  function vistaPapel(M, dentro, aria) {
    const s = 300 / Math.max(M.w, M.h), W = M.w * s, H = M.h * s;
    return `<svg viewBox="-4 -4 ${W + 8} ${H + 8}" width="${Math.round(W + 8)}" height="${Math.round(H + 8)}" role="img" aria-label="${esc(aria)}"><rect x="0" y="0" width="${W}" height="${H}" fill="#fffdf8" stroke="#8a8478"/>${M.m > 0 ? `<rect x="${M.m * s}" y="${M.m * s}" width="${Math.max(0, W - 2 * M.m * s)}" height="${Math.max(0, H - 2 * M.m * s)}" fill="none" stroke="#b9b2a5" stroke-dasharray="4 3"/>` : ''}${dentro(s)}</svg>`;
  }
  const gris = g => { const v = Math.round(Math.max(0, Math.min(1, g)) * 255); return `rgb(${v},${v},${v})`; };
  function lineasSVG(pr, s) {
    let o = '';
    pr.L.filter(l => !l.pdf).forEach(l => { o += `<line x1="${(l.x1 * s).toFixed(1)}" y1="${(l.y1 * s).toFixed(1)}" x2="${(l.x2 * s).toFixed(1)}" y2="${(l.y2 * s).toFixed(1)}" stroke="${gris(l.g * 0.9)}" stroke-width="${Math.max(0.5, l.w / 10 * s).toFixed(2)}"${l.d ? ` stroke-dasharray="${l.d.map(v => (v * s / 10).toFixed(1)).join(' ')}"` : ''}/>`; });
    pr.T.filter(t => !t.pdf).forEach(t => { o += `<text x="${(t.x * s).toFixed(1)}" y="${(t.y * s).toFixed(1)}" font-size="${Math.max(5, t.pt * 2.54 / 72 * s).toFixed(1)}" fill="#555" font-family="'Alegreya Sans',sans-serif">${esc(t.t)}</text>`; });
    return o;
  }

  function ponerSiHay(id, valor) { const e = $(id); if (e && document.activeElement !== e) e.value = valor == null ? '' : nf(valor, 3); }
  function actualizar() {
    const M = papelActual(E), { aw, ah } = area(M);
    // Tu papel
    const hayArea = aw > 0 && ah > 0;
    $('u-resumen').textContent = M.w > 0 && M.h > 0 ? `${M.nombre} · ${med(M.w, M.h)} · ${T('margen', 'margin')} ${nf(M.m)} cm · ${T('área útil', 'usable area')} ${hayArea ? med(aw, ah) : T('ninguna (el margen es demasiado grande)', 'none (the margin is too big)')}` : T('Escribe el ancho y el alto de tu papel.', 'Enter your paper’s width and height.');
    $('u-tam').value = E.p; $('u-medida').hidden = E.p !== 'medida'; $('u-ori').hidden = E.p === 'medida';
    ['u-w', 'u-h'].forEach((id, i) => ponerSiHay(id, i ? E.h : E.w));
    ponerSiHay('u-m', E.m);
    raiz.querySelectorAll('[data-usar]').forEach(b => { const on = b.dataset.usar === E.p; b.innerHTML = on ? '<span aria-hidden="true">✓ </span>' + T('En uso', 'In use') : T('Usar', 'Use'); b.setAttribute('aria-label', (on ? T('En uso: ', 'In use: ') : T('Usar ', 'Use ')) + b.dataset.nom); });
    // Segmentos y casillas
    raiz.querySelectorAll('button[data-k][data-v]').forEach(b => b.setAttribute('aria-pressed', String(getK(b.dataset.k)) === b.dataset.v));
    raiz.querySelectorAll('input[data-bool]').forEach(c => { c.checked = !!getK(c.dataset.k); });
    // 2 · Calculadora
    const c = E.mod; $('u-mdado').hidden = c.modo !== 'dado'; $('u-mrep').hidden = c.modo !== 'reparto'; $('u-mhg').hidden = !!c.cuad;
    ['mw', 'mh', 'nx', 'ny', 'pr'].forEach(k => ponerSiHay('u-' + k, c[k]));
    const R = calcular(M, c);
    const msgs = { papel: T('Elige un tamaño de papel o escribe el ancho y el alto.', 'Pick a paper size or enter the width and height.'), margen: T('El margen es demasiado grande: no queda área útil. Redúcelo arriba.', 'The margin is too big: no usable area is left. Reduce it above.'), modulo: T('Escribe el módulo (0,5 cm como mínimo) o más pocas repeticiones.', 'Enter the module (0.5 cm at least) or fewer repetitions.'), reparto: T('Escribe cuántas repeticiones quieres (de 1 a 200) y la proporción.', 'Enter how many repetitions you want (1 to 200) and the ratio.'), 'no-cabe': R.error === 'no-cabe' ? T(`El módulo (${med(R.mw, R.mh)}) no cabe en el área útil (${med(R.aw, R.ah)}). Haz el módulo más pequeño o el margen menor.`, `The module (${med(R.mw, R.mh)}) does not fit in the usable area (${med(R.aw, R.ah)}). Make the module smaller or the margin smaller.`) : '' };
    if (R.error) { $('u-cres').innerHTML = `<p>${esc(msgs[R.error])}</p>`; $('u-cvista').innerHTML = ''; }
    else {
      const f = (x, y) => `${nf(x)} cm`, lado = R.lim ? (R.lim === 'ancho' ? T('lo que manda es el ancho', 'the width is what limits it') : T('lo que manda es el alto', 'the height is what limits it')) : '';
      const marcas = (v, max = 12) => v.slice(0, max).map(x => nf(x)).join(' · ') + (v.length > max ? ' …' : '');
      $('u-cres').innerHTML = `<dl class="u-dl">
        <dt>${T('Módulo', 'Module')}</dt><dd><b>${med(R.mw, R.mh)}</b> (${nf(R.mw * 10, 1)} × ${nf(R.mh * 10, 1)} mm)${lado ? ` · ${lado}` : ''}</dd>
        <dt>${T('Repeticiones', 'Repetitions')}</dt><dd><b>${R.nx} × ${R.ny}</b> = ${R.total} ${T(R.total === 1 ? 'módulo' : 'módulos', R.total === 1 ? 'module' : 'modules')}</dd>
        <dt>${T('Empieza a', 'Start at')}</dt><dd><b>${f(R.x0)}</b> ${T('del borde izquierdo y', 'from the left edge and')} <b>${f(R.y0)}</b> ${T('del borde de arriba', 'from the top edge')}</dd>
        <dt>${T('Sobra', 'Left over')}</dt><dd>${nf(R.sx)} cm ${T('a lo ancho y', 'across and')} ${nf(R.sy)} cm ${T('a lo alto (repartido por igual a cada lado)', 'down (shared equally on each side)')}</dd></dl>
        <p class="u-marcas"><b>${T('Marcas en el borde de arriba', 'Marks along the top edge')}</b> (${T('cm desde el borde izquierdo', 'cm from the left edge')}): ${marcas(R.xs)}</p>
        <p class="u-marcas"><b>${T('Marcas en el borde izquierdo', 'Marks along the left edge')}</b> (${T('cm desde el borde de arriba', 'cm from the top edge')}): ${marcas(R.ys)}</p>
        ${R.ajustes.length && (R.sx > 0.05 || R.sy > 0.05) ? `<p class="u-marcas"><b>${T('Si no quieres que sobre', 'If you do not want any left over')}</b>: ${R.ajustes.map(q => T(`${q.n} repeticiones a lo ancho → módulo de ${med(q.mw, q.mh)} (caben ${q.filas} filas, sobra ${nf(q.sobraY)} cm)`, `${q.n} repetitions across → ${med(q.mw, q.mh)} module (${q.filas} rows fit, ${nf(q.sobraY)} cm left over)`)).join('; ')}.</p>` : ''}`;
      $('u-cvista').innerHTML = R.xs.length + R.ys.length > 400 ? `<p class="muted">${T('Son tantas repeticiones que no se dibujan aquí.', 'There are so many repetitions that they are not drawn here.')}</p>`
        : vistaPapel(M, s => `<rect x="${R.xs[0] * s}" y="${R.ys[0] * s}" width="${(R.xs[R.nx] - R.xs[0]) * s}" height="${(R.ys[R.ny] - R.ys[0]) * s}" fill="#e9efe9" stroke="none"/>` + R.xs.map(x => `<line x1="${x * s}" y1="${R.ys[0] * s}" x2="${x * s}" y2="${R.ys[R.ny] * s}" stroke="#1f5f5b" stroke-width=".8"/>`).join('') + R.ys.map(y => `<line x1="${R.xs[0] * s}" y1="${y * s}" x2="${R.xs[R.nx] * s}" y2="${y * s}" stroke="#1f5f5b" stroke-width=".8"/>`).join(''), T(`Tu papel ${M.nombre} con ${R.nx} por ${R.ny} módulos centrados`, `Your ${M.nombre} paper with ${R.nx} by ${R.ny} centred modules`));
    }
    // 3 · Escalador
    const e = E.esc; $('u-emed').hidden = e.modo !== 'med'; $('u-epap').hidden = e.modo !== 'papel';
    ['e0', 'e1', 'lw', 'lh'].forEach(k => ponerSiHay('u-' + k, e[k]));
    const fa = factor(e.e0, e.e1); if (document.activeElement !== $('u-ef')) $('u-ef').value = fa ? nf(fa * 100, 1) : '';
    $('u-eres').innerHTML = fa ? `${T('Factor', 'Factor')} <b>× ${nf(fa, 3)}</b> (<b>${nf(fa * 100, 1)} %</b>). ${fa > 1 ? T('Al fotocopiar o imprimir, amplía al ', 'When photocopying or printing, enlarge to ') : T('Al fotocopiar o imprimir, reduce al ', 'When photocopying or printing, reduce to ')}${nf(fa * 100, 0)} %.` : T('Escribe lo que mide ahora y lo que quieres que mida.', 'Enter what it measures now and what you want it to measure.');
    e.otras.forEach((v, i) => { ponerSiHay('u-o' + i, v); $('u-os' + i).textContent = v != null && fa ? nf(v * fa) + ' cm' : '—'; });
    const Lh = llenar(aw, ah, e.lw, e.lh);
    $('u-lres').innerHTML = !hayArea ? esc(msgs.margen) : Lh ? `${T('Escala máxima', 'Maximum scale')}: <b>× ${nf(Lh.f, 3)}</b> (<b>${nf(Lh.f * 100, 1)} %</b>). ${T('El dibujo medirá', 'The drawing will measure')} <b>${med(Lh.W, Lh.H)}</b> ${T('y sobrarán', 'and')} ${nf(Lh.sobraX / 2)} cm ${T('a cada lado y', 'each side and')} ${nf(Lh.sobraY / 2)} cm ${T('arriba y abajo', 'above and below')} (${T('en el área útil de', 'inside the usable area of')} ${M.nombre}).${Lh.girar ? ' ' + T(`Con el papel girado llenarías más: × ${nf(Lh.girar, 3)}.`, `With the paper turned you would fill more: × ${nf(Lh.girar, 3)}.`) : ''}` : T('Escribe el ancho y el alto del dibujo.', 'Enter the drawing’s width and height.');
    // 4 · Plantilla
    const P = E.pl; $('u-pn-g').hidden = P.tipo !== 'cuad'; ponerSiHay('u-pn', P.n);
    const calc = R.error ? null : R, titulo = `Mosaicos · ${T('plantilla a tamaño real', 'actual-size template')} · ${M.nombre}${P.tipo === 'mod' && calc ? ' · ' + T('módulo ', 'module ') + med(calc.mw, calc.mh) : ''}`;
    ult = null; const ok = M.w >= 5 && M.h >= 5;
    $('u-pdf').disabled = !ok; $('u-pdf4').hidden = !ok || cabeEnA4(M.w, M.h);
    if (!ok) { $('u-pvista').innerHTML = ''; $('u-pnota').textContent = T('Elige un papel de 5 cm o más por cada lado.', 'Pick a paper of 5 cm or more on each side.'); return; }
    const pr = primitivas(M, calc, P, titulo); ult = { M, pr, titulo };
    $('u-pvista').innerHTML = vistaPapel(M, s => lineasSVG(pr, s), T(`Vista de la plantilla de ${M.nombre}`, `Preview of the ${M.nombre} template`));
    const H = hojasA4(M.w, M.h), nota = [];
    if (P.tipo === 'mod' && !calc) nota.push(T('Falta el módulo: arréglalo en la calculadora para que la plantilla lleve rejilla.', 'The module is missing: fix it in the calculator so the template has a grid.'));
    if (P.tipo === 'cuad' && !(P.n >= 0.5)) nota.push(T('Escribe cada cuántos cm va la cuadrícula (0,5 como mínimo).', 'Enter how many cm apart the grid lines are (0.5 at least).'));
    if (pr.omitidas === 'rejilla') nota.push(T('Hay tantas líneas que la rejilla no se dibuja: usa una separación mayor.', 'There are so many lines that the grid is not drawn: use a larger spacing.'));
    if (pr.omitidas === 'diagonales') nota.push(T('Hay tantas casillas que las diagonales no se dibujan.', 'There are so many cells that the diagonals are not drawn.'));
    nota.push(cabeEnA4(M.w, M.h) ? T('Cabe en una hoja A4: se imprime en una sola hoja.', 'It fits on one A4 sheet: it prints on one sheet.') : T(`No cabe en una hoja A4: en hojas A4 salen ${H.nx * H.ny} (${H.ny} ${H.ny === 1 ? 'fila' : 'filas'} × ${H.nx} ${H.nx === 1 ? 'columna' : 'columnas'}).`, `It does not fit on one A4 sheet: on A4 sheets it takes ${H.nx * H.ny} (${H.ny} ${H.ny === 1 ? 'row' : 'rows'} × ${H.nx} ${H.nx === 1 ? 'column' : 'columns'}).`));
    $('u-pnota').textContent = nota.join(' ');
  }

  async function entregar(blob, nombre) {
    const file = new File([blob], nombre, { type: blob.type });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return T('Listo.', 'Done.'); } catch (e) { if (e.name === 'AbortError') return ''; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.hidden = true; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    return T('Descargado: ', 'Downloaded: ') + nombre;
  }
  const slug = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  function enlazar() {
    const msg = t => { $('u-msg').textContent = ''; setTimeout(() => $('u-msg').textContent = t, 40); };
    // Campos de número
    raiz.addEventListener('input', ev => {
      const t = ev.target;
      if (t.dataset.otra !== undefined) { E.esc.otras[+t.dataset.otra] = num(t.value); guardar(); actualizar(); return; }
      if (t.dataset.factor) { const v = num(t.value); if (v && v > 0 && E.esc.e0) { E.esc.e1 = +(E.esc.e0 * v / 100).toFixed(4); guardar(); actualizar(); } return; }
      if (t.dataset.nuevo || t.id === 'u-nn') return;
      if (t.tagName === 'INPUT' && t.type === 'text' && t.dataset.k) { let v = num(t.value); if (v != null && v < 0) v = null; if (t.dataset.k !== 'm' && v === 0) v = null; setK(t.dataset.k, v); guardar(); actualizar(); }
    });
    raiz.addEventListener('change', ev => {
      const t = ev.target;
      if (t.id === 'u-tam') { E.p = t.value; guardar(); actualizar(); }
      else if (t.dataset && t.dataset.bool) { setK(t.dataset.k, t.checked); guardar(); actualizar(); }
    });
    raiz.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.usar) { E.p = b.dataset.usar; guardar(); actualizar(); msg(T(`${b.dataset.nom} elegido como tu papel.`, `${b.dataset.nom} chosen as your paper.`)); return; }
      if (b.dataset.quitar) { const q = E.mis.find(x => x.id === b.dataset.quitar); E.mis = E.mis.filter(x => x.id !== b.dataset.quitar); if (E.p === b.dataset.quitar) E.p = 'A4'; guardar(); selector(); lista(); actualizar(); msg(T(`Quitado: ${q ? q.n : ''}.`, `Removed: ${q ? q.n : ''}.`)); return; }
      if (b.dataset.pr) { E.mod.pr = +b.dataset.pr; guardar(); actualizar(); return; }
      if (b.dataset.k && b.dataset.v !== undefined) { const v = b.dataset.v; setK(b.dataset.k, v === 'v' || v === 'h' ? v : v); guardar(); actualizar(); return; }
      if (b.id === 'u-pdf' || b.id === 'u-pdf4') {
        if (!ult) return; const grande = b.id === 'u-pdf4', { M, pr, titulo } = ult;
        try {
          const blob = grande ? pdfA4(M, pr, titulo) : pdfEntero(M, pr);
          entregar(blob, `plantilla-${slug(M.nombre)}-${grande ? 'hojas-a4' : '1a1'}.pdf`).then(t => { $('u-pmsg').textContent = t; });
        } catch (e) { $('u-pmsg').textContent = T('No se ha podido hacer el PDF.', 'The PDF could not be made.'); }
      }
    });
    $('u-nuevo').addEventListener('submit', ev => {
      ev.preventDefault();
      const n = $('u-nn').value.trim(), w = num($('u-nw').value), h = num($('u-nh').value);
      if (!n || !(w >= 5 && h >= 5 && w <= 300 && h <= 300)) { msg(T('Escribe un nombre y un ancho y un alto de entre 5 y 300 cm.', 'Enter a name and a width and height between 5 and 300 cm.')); return; }
      if (E.mis.length >= 20) { msg(T('Ya tienes 20 tamaños: quita alguno.', 'You already have 20 sizes: remove one.')); return; }
      const id = 'u' + Date.now(); E.mis.push({ id, n, w: Math.min(w, h), h: Math.max(w, h) }); E.p = id; guardar(); selector(); lista(); actualizar();
      $('u-nn').value = ''; $('u-nw').value = ''; $('u-nh').value = ''; msg(T(`Guardado: ${n}. Ya es tu papel.`, `Saved: ${n}. It is now your paper.`));
    });
  }

  function montar(v) {
    if (!v.dataset.listo) {
      cargar(); raiz = v; v.innerHTML = `<div class="u-wrap">${esqueleto()}</div>`; selector(); lista(); enlazar(); v.dataset.listo = '1';
    }
    actualizar();
  }
  return { montar, calcular, llenar, factor, hojasA4, cabeEnA4, primitivas, pdfEntero, pdfA4, papelActual, area, GRUPOS, nf, num, E0 };
})();
if (typeof module !== 'undefined') module.exports = UTILIDADES;
