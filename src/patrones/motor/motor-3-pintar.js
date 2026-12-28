/* ===== Motor común · parte 3 de 5: tandas de pintura, plantilla numerada y 5 · Pintar (4.0) =====
   El motor es una sola función (de la parte 1 a la 5): este archivo no se puede leer suelto. herramientas/construir.js
   junta las cinco partes, en orden, en comun/motor.js. Antes estaba todo en src/patrones/app.js (364 KB). */
  // ---------- 3.11 · Tandas de pintura y plantilla numerada ----------
  // Nombre de un color: la pintura de la carta elegida (si hay) o el nombre en su paleta
  function nombreColor(h) {
    const ag = ACUARELA.nombreAguada(EST.carta, h); if (ag) return ag;   // 3.36: las aguadas de una sola pintura
    const r = CARTAS[EST.carta] && ACUARELA.pintura(EST.carta, h); if (r) return (r[1] ? '' : '≈ ') + ACUARELA.nombre(r[0]);
    return ACUARELA.nombreLibre(h, PALETAS.flatMap(P => P.c));   // 3.21: nunca solo «color» (salía con los colores de «Otro color» o de versiones viejas)
  }
  // Los colores usados, de claro a oscuro, con su número (el mismo en las tandas y en la plantilla numerada)
  function leyenda(colores) {
    const M = new Map(); Object.values(colores || {}).forEach(h => { if (h) M.set(h.toLowerCase(), h); });
    return [...M.values()].sort((a, b) => ACUARELA.claridad(b) - ACUARELA.claridad(a)).map((h, k) => ({ n: k + 1, h, nombre: nombreColor(h) }));
  }
  // Tandas: color a color, de claro a oscuro; dentro de un color, las piezas que se tocan van a tandas distintas.
  // pv: piezas vecinas de cada una. «propia»: las copias de esa pieza se tocan entre sí (hay que pintarlas alternas).
  function tandasDe(colores, pv) {
    const o = [];
    for (const L of leyenda(colores)) {
      const piezas = Object.keys(colores).map(Number).filter(i => colores[i] && colores[i].toLowerCase() === L.h.toLowerCase()), grupos = [];
      for (const i of piezas) { const g = grupos.find(G => G.every(j => !(pv[i] || []).includes(j))); if (g) g.push(i); else grupos.push([i]); }
      grupos.forEach((g, k) => o.push({ ...L, piezas: g, parte: grupos.length > 1 ? k + 1 : 0, propia: g.some(i => (pv[i] || []).includes(i)) }));
    }
    return o;
  }
  let tandaVer = -1, cintaSet = new Set();   // 3.27: las piezas que son la cinta (o las juntas): su tanda dice «la cinta», como el orden para pintar
  function pintarTandas(st, pv) {
    const ol = $('tandas'); if (!ol) return;
    const T = tandasDe(st.colores, pv); if (tandaVer >= T.length) tandaVer = -1;
    $('tarj-tandas').hidden = !T.length;
    // 3.81 · Una sola lista: las tandas llevan también la parte del dibujo de cada color (la que daba «Orden para pintar», que ya no sale aparte)
    const ord = $('tarj-orden'), pct = h => { const li = ord && ord.querySelector(`li[data-h="${h.toLowerCase()}"]`); return li ? li.dataset.pct : ''; };
    if (ord && T.length) ord.hidden = true;
    { const n = T.filter(t => mancha(t.h)).length, el = $('tandas-mancha'); if (el) el.textContent = !CARTAS[EST.carta] ? tx('Elige una marca de acuarela y aquí se avisará de los colores con pigmentos que manchan el papel.', 'Choose a watercolour brand and the colours with staining pigments will be flagged here.') : n ? tx('⚠ Los colores marcados llevan un pigmento que mancha el papel (como el ftalo): no se pueden levantar con agua. Píntalos con la mezcla ya probada y sin repasar; si dudas, déjalos para el final de su claridad.', '⚠ The marked colours contain a staining pigment (like phthalo): they cannot be lifted with water. Paint them with a tested mix and without going over; if in doubt, leave them for the end of their lightness.') : tx('Ningún color lleva pigmentos que manchen: si te equivocas, se puede levantar con un pincel húmedo y papel absorbente.', 'No colour has staining pigments: if you make a mistake, you can lift it with a damp brush and kitchen paper.'); }
    ol.innerHTML = T.map((t, k) => `<li><button data-t="${k}" aria-pressed="${k === tandaVer}"><b>Tanda ${k + 1}</b> · ${t.n}. ${esc(t.nombre)}${t.parte ? ` (parte ${t.parte})` : ''}${t.parte <= 1 && pct(t.h) ? ` · ${pct(t.h)} % del dibujo` : ''} · ${/^cintas?\b/i.test(t.nombre) || (t.piezas.length && t.piezas.every(i => cintaSet.has(i))) ? 'la cinta' : t.piezas.length === 1 ? '1 pieza distinta' : t.piezas.length + ' piezas distintas'}${t.propia ? ' · sus copias se tocan: píntalas alternas' : ''}${mancha(t.h) ? ` · ${tx('⚠ mancha: acierta a la primera', '⚠ staining: get it right first time')}` : ''}</button></li>`).join('');
    ol.onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; const k = +b.dataset.t; tandaVer = tandaVer === k ? -1 : k; pintarTandas(st, pv); const f = ol.querySelector(`[data-t="${k}"]`); if (f) f.focus(); };
    // En el dibujo: las piezas de la tanda elegida, enteras; las demás, apagadas (no depende del color)
    const S = tandaVer >= 0 ? new Set(T[tandaVer].piezas) : null;
    document.querySelectorAll('#dib .cara[data-i]').forEach(x => x.classList.toggle('fuera-tanda', !!S && !S.has(+x.dataset.i)));
    $('tanda-msg').textContent = S ? `En el dibujo, solo la tanda ${tandaVer + 1}; las demás piezas salen apagadas. Vuelve a tocarla para verlo todo.` : '';
    zelligeVista();
  }
  // 6.1 · La receta de un color con la marca elegida (o null) y si alguna de sus pinturas mancha el papel
  const recetaDe = h => { const K = CARTAS[EST.carta] ? EST.carta : ''; if (!K) return null; const M = new Set((((EST.mias || {})[K]) || []).map(x => String(x).toLowerCase())); return ACUARELA.receta(K, h, M); };
  const mancha = h => { const r = recetaDe(h); return !!(r && r.a && [r.a, r.b].some(c => c && ACUARELA.pigmento(c).m === 2)); };
  // 6.1 · Vista «zellige»: cada pieza del dibujo con un tono un poco distinto (más clara o más oscura), como el azulejo vidriado.
  // Solo en la pantalla; la imagen y las plantillas no cambian. Se varía la claridad, no el color.
  const variar = (h, d) => '#' + [1, 3, 5].map(i => { let v = parseInt(h.slice(i, i + 2), 16) / 255; v = d > 0 ? v + (1 - v) * d : v * (1 + d); return Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0'); }).join('');
  function zelligeVista() {
    document.querySelectorAll('#dib .cara').forEach((x, k) => {
      if (x.dataset.f0 == null) { if (!EST.zellige) return; x.dataset.f0 = x.getAttribute('fill') || ''; }
      const f = x.dataset.f0;
      if (!EST.zellige || !/^#[0-9a-f]{6}$/i.test(f) || f.toLowerCase() === ACUARELA.PAPEL) { x.setAttribute('fill', f); return; }
      const r = ((Math.sin((k + 1) * 12.9898) * 43758.5453) % 1 + 1) % 1; x.setAttribute('fill', variar(f, (r - 0.5) * 0.18));
    });
  }
  // 6.1 · Pincel para cada color: según el ancho real de sus piezas en tu papel (ancho ≈ 4 × área / perímetro, el del círculo que cabe dentro)
  const PINCELES = () => [[0.4, tx('0 o 1', '0 or 1')], [0.8, tx('2 o 4', '2 or 4')], [1.5, '6'], [3, tx('8 o 10', '8 or 10')], [1e9, tx('12 o un plano de 2,5 cm', '12 or a 1-inch flat')]];
  const pincelN = w => PINCELES().find(p => w < p[0])[1];
  const cm1 = v => tx(String(Math.round(v * 10) / 10).replace('.', ','), String(Math.round(v * 10) / 10));
  function pintarPincel(pat, st) {
    const el = $('pincel-l'); if (!el) return;
    const Ley = leyenda(st.colores); $('tarj-pincel').hidden = !Ley.length; if (!Ley.length) return;
    const { caras } = CARAS.calcular(pat), R = medidas(pat).R;
    const per = v => v.reduce((a, p, i) => { const q = v[(i + 1) % v.length]; return a + Math.hypot(q.x - p.x, q.y - p.y); }, 0);
    let grande = false, fina = false; const PIN = {};
    el.innerHTML = Ley.filter(e => !(ACUARELA.aguada(e.h) || {}).papel).map(e => {
      const W = [], A = [];
      caras.forEach((c, i) => { if (String(st.colores[i] || '').toLowerCase() !== e.h.toLowerCase()) return; const a = c.A != null ? Math.abs(c.A) : areaPoli(c.v); W.push(4 * a / per(c.v) * R); A.push(a * R * R); });
      if (!W.length) return '';
      const w0 = Math.min(...W), w1 = Math.max(...W), a1 = Math.max(...A), n0 = pincelN(w0), n1 = pincelN(w1), g = w1 >= 2.5 || a1 >= 6, fi = w0 < 0.4;
      grande = grande || g; fina = fina || fi;
      const anchos = Math.abs(w1 - w0) < 0.05 ? tx(`piezas de ${cm1(w0)} cm de ancho`, `pieces ${cm1(w0)} cm wide`) : tx(`piezas de ${cm1(w0)} a ${cm1(w1)} cm de ancho`, `pieces ${cm1(w0)} to ${cm1(w1)} cm wide`);
      const nn = n0 === n1 ? tx(`pincel nº ${n0}`, `brush no. ${n0}`) : tx(`nº ${n0} en las estrechas y nº ${n1} en las anchas`, `no. ${n0} for the narrow ones and no. ${n1} for the wide ones`);
      PIN[e.h.toLowerCase()] = `${anchos} → ${nn}${g ? tx(' · aguada plana', ' · flat wash') : ''}${fi ? tx(' · con la punta', ' · with the tip') : ''}`;
      return `<li><i style="background:${e.h}" aria-hidden="true"></i><span><b>${e.n}</b> · <span>${esc(e.nombre)}</span>: ${PIN[e.h.toLowerCase()]}</span></li>`;
    }).join('');
    $('pincel-grande').hidden = !grande; $('pincel-fina').hidden = !fina;
    // 6.2 · Una sola lista por color: el pincel va dentro de «Cuánta mezcla» (antes, otra tarjeta con los mismos colores)
    const mz = $('mezcla'), tm = $('tarj-mezcla');
    if (mz && tm) {
      mz.querySelectorAll('li[data-h]').forEach(li => { const q = li.querySelector('.pincel-en'); if (q) q.remove(); const t = PIN[li.dataset.h.toLowerCase()], sp = li.querySelector(':scope > span'); if (t && sp) sp.insertAdjacentHTML('beforeend', `<span class="pincel-en">🖌 ${tx('Pincel', 'Brush')}: ${t}</span>`); });
      ['pincel-grande', 'pincel-fina'].forEach(i => { const x = $(i); if (x && x.parentElement !== tm) tm.appendChild(x); });
      $('tarj-pincel').hidden = true;
    }
  }
  const TXT_TANDAS = `<section class="tarj" id="tarj-tandas" hidden><h2 style="margin-top:0">Tandas de pintura</h2>
            <p style="margin-top:0">El orden para pintar: una tanda, dejar secar y la siguiente. Van de claro a oscuro y, dentro de cada tanda, ninguna pieza toca a otra, así que el color no se corre. Toca una para verla en el dibujo.</p>
            <p class="muted" id="tandas-mancha" style="margin:0 0 6px"></p>
            <ol class="tandas" id="tandas"></ol>
            <p class="muted" id="tanda-msg" role="status" aria-live="polite" style="margin:6px 0 0"></p>
          </section>`;
  // Números para la plantilla numerada: el número del color en el centro de cada pieza pintada, en cm del papel
  const dentroPoli = (p, v) => { let d = false; for (let i = 0, j = v.length - 1; i < v.length; j = i++) if ((v[i].y > p.y) !== (v[j].y > p.y) && p.x < (v[j].x - v[i].x) * (p.y - v[i].y) / (v[j].y - v[i].y) + v[i].x) d = !d; return d; };
  const centroDe = v => GEO.P(v.reduce((s, q) => s + q.x, 0) / v.length, v.reduce((s, q) => s + q.y, 0) / v.length);
  // Recorta un polígono (en cm) al rectángulo [x0, x1, y0, y1] (Sutherland-Hodgman)
  function cortaPoli(v, C) {
    const [x0, x1, y0, y1] = C;
    for (const [k, lim, s] of [['x', x0, 1], ['x', x1, -1], ['y', y0, 1], ['y', y1, -1]]) {
      const o = [];
      v.forEach((a, i) => { const b = v[(i + 1) % v.length], da = s * (a[k] - lim), db = s * (b[k] - lim); if (da >= 0) o.push(a); if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); o.push(GEO.P(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)); } });
      v = o; if (!v.length) break;
    }
    return C.forma && v.length ? OBRAF.cortar(v, C.forma) : v;   // 3.24: y por la forma del corte (tondo, octógono, arco)
  }
  // 3.23 · La obra: cada pieza se corta por el rectángulo y el número va en el centro del trozo que queda (si el trozo es demasiado pequeño, no lleva)
  const areaCm = v => Math.abs(v.reduce((s, p, i) => { const q = v[(i + 1) % v.length]; return s + p.x * q.y - q.x * p.y; }, 0) / 2);
  function centroTrozo(v) {
    const a2 = v.reduce((s, p, i) => { const q = v[(i + 1) % v.length]; return s + p.x * q.y - q.x * p.y; }, 0);
    if (Math.abs(a2) < 1e-9) return centroDe(v);
    let cx = 0, cy = 0; v.forEach((p, i) => { const q = v[(i + 1) % v.length], k = p.x * q.y - q.x * p.y; cx += (p.x + q.x) * k; cy += (p.y + q.y) * k; });
    const c = GEO.P(cx / (3 * a2), cy / (3 * a2)); if (dentroPoli(c, v)) return c;
    const m = centroDe(v); if (dentroPoli(m, v)) return m;
    let mejor = v[0], dm = Infinity; v.forEach(p => { const d = Math.hypot(p.x - c.x, p.y - c.y); if (d < dm) { dm = d; mejor = p; } });
    return GEO.P((mejor.x * 3 + c.x) / 4, (mejor.y * 3 + c.y) / 4);
  }
  const MIN_TROZO = 0.35;   // cm²: por debajo no cabe un número legible
  function obraNumeros(o, M) {
    const sal = [];
    for (const q of o) {
      const poli = cortaPoli(q.poli, M.corte); if (poli.length < 3 || areaCm(poli) < MIN_TROZO) continue;
      const c = centroTrozo(poli); sal.push({ ...q, poli, x: c.x, y: c.y, pt: Math.max(5, Math.min(q.pt, Math.sqrt(areaCm(poli)) * 3)) });
    }
    return sal;
  }
  // 8.2.2 · Dónde cabe el número en una pieza: en c, si ahí no toca las líneas; si no, en el punto más alejado de los bordes. [x, y, tamaño],
  // o null si ni el más pequeño (4 puntos) cabe sin pisar una línea
  function sitioNumero(v, c, pt) {
    const alto = p => p * 0.0353 * 0.42, lejos = p => { let d = Infinity; v.forEach((a, i) => { const b = v[(i + 1) % v.length], u = GEO.sub(b, a), l = GEO.dot(u, u) || 1, t = Math.max(0, Math.min(1, GEO.dot(GEO.sub(p, a), u) / l)); d = Math.min(d, GEO.dist(p, GEO.add(a, GEO.mul(u, t)))); }); return dentroPoli(p, v) ? d : -d; };
    if (lejos(c) >= alto(pt)) return [c.x, c.y, pt];
    let [x0, x1, y0, y1] = cajaPts(v), m = c, dm = lejos(c);
    for (let k = 0; k < 3; k++) { const w = (x1 - x0) / 12, h = (y1 - y0) / 12; for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) { const p = GEO.P(x0 + i * w, y0 + j * h), d = lejos(p); if (d > dm + 1e-9) { dm = d; m = p; } } [x0, x1, y0, y1] = [m.x - w, m.x + w, m.y - h, m.y + h]; }
    const t = Math.min(pt, dm / alto(1)); return t < 4 ? null : [m.x, m.y, t];
  }
  // lazo (8.2.2): cada pieza es lo que deja ver la cinta; el número va dentro de ese hueco, y si la cinta la tapa entera, sin número
  // corta (8.2.2, la numerada): las piezas del borde, cortadas por el dibujo; antes salían enteras por un lado y faltaban por el otro
  function numerosPapel(pat, M, lazo, corta) {
    const st = PP(pat.id), { caras } = CARAS.calcular(pat), Ley = leyenda(st.colores), num = new Map(Ley.map(e => [e.h.toLowerCase(), e.n])), o = [];
    const tam = v => { const a = Math.abs(v.reduce((s, p, i) => { const q = v[(i + 1) % v.length]; return s + p.x * q.y - q.x * p.y; }, 0) / 2); return Math.max(5, Math.min(10, Math.sqrt(a) * M.R * 3)); };
    const media = lazo ? (cintaDoble(pat) ? pat.cinta.w + 2 * (pat.cinta.o || 0) : Math.max(suelto(pat) ? 0 : .045, (st.anchoCinta ?? ANCHO_CINTA.inicial) / 100) * escalaCinta(pat) * (1 + INTERIOR_CINTA) / 2) / 2 * M.R : 0;
    const huecos = (i, c, v, poli) => { const h = st.colores[i]; if (!h) return; let P = poli.map(p => [p.x, p.y]); if (areaPol(P) < 0) P.reverse();
      const Q = encogerPartes(P, media).map(q => q.map(([x, y]) => GEO.P(x, y))).filter(q => q.length > 2 && areaCm(q) > 1e-4).sort((a, b) => areaCm(b) - areaCm(a));
      Q.forEach((q, k) => { const cc = dentroPoli(c, q) ? c : centroTrozo(q); o.push({ x: cc.x, y: cc.y, n: k ? '' : num.get(h.toLowerCase()), pt: Math.max(4, Math.min(tam(v), Math.sqrt(areaCm(q)) * 3)), h, poli: q }); }); };
    const poner = lazo ? huecos : (i, c, v, poli) => { const h = st.colores[i]; if (h) o.push({ x: c.x, y: c.y, n: num.get(h.toLowerCase()), pt: tam(v), h, poli }); };
    const situar = L => { L.forEach(q => { if (q.n === '' || !q.poli) return; const s = sitioNumero(q.poli, q, q.pt); if (s) [q.x, q.y, q.pt] = s; else q.n = ''; }); return L; };
    if (suelto(pat)) { caras.forEach((c, i) => { const q = centroDe(c.v); poner(i, GEO.P(M.cx + q.x * M.R, M.cy - q.y * M.R), c.v, c.v.map(p => GEO.P(M.cx + p.x * M.R, M.cy - p.y * M.R))); }); return { nums: lazo ? situar(o) : o, ley: Ley }; }
    const g = giroDe(pat), Rm = M.R;
    let aCm, D, vale;
    if (M.obra) {
      // 3.22 · La obra: sin girar, con el punto elegido en el centro de la hoja; solo las piezas con el centro dentro del corte
      const G = M.obra, [x0, x1, y0, y1] = M.corte;
      aCm = q => GEO.P(G.cx + (q.x - G.c0.x) * Rm, G.cy - (q.y - G.c0.y) * Rm);
      D = CARAS.desplazamientos(pat, Math.hypot(G.hw, G.hh) / Rm + Math.hypot(G.c0.x, G.c0.y) + 2);
      // 3.23: entran también las piezas cortadas por el borde cuyo centro queda fuera del corte, si queda de ellas un trozo que quepa un número
      vale = (q, c) => c.x > x0 - 6 * Rm && c.x < x1 + 6 * Rm && c.y > y0 - 6 * Rm && c.y < y1 + 6 * Rm;
    } else if (M.t.modo === 'mos') {
      const Bq = bloqueNxN(pat, nDe(M.t)), [a0, a1, b0, b1] = Bq.caja, mx = (a0 + a1) / 2, my = (b0 + b1) / 2, B = CARAS.bordes(pat);
      const { lista } = piezasMosaico(pat, nDe(M.t), filasRap(pat, nDe(M.t))), polis = lista.map(t => B[t.k].v.map(q => GEO.add(q, t.d)));
      aCm = q => { q = girar(q, g); return GEO.P(M.w / 2 + (q.x - mx) * Rm, M.h / 2 - (q.y - my) * Rm); };
      D = CARAS.desplazamientos(pat, Math.hypot(a1 - a0, b1 - b0) + Math.hypot(mx, my) + 2); vale = corta ? (q, c) => Math.abs(c.x - M.w / 2) < (a1 - a0) / 2 * Rm + 2 * Rm && Math.abs(c.y - M.h / 2) < (b1 - b0) / 2 * Rm + 2 * Rm : (q) => polis.some(v => dentroPoli(q, v));
    } else {
      aCm = q => { q = girar(q, g); return GEO.P(M.w / 2 + q.x * Rm, M.h / 2 - q.y * Rm); };
      D = CARAS.desplazamientos(pat, Math.hypot(M.w, M.h) / 2 / Rm + 2);
      vale = corta ? (q, c) => c.x > M.m - 2 * Rm && c.x < M.w - M.m + 2 * Rm && c.y > M.m - 2 * Rm && c.y < M.h - M.m + 2 * Rm : (q, c) => c.x > M.m + 0.2 && c.x < M.w - M.m - 0.2 && c.y > M.m + 0.2 && c.y < M.h - M.m - 0.2;
    }
    for (const d of D) caras.forEach((c, i) => { const q = GEO.add(centroDe(c.v), d), cc = aCm(q); if (vale(q, cc)) poner(i, cc, c.v, c.v.map(p => aCm(GEO.add(p, d)))); });
    if (M.obra) return { nums: corta ? situar(obraNumeros(o, M)) : obraNumeros(o, M), ley: Ley };
    if (corta) {
      const xy = v => v.map(p => [p.x, p.y]), Kb = M.t.modo === 'mos' ? bloqueCm(pat, nDe(M.t), q => { const p = aCm(q); return [p.x, p.y]; }) : null, pts = Kb && Kb.flat();
      const C = Kb ? [Math.min(...pts.map(p => p[0])), Math.max(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[1]))] : [M.m, M.w - M.m, M.m, M.h - M.m];
      const llena = !Kb || Math.abs(Kb.reduce((t, K) => t + Math.abs(areaPol(K)), 0) - (C[1] - C[0]) * (C[3] - C[2])) < 1e-4 || !Kb.every(esConvexo), sal = [];
      for (const q of o) {
        if (q.poli.every(p => p.x > C[0] && p.x < C[1] && p.y > C[2] && p.y < C[3]) && llena) { sal.push(q); continue; }
        const T = llena ? [cortaPoli(q.poli, C)] : Kb.map(K => recortarConvexo(xy(q.poli), K).map(([x, y]) => GEO.P(x, y))), A = areaCm(q.poli);
        if (!llena && T.reduce((t, v) => t + (v.length > 2 ? areaCm(v) : 0), 0) > A * .999) { sal.push(q); continue; }   // 8.2.3: entre dos piezas del mosaico, pero entera: no se parte
        // el número, una vez, en el trozo mayor; en un trozo que no llega a 0,35 cm², solo si es la pieza casi entera
        T.filter(v => v.length > 2 && areaCm(v) > 1e-3).sort((a, b) => areaCm(b) - areaCm(a)).forEach((v, k) => { const a = areaCm(v), c = dentroPoli(q, v) ? q : centroTrozo(v), con = !k && (a >= MIN_TROZO || a > A * .95); sal.push({ ...q, poli: v, x: c.x, y: c.y, n: con ? q.n : '', pt: Math.max(4, Math.min(q.pt, Math.sqrt(a) * 3)) }); });
      }
      return { nums: situar(sal), ley: Ley };
    }
    return { nums: o, ley: Ley };
  }
  // En Calcar: con «Numerada para pintar», qué es y la leyenda de colores (o aviso si aún no está pintado)
  function numeradaUI(pat, M, que) {
    const nota = $('pnum'), ul = $('pnum-ley'); if (!nota) return; const si = que === 'numerada'; nota.hidden = !si; ul.hidden = !si; if ($('pnum-g')) $('pnum-g').hidden = !si; if ($('pnum-j')) { $('pnum-j').hidden = !si || conLazoPapel(pat, true); $('pnum-junta').querySelectorAll('[data-j]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.j === (+EST.junta || 0)))); } if (!si) return;
    const L = leyenda(PP(pat.id).colores);
    nota.textContent = L.length ? 'Las líneas finales en gris claro, para calcarlas, y en cada pieza el número de su color. La leyenda va en el margen de abajo del PDF; los números siguen el orden para pintar (de claro a oscuro).' + (conLazoPapel(pat, true) ? ' La cinta va sin número.' : '') + (CARTAS[EST.carta] ? '' : ' Si eliges una marca de acuarela en Pintar, salen los nombres de sus pinturas.') : 'Aún no has pintado el dibujo: elige los colores en «Pintar» y aquí saldrá cada pieza con el número de su color.';
    ul.innerHTML = L.map(e => `<li><i style="background:${e.h}" aria-hidden="true"></i><span><b>${e.n}</b> · ${esc(e.nombre)}</span></li>`).join('');
  }
  // 3.14 · «En grises»: cada pieza de la plantilla numerada, rellena con la claridad (L*) de su color, para ver el claro y el oscuro en el papel
  const grisDe = h => Math.max(0, Math.min(1, ACUARELA.claridad(h) / 100));
  function rellenosPDF(doc, N) { if (!EST.numGris) return; N.nums.forEach(q => q.poli && doc.relleno(q.poli, grisDe(q.h).toFixed(3))); }
  // 6.1 · Junta entre piezas en la numerada: cada pieza pintada, encogida media junta (en mm, EST.junta); entre dos queda el blanco del papel.
  // Con junta, no se dibujan las líneas finales (quedarían dentro de la tira blanca). Devuelven si han dibujado algo.
  const juntaCm = () => (+EST.junta || 0) / 10;
  const juntaPolis = N => { const d = juntaCm() / 2; if (!d) return []; return N.nums.filter(q => q.poli && q.poli.length > 2).map(q => encogerPol(q.poli.map(p => [p.x, p.y]), d)).filter(Boolean); };
  function juntaPDF(doc, N) { const L = juntaPolis(N); L.forEach(P => P.forEach((a, i) => { const b = P[(i + 1) % P.length]; doc.linea(a[0], a[1], b[0], b[1], EST.numGris ? 0.1 : 0.45, 0.18); })); return L.length > 0; }
  const juntaVista = (N, s) => { const L = juntaPolis(N); return L.length ? `<path d="${L.map(P => 'M' + P.map(p => f(p[0] * s) + ' ' + f(p[1] * s)).join('L') + 'Z').join('')}" fill="none" stroke="#1f1d1a" stroke-width=".7"/>` : ''; };
  const numG = q => EST.numGris && grisDe(q.h) < 0.5 ? 1 : 0.2;
  const rellenosVista = (N, s) => EST.numGris ? N.nums.filter(q => q.poli).map(q => { const v = Math.round(grisDe(q.h) * 255); return `<path d="M${q.poli.map(p => f(p.x * s) + ' ' + f(p.y * s)).join('L')}Z" fill="rgb(${v},${v},${v})"/>`; }).join('') : '';
  const numVista = (q, s) => `<text x="${f(q.x * s)}" y="${f(q.y * s)}" font-size="${f(Math.max(4, q.pt * s / 28.35 * 0.9))}"${EST.numGris && grisDe(q.h) < 0.5 ? ' fill="#fff"' : ''}>${q.n}</text>`;
  const leyTxt = e => `${e.n} · ${e.nombre.replace(/^≈ /, '≈')}`;
  // La leyenda en el PDF, en el margen de abajo (en columnas si hacen falta)
  function leyendaPDF(doc, M, ley) {
    if (!ley.length) return;
    // A la derecha de la raya de 5 cm (que va abajo a la izquierda, de 1 a 7 cm)
    const mb = M.abajo != null ? M.abajo : M.m, fila = 0.38, y0 = M.h - mb + 0.5, filas = Math.max(1, Math.floor((mb - 0.5) / fila)), cols = Math.ceil(ley.length / filas), x0 = 8, ancho = (M.w - x0 - 0.5) / Math.max(1, cols);
    ley.forEach((e, k) => doc.texto(x0 + Math.floor(k / filas) * ancho, y0 + (k % filas) * fila, leyTxt(e), 7, 0.15));
  }
  // 5 · Pintar (3.10): lo de Colorear del kit y, debajo, cómo pintarlo en acuarela; ya no hay «Siguiente: en papel»
  // 3.14 · Cuánta mezcla preparar de cada color: su superficie en tu papel (según «Empezar» y el tamaño de la pieza)
  // por lo que suele empapar una aguada en papel de acuarela de 300 g (de 0,01 a 0,02 ml por cm²). Es una orientación.
  const areaPoli = v => Math.abs(v.reduce((a, p, i) => { const q = v[(i + 1) % v.length]; return a + p.x * q.y - q.x * p.y; }, 0) / 2);
  function mezclaDe(pat, st) {
    const Ley = leyenda(st.colores); if (!Ley.length) return null;
    const { caras } = CARAS.calcular(pat), M = medidas(pat), R = M.R, A = caras.map(c => c.A != null ? Math.abs(c.A) : areaPoli(c.v)), tot = A.reduce((a, b) => a + b, 0);
    let papel;
    if (suelto(pat)) papel = tot * R * R;
    else if (M.obra) papel = M.obra.area * M.obra.hojas;   // 3.22: la superficie del mosaico de la obra (3.24: con su forma y todas sus hojas)
    else if (M.t && M.t.modo === 'mos') papel = bloqueNxN(pat, nDe(M.t)).piezas * areaPoli(pat.borde.v) * R * R;
    else papel = Math.max(0, (M.w - 2 * M.m) * (M.h - 2 * M.m));
    return Ley.map(e => { const a = caras.reduce((s2, c, i) => s2 + (String(st.colores[i] || '').toLowerCase() === e.h.toLowerCase() ? A[i] : 0), 0) / (suelto(pat) ? 1 : tot) * (suelto(pat) ? R * R : papel); return Object.assign({ cm2: a }, e); });
  }
  const INGLES_ON = () => typeof INGLES !== 'undefined' && !!INGLES;
  const ml = v => v < 1 ? 'menos de 1 ml' : `${String(Math.round(v * 10) / 10).replace('.', ',')} ml`;
  function pintarMezcla(pat, st) {
    const el = $('mezcla'); if (!el) return; const L = mezclaDe(pat, st);
    $('tarj-mezcla').hidden = !L;
    if (!L) return;
    // 3.36 · Con una carta elegida, con qué pinturas se hace cada color (las tuyas, si has marcado «Mis pinturas»): una sola con más o menos agua, o dos mezcladas
    const K = CARTAS[EST.carta] ? EST.carta : '', M = new Set((((EST.mias || {})[K]) || []).map(h => String(h).toLowerCase()));
    $('mezcla-como').textContent = K ? `Debajo de cada color, cómo sacarlo con ${M.size >= 2 ? 'tus pinturas de ' : 'las pinturas de '}${CARTAS[K].nombre}: una sola con más o menos agua o, si no llega, dos mezcladas (≈ si se queda algo lejos), mejor con pinturas de un solo pigmento. Debajo, el pigmento de cada pintura. Está calculado con los colores de la carta en pantalla: prueba la mezcla en un papel aparte antes de pintar.` : 'Elige una carta de acuarela (más arriba) y aquí saldrá también con qué pinturas hacer cada color.';
    el.innerHTML = L.map(e => `<li data-h="${e.h}"><i style="background:${e.h}" aria-hidden="true"></i><span><b>${e.n}</b> · ${esc(e.nombre)}: ${Math.round(e.cm2)} cm² · prepara ${ml(e.cm2 * 0.02 * 1.3)}${e.cm2 * 0.02 * 1.3 >= 5 ? ` (unas ${Math.ceil(e.cm2 * 0.02 * 1.3 / 5)} cucharaditas)` : ''}${K ? `<span class="receta">${(r => !r ? '' : r.t === 'papel' ? 'No se pinta: es el blanco del papel' : r.t === 'una' && r.d < 1 ? `Sin mezclar: la pintura sola, ${r.agua}` : `Mezcla: ${esc(ACUARELA.recetaTxt(r))}`)(ACUARELA.receta(K, e.h, M))}${(r => r && r.a ? [r.a, r.b].filter(Boolean).map(c => `<small class="pig">${esc(ACUARELA.nombre(c))}: ${esc(ACUARELA.pigmentoTxt(c, !!INGLES_ON()) || tx('sin datos del pigmento', 'no pigment data'))}</small>`).join('') : '')(ACUARELA.receta(K, e.h, M))}</span>` : ''}</span></li>`).join('');
  }
  function consejosPintar(st, pv, pat) {
    const ap = $('a-papel'); if (ap) ap.hidden = true;
    const panel = $('etapa').querySelector('.panel') || $('etapa');
    panel.insertAdjacentHTML('beforeend', `<section class="tarj" id="tarj-pintar"><h2 style="margin-top:0">Al pintar con acuarela</h2>
            <ul class="consejos-l" style="margin-bottom:0">
              <li>Primero los colores claros y al final los oscuros (las «Tandas de pintura» te dicen cuál va antes).</li>
              <li>No pintes a la vez dos piezas que se tocan: mientras están húmedas, el color pasa de una a otra. Pinta piezas separadas, deja secar y sigue con las de al lado.</li>
              <li>Prepara de una vez la mezcla de cada color para toda su superficie: si se acaba a mitad, cuesta volver a acertar el mismo tono.</li>
              <li>Prueba cada color en un trozo del mismo papel: al secar queda más claro.</li>
              <li>Quita la cinta cuando todo esté seco, despacio y tirando hacia fuera del dibujo.</li>
            </ul>
            <div class="ops mt"><button id="pn-ant">‹ Calcar</button></div>
          </section>
          <section class="tarj" id="tarj-mezcla" hidden><h2 style="margin-top:0">Cuánta mezcla y qué pincel</h2>
            <p class="muted" style="margin-top:0">Para tu papel y el tamaño de pieza que elegiste: la superficie de cada color, cuánta mezcla líquida conviene preparar de una vez (lo que empapa una aguada en papel de 300 g, más un 30 % de reserva) y el pincel redondo según el ancho real de las piezas. Es una orientación: con papel más fino o capas más secas hace falta menos, y los números de pincel cambian algo de una marca a otra.</p>
            <p class="muted" id="mezcla-como" style="margin-top:0"></p>
            <ul class="orden-pintar" id="mezcla"></ul>
          </section>
          <section class="tarj" id="tarj-pincel" hidden><h2 style="margin-top:0">${tx('Pincel para cada color', 'Brush for each colour')}</h2>
            <p class="muted" style="margin-top:0">${tx('Según el ancho real de las piezas en tu papel. Pincel redondo; los números cambian algo de una marca a otra.', 'Based on the real width of the pieces on your paper. Round brush; sizes vary a little between brands.')}</p>
            <ul class="orden-pintar" id="pincel-l"></ul>
            <p id="pincel-grande" hidden><b>${tx('Aguada plana', 'Flat wash')}</b> · ${tx('En las piezas grandes, humedece primero la pieza con agua limpia, inclina el tablero 10 o 15°, carga bien el pincel y avanza de arriba abajo arrastrando la gota que se forma en el borde. No vuelvas a pasar por donde ya empieza a secar: deja marcas.', 'On large pieces, first dampen the piece with clean water, tilt the board 10 or 15°, load the brush well and work from top to bottom pulling along the bead that forms at the edge. Do not go back over areas that are starting to dry: they leave marks.')}</p>
            <p id="pincel-fina" hidden style="margin-bottom:0"><b>${tx('Con la punta', 'With the tip')}</b> · ${tx('En las piezas muy finas, el pincel casi seco y con buena punta: empieza en el centro de la pieza y lleva el color hacia las puntas, sin tocar los bordes al principio.', 'On very thin pieces, an almost dry brush with a good tip: start in the middle of the piece and take the colour out to the points, without touching the edges at first.')}</p>
          </section>
          <section class="tarj" id="tarj-zellige"><h2 style="margin-top:0">${tx('Aspecto de zellige', 'Zellige look')}</h2>
            <p style="margin-top:0">${tx('Un azulejo vidriado nunca es liso: cada pieza tiene su tono y un brillo. Para que tu acuarela se parezca, en lugar de aguadas planas e iguales:', 'A glazed tile is never flat: each piece has its own tone and a sheen. For your watercolour to look like it, instead of flat, identical washes:')}</p>
            <ul class="consejos-l">
              <li>${tx('Varía un poco el agua de pieza a pieza: unas algo más claras y otras algo más oscuras.', 'Vary the water a little from piece to piece: some a bit lighter and some a bit darker.')}</li>
              <li>${tx('Usa a propósito pigmentos que granulan (el ultramar imita muy bien el esmalte) y deja que se asienten sin tocarlos.', 'Use granulating pigments on purpose (ultramarine imitates glaze very well) and let them settle without touching them.')}</li>
              <li>${tx('Deja sin pintar un pequeño brillo en un borde de las piezas grandes, siempre en el mismo lado, como si la luz viniera de allí.', 'Leave a small unpainted highlight on one edge of the large pieces, always on the same side, as if the light came from there.')}</li>
            </ul>
            <label class="fila"><input type="checkbox" id="zl-ver"> ${tx('Ver el dibujo con el tono variado pieza a pieza', 'See the drawing with the tone varied piece by piece')}</label>
            <p class="muted" id="zl-gran" style="margin:6px 0 0"></p>
          </section>
          <section class="tarj" id="tarj-oro"><h2 style="margin-top:0">${tx('El oro', 'Gold')}</h2>
            <p style="margin-top:0">${tx('Siempre al final, con todo lo demás bien seco y un papel bajo la mano para no rozar lo pintado. Tres maneras, de menos a más brillo:', 'Always last, with everything else completely dry and a sheet of paper under your hand so you do not smudge the paint. Three ways, from least to most shine:')}</p>
            <ul class="consejos-l" style="margin-bottom:0">
              <li><b>${tx('Acuarela metálica', 'Metallic watercolour')}</b> · ${tx('se usa como la acuarela, con poca agua. Brilla poco y solo con la luz de lado: pruébala en la hoja de muestras.', 'used like watercolour, with little water. It shines only a little and only in raking light: try it on the swatch sheet.')}</li>
              <li><b>${tx('Gouache o tinta dorada', 'Gold gouache or ink')}</b> · ${tx('cubre más y se ve mejor sobre colores oscuros. Con pincel fino, en una o dos capas, dejando secar entre ellas.', 'covers better and shows up better on dark colours. With a fine brush, in one or two coats, letting it dry in between.')}</li>
              <li><b>${tx('Pan de oro con mixtión', 'Gold leaf with size')}</b> · ${tx('el brillo de verdad. Pinta la cinta con mixtión al agua, espera a que quede transparente y pegajosa (unos 15 o 20 minutos), apoya la hoja de oro, presiona con una brocha suave y quita lo que sobra cuando esté seco del todo. Mejor en cintas de 3 mm o más.', 'the real shine. Paint the strap with water-based size, wait until it turns clear and tacky (about 15 or 20 minutes), lay the gold leaf on it, press with a soft brush and brush away the excess once it is completely dry. Best on straps 3 mm wide or more.')}</li>
            </ul>
          </section>`);
    if (pat) { pintarMezcla(pat, st); pintarPincel(pat, st); $('etapa').addEventListener('click', () => setTimeout(() => { pintarMezcla(pat, st); pintarPincel(pat, st); pintarGran(); }, 0)); }
    // 6.1 · Zellige: la vista con el tono variado y las pinturas de tu marca que granulan
    { const zl = $('zl-ver'); zl.checked = !!EST.zellige; zl.onchange = () => { EST.zellige = zl.checked; guardar(); zelligeVista(); anunciar(zl.checked ? tx('Dibujo con el tono variado pieza a pieza.', 'Drawing with the tone varied piece by piece.') : tx('Dibujo con el tono liso.', 'Drawing with flat tone.')); };
      pintarGran(); }
    lineasEnPintar();
    $('pn-ant').onclick = () => { location.replace(location.hash.replace(/\/colorear$/, '/papel')); };
    $('tarj-pintar').insertAdjacentHTML('beforebegin', TXT_TANDAS);
    tandaVer = -1; pintarTandas(st, pv);
  }
  // 6.1 · Las pinturas de la marca elegida que granulan (se vuelve a mirar al cambiar de marca)
  function pintarGran() {
    const G = ACUARELA.granulan(EST.carta), gr = $('zl-gran'); if (!gr) return;
      gr.textContent = !CARTAS[EST.carta] ? tx('Elige una marca de acuarela y aquí saldrán sus pinturas que granulan.', 'Choose a watercolour brand and its granulating paints will be listed here.') : G.length ? tx(`Granulan en ${CARTAS[EST.carta].nombre}: `, `Granulating in ${CARTAS[EST.carta].nombre}: `) + G.slice(0, 12).map(c => ACUARELA.nombre(c)).join(', ') + (G.length > 12 ? tx(` y ${G.length - 12} más`, ` and ${G.length - 12} more`) : '') + '.' : tx('Ninguna pintura de esta marca granula, según su nombre.', 'No paint of this brand granulates, according to its name.');
  }
  // 6.1 · Las líneas elegidas en Calcar, recordadas al pintar
  function lineasEnPintar() {
    { const li = LINEAS_ACU.find(x => x[0] === EST.lineasAcu); if (li) $('tarj-pintar').querySelector('ul').insertAdjacentHTML('afterbegin', `<li>${tx('Tus líneas', 'Your lines')}: <b>${esc(tx(li[1], li[2]))}</b> · ${esc(tx(li[5], li[6]))}</li>`); }
  }
  // ---------- 5 · Pintar (antes Colorear; la etapa entera es del kit de dibujo; «Otro color» activado) ----------
  // Colorear un rosetón suelto: sus piezas dentro de la circunferencia (como en Estrellas)
  function colorearSuelto(pat) {
    const st = PP(pat.id), { caras, ngrupos } = CARAS.calcular(pat), PVs = VECINAS.deLados(caras);
    cintaSet = new Set();
    const svg = (cols, lin, sel) => svgSuelto(pat, cols, lin, sel);
    const api = DIBUJO.colorear({
      masOpciones: cintaUI(pat),
      cont: $('etapa'), st, prefs: EST, guardar, caras, ngrupos, nombre: pat.nombre,
      app: { nombre: COL.nombre, web: COL.web },
      textos: { todo: 'toda la estrella', pinta: 'Pinta la estrella', pintada: 'Estrella pintada' },
      aria: `Dibujo para colorear: ${caras.length} piezas. Toca una pieza para pintarla con el color elegido. Con el teclado, flechas para elegir pieza e Intro para pintarla.`,
      svg, vb: () => VB,
      imagen: () => ({ cuerpo: svg(st.colores, st.lineas, -1), vb: VB, trazo: 0.012, nombre: `estrella-${pat.id}.png` }),
      otroColor: !!COL.otroColor, alPintar: () => pintarTandas(st, PVs)
    });
    materia(pat, () => ({ cuerpo: svg(st.colores, st.lineas, -1), vb: VB, trazo: 0.012 }));
    cintaEnlazar(pat, st, () => api.pintar());
    consejosPintar(st, PVs, pat); empezarConColor(st); botonGrises(); botonNumeros();
  }
  // El rosetón suelto coloreado (también para «6 · Obra», 3.21)
  function svgSuelto(pat, cols, lin, sel) {
    const L = lineaPintar(pat, lin), hj = hojaCol(pat), { caras } = CARAS.calcular(pat);
    const pieza = (i, c) => `<path class="cara${i === sel ? ' sel aqui' : ''}" data-i="${i}" d="M${c.v.map(p => f(p.x) + ' ' + f(-p.y)).join('L')}Z" fill="${cols[i] || hj || '#fffdf8'}"/>`;
    // 3.71 · Con «Lazo» elegido: las piezas de colores y, encima, la cinta entrelazada (color de la cinta y de su contorno)
    const lazo = lazoSuelto(pat) ? (() => { const { rib, out } = cintaColores(pat, cols, L), ancho = Math.max(.045, (PP(pat.id).anchoCinta ?? ANCHO_CINTA.inicial) / 100); return `<g class="lazo-pintado" pointer-events="none" style="--d-tinta:${out};--d-fondo:${rib}">${dibujarCinta(geoCinta(pat), ancho, true, true)}</g>`; })() : '';
    return `<rect x="-1.17" y="-1.17" width="2.34" height="2.34" fill="${hj || 'none'}"/>` + caras.map((c, i) => pieza(i, c)).join('') + (lazo || `<g style="--d-tinta:${L[1]}">${tintaFinal(pat)}</g>`) + (pat.marco === 'hexagono' ? '' : bordeSVG(pat, `fill="none" stroke="${L[1]}" stroke-width="1.5" vector-effect="non-scaling-stroke"`));
  }
  const pintarEntero = new Set();   // 6.7: dibujos en los que se ha pedido «Ver el papel entero» en Pintar
  function colorear(pat) {
    if (suelto(pat)) return colorearSuelto(pat);
    const st = PP(pat.id), { caras, ngrupos } = CARAS.calcular(pat), H = pat.vistaRep;
    cintaSet = new Set(caras.map((c, i) => /^(cinta|juntas?)\b/i.test(pat.nombres && pat.nombres[c.g] || '') ? i : -1).filter(i => i >= 0));
    // Si todas las piezas son iguales, al principio manda «que no se toquen dos del mismo color» (si no, saldría de un solo color)
    if (ngrupos === 1 && !st.regla) st.regla = 'vecinas';
    // Teclado: las flechas llevan a la pieza de al lado en esa dirección (una copia concreta, la «aquí»)
    const centro = c => GEO.P(c.v.reduce((s, p) => s + p.x, 0) / c.v.length, c.v.reduce((s, p) => s + p.y, 0) / c.v.length);
    let CO = corteObra(pat); const CEN = caras.map(centro), Rc = !CO && recorte(pat);
    // 6.7 · Con un papel grande y piezas pequeñas (A3 con piezas de 1 cm: unas 60.000 formas), Pintar iba muy lento. Si pasan de
    // unas 6.000 formas, se pinta el centro de tu papel (las piezas son todas iguales: el color vale para todas) y se avisa,
    // con «Ver el papel entero» para quien lo quiera igualmente.
    let parte = null; coPintar = null;
    if (CO && CO.tipo === 'papel' && CO.M && CO.M.t && CO.M.t.modo !== 'mos' && !pintarEntero.has(pat.id)) {
      const D0 = CARAS.desplazamientos(pat, CO.h * 1.5 + 1.5 + alcRep(pat)), nCop = D0.filter(d => CO.dentro(d)).length, formas = nCop * caras.length, LIM = 6000;
      if (formas > LIM) {
        const k = Math.sqrt(LIM / formas), cx = (CO.caja[0] + CO.caja[1]) / 2, cy = (CO.caja[2] + CO.caja[3]) / 2;
        const pol = CO.polys.map(P => P.map(q => GEO.P(cx + (q.x - cx) * k, cy + (q.y - cy) * k))), pts = pol.flat(), g = CO.g;
        parte = { total: nCop, aqui: Math.round(nCop * k * k) };
        CO = Object.assign({}, CO, { polys: pol, v: pol[0], caja: cajaPts(pts), h: Math.max(...pts.map(p => Math.hypot(p.x, p.y))) + 1, dentro: p => { const q = girar(p, g); return pol.some(P => dentroPoli(q, P)); } });
        coPintar = { id: pat.id, CO };
      }
    }
    const DV = CARAS.desplazamientos(pat, (CO ? CO.h : H) * 1.5 + 1.5 + alcRep(pat));
    // Con el recorte en rombo, solo se va a las figuras de dentro
    const gC = CO ? CO.g : giroDe(pat), cajaR = Rc && (gC ? cajaPts(Rc.lista.flatMap(t => t.v.map(q => girar(q, gC)))) : Rc.caja);
    const kR = (i, d) => i + '|' + f(d.x) + ',' + f(d.y), SR = Rc && new Set(Rc.lista.map(t => kR(t.i, t.d))), dentroR = (i, d) => CO ? CO.dentro(GEO.add(CEN[i], d)) : !Rc || SR.has(kR(i, d));
    const DVR = Rc ? [...new Map(Rc.lista.map(t => [f(t.d.x) + ',' + f(t.d.y), t.d])).values()] : DV;
    const kH = !parte && CO && hojaDe(pat, CO), kO = CO && (kH || [CO.caja[0] - 0.05, CO.caja[1] + 0.05, CO.caja[2] - 0.05, CO.caja[3] + 0.05]), vbP = h => CO ? vbCaja(kO) : Rc ? vbCaja(cajaR) : vb(h);
    const medio = CO ? GEO.P((CO.caja[0] + CO.caja[1]) / 2, (CO.caja[2] + CO.caja[3]) / 2) : Rc ? GEO.P((cajaR[0] + cajaR[1]) / 2, (cajaR[2] + cajaR[3]) / 2) : GEO.P(0, 0), HR = Rc || CO ? 1e9 : H;
    const nav = {
      inicio() { let m = 1e9, s = -1, a = null; for (const d of DVR) CEN.forEach((c, i) => { if (!dentroR(i, d)) return; const q = girar(GEO.add(c, d), gC), r = Math.hypot(q.x - medio.x, q.y - medio.y); if (r < m) { m = r; s = i; a = d; } }); return [s, a]; },
      vecina(sel, aqui, [dx, dy]) {
        // en pantalla la y va hacia abajo: con «abajo» se busca una y menor
        // con el mosaico girado, las direcciones son las de la pantalla: se comparan los centros ya girados
        const yo = girar(GEO.add(CEN[sel], aqui), gC); let mejor = null, d0 = 1e9;
        for (const d of DVR) CEN.forEach((c, i) => {
          const q = girar(GEO.add(c, d), gC), x = q.x, y = q.y; if (Math.abs(x) > HR || Math.abs(y) > HR || !dentroR(i, d) || (i === sel && Math.abs(d.x - aqui.x) < 1e-6 && Math.abs(d.y - aqui.y) < 1e-6)) return;
          const ex = x - yo.x, ey = -(y - yo.y), a = ex * dx + ey * dy; if (a <= 1e-6) return;
          const lat = Math.abs(ex * dy - ey * dx); if (lat > a * 1.2) return;
          const s = a + 2 * lat; if (s < d0) { d0 = s; mejor = [i, d]; }
        });
        return mejor;
      }
    };
    const nRefl = MODULOS.reflejadas(pat).filter(Boolean).length, PVm = caras.every(c => c.vec) ? caras.map(c => c.vec) : undefined;
    const api = DIBUJO.colorear({
      masOpciones: cintaUI(pat) + (nRefl ? `<label class="fila" style="margin-bottom:8px"><input type="checkbox" id="refl-osc"> Reflejos un poco más oscuros: las ${nRefl} piezas que son la imagen en un espejo de otra (como en algunos alicatados)</label>` : ''),
      cont: $('etapa'), st, prefs: EST, guardar, caras, ngrupos, nombre: pat.nombre,
      app: { nombre: COL.nombre, web: COL.web },
      textos: { todo: 'el mosaico entero', pinta: 'Pinta el mosaico', pintada: 'Mosaico pintado' },
      aria: `${CO ? (CO.pieza ? tx(`Tu papel de «Empezar» (${CO.nombre}). `, `Your paper from «Start». `) : `Mosaico para colorear con la forma de tu obra (${CO.nombre}). `) : ''}Mosaico para colorear${Rc ? `, recortado (${FORMAS_R[corte(pat).forma].split(':')[0].toLowerCase()}) con ${Rc.centros.length === 1 ? 'una roseta' : Rc.centros.length + ' rosetas'}` : ''}: ${caras.length} piezas distintas, que se repiten. Toca una pieza para pintarla con el color elegido; se pinta en todas sus copias. Con el teclado, flechas para ir a la pieza de al lado e Intro para pintarla.`,
      svg: (cols, lin, sel, aqui) => svgColor(pat, cols, lin, sel, 0, aqui),
      vb: () => vbP(H),
      imagen: () => ({ cuerpo: svgColor(pat, st.colores, st.lineas, -1, H), vb: vbP(H), nombre: `mosaico-${pat.id}.png` }),
      nav, otroColor: !!COL.otroColor, vecinas: PVm, alPintar: () => { pintarTandas(st, PVm || VECINAS.deLados(caras)); sencPintado(st); }, propias: pat.propias, tituloPropias: 'Colores del alicatado', tituloOriginal: 'Como el original', tituloVariantes: 'Variantes de este alicatado', reserva: cintaDoble(pat),
      mini: cols => `<svg viewBox="${vbP(H * 0.7)}" aria-hidden="true" focusable="false">${svgColor(pat, cols, st.lineas, -1, H * 0.7)}</svg>`
    });
    if (parte) { const pn = $('etapa').querySelector('.panel'); if (pn) { pn.insertAdjacentHTML('afterbegin', `<p class="aviso pt-parte" id="pt-parte">${tx(`Tu papel tiene unas ${parte.total} piezas: aquí se ve el centro (unas ${parte.aqui}), para que vaya rápido. Los colores valen para todas.`, `Your paper has about ${parte.total} tiles: the centre is shown here (about ${parte.aqui}) so it stays fast. The colours apply to all.`)} <button type="button" class="linkbtn" id="pt-entero">${tx('Ver el papel entero', 'Show the whole sheet')}</button></p>`); $('pt-entero').onclick = () => { pintarEntero.add(pat.id); verEstrella(pat, 'colorear'); }; } }
    materia(pat, () => { const g0 = coPintar; coPintar = null; try { return { cuerpo: svgColor(pat, st.colores, st.lineas, -1, H), vb: g0 ? vbCaja([corteObra(pat).caja[0] - 0.05, corteObra(pat).caja[1] + 0.05, corteObra(pat).caja[2] - 0.05, corteObra(pat).caja[3] + 0.05]) : vbP(H) }; } finally { coPintar = g0; } });   // 6.7: la imagen, del papel entero
    cintaEnlazar(pat, st, () => api.pintar());
    if (nRefl) { $('refl-osc').checked = !!st.reflOscuro; $('refl-osc').onchange = e => { st.reflOscuro = e.target.checked; guardar(); api.pintar(); }; }
    consejosPintar(st, PVm || VECINAS.deLados(caras), pat); empezarConColor(st); botonGrises(); botonNumeros(); ayudaRedondos(); if (SENC) sencPintar(st);
  }
  // 3.17 · «En grises» como botón junto al dibujo (además de la casilla), y se recuerda: el claro y el oscuro mandan al pintar
  function botonGrises() {
    const c = $('grises'), d = $('desh'); if (!c || !d || $('ver-gris')) return;
    d.insertAdjacentHTML('afterend', '<button class="redondo" id="ver-gris" aria-pressed="false" aria-label="En grises: ver el claro y el oscuro"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/></svg></button>');
    const b = $('ver-gris'), poner = v => { c.checked = v; c.dispatchEvent(new Event('change')); b.setAttribute('aria-pressed', v); EST.verGris = v; guardar(); };
    b.onclick = () => poner(!c.checked);
    c.addEventListener('change', () => { b.setAttribute('aria-pressed', c.checked); if (EST.verGris !== c.checked) { EST.verGris = c.checked; guardar(); } });
    if (EST.verGris) poner(true);
  }
  // 5.2 · «Números»: encima de cada pieza pintada, la claridad de su color (1, muy clara; 9, muy oscura), la misma cifra que
  // llevan los colores de Retocar. Así se ve qué pieza lleva qué color sin tener que distinguirlos. Se recuerda (EST.verNum).
  function botonNumeros() {
    const g0 = $('ver-gris'), lz = $('lz'); if (!g0 || !lz || $('ver-num')) return;
    g0.insertAdjacentHTML('afterend', '<button class="redondo" id="ver-num" aria-pressed="false" aria-label="Números: la claridad de cada pieza, del 1 (muy clara) al 9 (muy oscura)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8.5 8 7v10M13 9.2c.4-1.3 1.5-2.2 2.9-2.2 1.6 0 2.8 1.1 2.8 2.6 0 2.4-3.9 4-5.7 7.4h5.9"/></svg></button>');
    const b = $('ver-num'); let pend = 0;
    const NS = 'http://www.w3.org/2000/svg';
    const poner = () => {
      pend = 0; const s = lz.querySelector('svg.dib') || lz.querySelector('svg'); if (!s) return;
      const viejo = s.querySelector('#num-cl'); if (viejo) viejo.remove();
      if (!EST.verNum) return;
      const vb = (s.viewBox && s.viewBox.baseVal) || { width: 1, height: 1 }, g = document.createElementNS(NS, 'g');
      g.id = 'num-cl'; g.setAttribute('class', 'num-cl'); g.setAttribute('aria-hidden', 'true');
      let o = '';
      s.querySelectorAll('path.cara').forEach(p => {
        const f = p.getAttribute('fill'); if (!f || !/^#[0-9a-f]{6}$/i.test(f)) return;
        let r; try { r = p.getBBox(); } catch (e) { return; }
        if (!r.width || r.width > vb.width / 3 || r.height > vb.height / 3) return; // las cintas largas, no
        const m = p.getScreenCTM && p.getScreenCTM(), esc = m ? Math.hypot(m.a, m.b) : 1, lado = Math.min(r.width, r.height);
        if (lado * esc < 11 || Math.max(r.width, r.height) > lado * 2.6) return; // ni piezas diminutas en pantalla ni tramos de cinta (largos y estrechos) // piezas tan pequeñas en pantalla que la cifra no cabe: se amplía con +
        const n = ACUARELA.n9(f), fs = Math.min(lado * .62, 26 / esc), osc = n >= 5;
        o += `<text x="${(r.x + r.width / 2).toFixed(3)}" y="${(r.y + r.height / 2).toFixed(3)}" font-size="${fs.toFixed(3)}" stroke-width="${(fs * .22).toFixed(3)}" class="${osc ? 'n-osc' : 'n-cla'}">${n}</text>`;
      });
      g.innerHTML = o; s.appendChild(g);
    };
    const luego = () => { if (!pend) pend = requestAnimationFrame(poner); };
    new MutationObserver(L => { if (L.some(m => !(m.target.closest && m.target.closest('#num-cl')) && !(m.type === 'childList' && [...m.addedNodes, ...m.removedNodes].every(x => x.id === 'num-cl')))) luego(); })
      .observe(lz, { subtree: true, childList: true, attributes: true, attributeFilter: ['fill', 'viewBox', 'transform', 'style'] });
    const fijar = v => { EST.verNum = v; b.setAttribute('aria-pressed', v); guardar(); poner(); };
    b.onclick = () => fijar(!EST.verNum);
    if (EST.verNum) { b.setAttribute('aria-pressed', 'true'); luego(); }
  }
  // 5.3 · Qué hacen «En grises» y «Números»: en el iPhone no se ve el nombre de un botón redondo (solo lo lee VoiceOver).
  // Debajo del dibujo, una línea lo dice: mientras no se han usado nunca, los dos; luego, solo el que esté encendido.
  function ayudaRedondos() {
    // Va arriba del panel, no dentro del dibujo fijo: así el dibujo no crece y no tapa lo de debajo en el móvil
    const lz = $('lz'), bg = $('ver-gris'), bn = $('ver-num'), panel = lz && lz.parentElement && lz.parentElement.querySelector(':scope > .panel');
    if (!panel || !bg || !bn || $('ayuda-rd')) return;
    panel.insertAdjacentHTML('afterbegin', '<p class="ayuda-rd" id="ayuda-rd" aria-live="polite"></p>');
    const p = $('ayuda-rd');
    // El icono, aparte (aria-hidden), para que el texto se traduzca solo al cambiar de idioma (ingles.js)
    const G = i => `<span>${i ? '<svg class="rd-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/></svg> ' : ''}${tx('En grises: el claro y el oscuro de cada pieza, sin fiarte del color.', 'Greyscale: how light or dark each piece is, without relying on colour.')}</span>`,
      N = i => `<span>${i ? '<b aria-hidden="true">12 · </b>' : ''}${tx('Números: la claridad de cada pieza, del 1 (muy clara) al 9 (muy oscura).', 'Numbers: how light each piece is, from 1 (very light) to 9 (very dark).')}</span>`;
    // 6.3 · Ya no está siempre a la vista: la explicación sale al encender cada botón las dos primeras veces y se va sola a los 8 s
    const V = EST.rdVeces = EST.rdVeces || {}; let ult = { g: bg.getAttribute('aria-pressed') === 'true', n: !!EST.verNum }, quita = 0;
    const poner = () => {
      const g = bg.getAttribute('aria-pressed') === 'true', n = !!EST.verNum, L = [];
      if (g && !ult.g && (V.g || 0) < 2) { V.g = (V.g || 0) + 1; L.push(G(true)); }
      if (n && !ult.n && (V.n || 0) < 2) { V.n = (V.n || 0) + 1; L.push(N(true)); }
      ult = { g, n }; if (!L.length) return;
      guardar(); p.innerHTML = L.join(''); p.hidden = false;
      if (panel.firstElementChild !== p) panel.prepend(p);   // las pestañas de Pintar se ponen después: arriba de ellas
      clearTimeout(quita); quita = setTimeout(() => { p.hidden = true; }, 8000);
    };
    p.hidden = true;
    new MutationObserver(poner).observe(bg, { attributes: true, attributeFilter: ['aria-pressed'] });
    new MutationObserver(poner).observe(bn, { attributes: true, attributeFilter: ['aria-pressed'] });
  }
  // 3.17 · La primera vez, Pintar no empieza en blanco: con la primera paleta (la del original o la histórica), como consejo de partida
  function empezarConColor(st) {
    if (st.colorInicial || Object.keys(st.colores || {}).length) return;
    const b = document.querySelector('#paletas button[data-p]'); if (!b) return;
    st.colorInicial = true; b.click(); st.colorAuto = JSON.stringify(st.colores); guardar();
    const n = (b.querySelector('.pal-n, b, strong') || b).textContent.trim().split('\n')[0], m = $('col-msg');
    const chicas = document.querySelectorAll('#dib .cara').length > 150;   // 7.3: con muchas piezas son pequeñas para el dedo
    if (m) { m.textContent = `Empieza con los colores de «${n}». Toca una pieza para cambiar su color.` + (chicas ? ' Si son pequeñas, amplía antes el dibujo con «+».' : ''); m.dataset.inicial = '1'; }
  }
  // 4.3 · Visor de acabados: el dibujo de Pintar visto en cerámica, acuarela, papel, madera o color plano, con zoom,
  // pantalla completa y PNG. Usa el SVG limpio de exportación, sin selección ni guías.
  // 4.3.1 · El botón va en la pestaña Exportar (tarjeta «Guardar imagen»), no en medio de las paletas. Un solo nombre («Acabados»).
  // El nombre del dibujo va en el panel, no encima de la imagen. Lo que no depende de Brillo ni Relieve se calcula una vez por
  // acabado (campoV y campoB), así que mover los deslizadores es una pasada sencilla por la imagen. Recuerda el acabado y los mandos.
  const MAT = ['ceramica', 'acuarela', 'papel', 'madera', 'plano'];
  function materia(pat, imagen) {
    const bajar = $('bajar'); if (!bajar || !bajar.closest('#tarj-img') || $('ver-materia')) return; // junto a «Guardar imagen», en la pestaña Exportar
    const abrir = document.createElement('button');
    abrir.type = 'button';
    abrir.id = 'ver-materia';
    abrir.textContent = tx('Ver acabados', 'See finishes');
    bajar.after(abrir);
    abrir.onclick = async () => {
      if ($('materia')) return;
      const d = document.createElement('dialog');
      d.id = 'materia';
      d.setAttribute('aria-labelledby', 'mt-titulo');
      const nombres = [tx('Cerámica','Ceramic'), tx('Acuarela','Watercolour'), tx('Papel','Paper'), tx('Madera','Wood'), tx('Color plano','Flat colour')];
      const cerrar = tx('Cerrar','Close'), ampliar = tx('Pantalla completa','Full screen');
      const mem = EST.acabados || {}, clamp = (v, def) => Number.isFinite(+v) ? Math.max(0, Math.min(100, Math.round(+v))) : def;
      let tipo = MAT[mem.t] ? mem.t : 0;
      d.innerHTML = `<div class="mt-vista">
        <canvas role="img"></canvas>
        <button class="mt-ampliar" aria-label="${ampliar}" title="${ampliar}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg></button>
        <div class="mt-zoom"><button aria-label="${tx('Alejar','Zoom out')}">−</button><button>100%</button><button aria-label="${tx('Acercar','Zoom in')}">+</button></div>
      </div>
      <section><button class="mt-cerrar" aria-label="${cerrar}">×</button>
        <h2 id="mt-titulo">${tx('Acabados','Finishes')}</h2>
        <p class="mt-nombre muted"></p>
        <div class="mt-lista" role="group" aria-labelledby="mt-titulo">${nombres.map((n,i)=>'<button data-mat="'+i+'" aria-pressed="'+(i===tipo)+'"><span>'+n+'</span></button>').join('')}</div>
        <label><span>${tx('Brillo','Gloss')}</span><input type="range" min="0" max="100" value="${clamp(mem.b, 54)}"><output aria-hidden="true"></output></label>
        <label><span>${tx('Relieve','Relief')}</span><input type="range" min="0" max="100" value="${clamp(mem.r, 62)}"><output aria-hidden="true"></output></label>
        <button class="prim mt-png" disabled>${tx('Guardar imagen','Save image')}</button>
        <div role="status"></div>
      </section>`;
      document.body.append(d);
      const q = s => d.querySelector(s), vista = q('.mt-vista'), canvas = q('canvas'), ctx = canvas.getContext('2d');
      const [brillo, relieve] = d.querySelectorAll('input'), [oBrillo, oRelieve] = d.querySelectorAll('output'), msg = q('[role=status]'), png = q('.mt-png'), full = q('.mt-ampliar');
      q('.mt-nombre').textContent = pat.nombre;
      canvas.setAttribute('aria-label',pat.nombre);
      let fuente, zoom = 1, x = 0, y = 0, drag, timer, frame, previa, base, salida, campoV, campoB, tipoCalc = -1, region;
      const mandos = () => { brillo.disabled = relieve.disabled = tipo === 4; oBrillo.textContent = brillo.value; oRelieve.textContent = relieve.value; };
      mandos();
      const mover = () => {
        const topeX = Math.max(0,(canvas.clientWidth*zoom-vista.clientWidth)/2);
        const topeY = Math.max(0,(canvas.clientHeight*zoom-vista.clientHeight)/2);
        x = Math.max(-topeX,Math.min(x,topeX)); y = Math.max(-topeY,Math.min(y,topeY));
        canvas.style.transform = 'translate('+x+'px,'+y+'px) scale('+zoom+')';
        q('.mt-zoom button:nth-child(2)').textContent = Math.round(100*zoom)+'%';
      };
      const ajustar = () => {
        const k = Math.min(vista.clientWidth/canvas.width,vista.clientHeight/canvas.height);
        canvas.style.width = canvas.width*k+'px'; canvas.style.height = canvas.height*k+'px'; mover();
      };
      const ro = new ResizeObserver(ajustar);
      const despertar = () => {
        clearTimeout(timer); d.classList.remove('mt-quieto');
        if(d.classList.contains('mt-total')) timer = setTimeout(()=>d.classList.add('mt-quieto'),2600);
      };
      const modo = v => {
        d.classList.toggle('mt-total',v);
        full.title = v ? tx('Volver al editor','Back to editor') : ampliar;
        full.setAttribute('aria-label', full.title);
        full.querySelector('path').setAttribute('d', v?'M3 9H9V3M15 3V9H21M21 15H15V21M9 21V15H3':'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15');
        despertar(); ajustar();
      };
      // Un diálogo modal no puede solicitar Fullscreen. Se amplía la raíz y el diálogo sigue en primer plano.
      let propio = false;
      const salir = () => {
        modo(false);
        if (propio && document.fullscreenElement) document.exitFullscreen().catch(()=>{});
        propio = false;
      };
      full.onclick = async () => {
        if(d.classList.contains('mt-total')) return salir();
        modo(true);
        if(!document.fullscreenElement && document.documentElement.requestFullscreen) {
          try { await document.documentElement.requestFullscreen(); propio = true;
            if(!d.open || !d.classList.contains('mt-total')) salir();
          } catch(e) { /* Safari y vistas incrustadas conservan el modo inmersivo CSS. */ }
        }
      };
      const cambio = () => { if(propio && !document.fullscreenElement){propio=false;modo(false);} };
      const fin = () => { if (d.open) d.close(); };
      // «Atrás» cierra el visor y se queda en Pintar: al abrir se apunta una entrada en el historial (misma dirección) y, al cerrar de otro modo, se retira.
      let entrada = false;
      try { history.pushState({ acabados: 1 }, ''); entrada = true; } catch (e) { }
      const atras = () => { entrada = false; fin(); };
      d.oncancel = e => { if(d.classList.contains('mt-total')){e.preventDefault();salir();} };
      d.onclose = () => {
        salir(); ro.disconnect(); clearTimeout(timer); cancelAnimationFrame(frame);
        document.removeEventListener('fullscreenchange',cambio);
        window.removeEventListener('hashchange',fin);
        window.removeEventListener('popstate',atras);
        if(fuente) fuente.close(); d.remove();
        if (entrada && history.state && history.state.acabados) { entrada = false; history.back(); }
        if (abrir.isConnected) abrir.focus();
      };
      document.addEventListener('fullscreenchange',cambio);
      window.addEventListener('hashchange',fin);
      window.addEventListener('popstate',atras);
      q('.mt-cerrar').onclick = fin;
      d.onpointermove = d.onpointerdown = despertar;
      d.onkeydown = e => { despertar();e.stopPropagation(); };
      d.querySelectorAll('.mt-zoom button').forEach((b,i)=>b.onclick=()=>{
        zoom = i===1 ? 1 : Math.max(1,Math.min(5,zoom*(i===0 ? .8 : 1.25)));mover();
      });
      canvas.onpointerdown = e => {drag=[e.clientX-x,e.clientY-y];canvas.setPointerCapture(e.pointerId);};
      canvas.onpointermove = e => { if(drag){x=e.clientX-drag[0];y=e.clientY-drag[1];mover();} };
      canvas.onlostpointercapture = () => {drag=null;};
      d.showModal(); ro.observe(vista);
      // Craquelado irregular de esmalte sobre un campo periódico de celdas de Voronoi.
      let grietas;
      function craquelado(){
        const mapa=new Int8Array(512*512);
        let s=19;
        const rnd=()=> (s=Math.imul(s,16807)>>>0)/4294967296;
        const puntos=Array.from({length:256},()=>[rnd()*32,rnd()*32]);
        for(let y=0;y<512;y++) for(let x=0;x<512;x++){
          const u=x+2*Math.sin(y*.09)+.6*Math.cos(y*.25),v=y+2*Math.cos(x*.1)+.4*Math.sin(x*.31);
          const a=Math.floor(u/32),b=Math.floor(v/32);
          let d1=Infinity,d2=Infinity;
          for(let j=b-1;j<=b+1;j++) for(let i=a-1;i<=a+1;i++){
            const p=puntos[(j&15)*16+(i&15)],r=(u-i*32-p[0])**2+(v-j*32-p[1])**2;
            if(r<d1){d2=d1;d1=r;}else if(r<d2)d2=r;
          }
          const t=Math.sqrt(d2)-Math.sqrt(d1);
          mapa[y*512+x]=t<1.1 ? -42 : t<2.1 ? 18 : 0;
        }
        return mapa;
      }
      // 4.6 · Cada pieza, su propio craquelado: se buscan las piezas (zonas del mismo color, unidas) y cada una toma el dibujo
      // de grietas desde otro sitio. Así las grietas no cruzan las juntas ni se ve que se repiten cada 512 px. El fondo
      // (una zona grande que toca el borde de la imagen) y las zonas muy pequeñas (líneas y bordes suavizados) van sin grietas.
      function regiones(){
        const w=canvas.width,h=canvas.height,n=w*h,a=base.data,lab=new Int32Array(n).fill(-1),pila=new Int32Array(n);
        const ox=[],oy=[],sin=[];let k=0,s=7;const rnd=()=>((s=Math.imul(s,48271)>>>0)%512);
        for(let p0=0;p0<n;p0++){ if(lab[p0]>=0) continue;
          const c=p0*4,r=a[c],g=a[c+1],b=a[c+2];let top=0,cuenta=0,toca=false;pila[top++]=p0;lab[p0]=k;
          while(top){const p=pila[--top];cuenta++;const x=p%w,y=(p-x)/w;if(x===0||y===0||x===w-1||y===h-1)toca=true;
            const v=[x>0?p-1:-1,x<w-1?p+1:-1,y>0?p-w:-1,y<h-1?p+w:-1];
            for(const q2 of v){ if(q2<0||lab[q2]>=0) continue; const d=q2*4; if(a[d]===r&&a[d+1]===g&&a[d+2]===b){lab[q2]=k;pila[top++]=q2;} } }
          ox.push(rnd());oy.push(rnd());sin.push(cuenta<64||(toca&&cuenta>n*.15)||a[c+3]===0);k++; }
        return {lab,ox,oy,sin};
      }
      // Ruido suave (sin dibujo que se repita) para las aguadas de la acuarela
      const azar2=(a,b)=>{let n=(Math.imul(a,374761393)+Math.imul(b,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
      const liso=(u,v)=>{const a=Math.floor(u),b=Math.floor(v),fu=u-a,fv=v-b,su=fu*fu*(3-2*fu),sv=fv*fv*(3-2*fv),p=azar2(a,b),q2=azar2(a+1,b),r=azar2(a,b+1),s=azar2(a+1,b+1);return p+(q2-p)*su+(r-p)*sv+(p-q2-r+s)*su*sv;};
      // Lo que no depende de los mandos, una vez por acabado. campoV: relieve por píxel (×16); campoB: blanco por píxel (×1000).
      function preparar(){
        const w=canvas.width, h=canvas.height, n=w*h, paso=Math.max(1,Math.round(w/800)), l=previa;
        campoV=campoV||new Int16Array(n); campoB=campoB||new Uint8Array(n);
        if(!tipo && !grietas) grietas=craquelado();
        if(!tipo && !region) region=regiones();
        const f1=5/w, f2=13/w, f3=37/w;
        let seed=501;
        const azar=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
        for(let j=0,p=0;j<h;j++) {
          const veta=Math.sin(j*.14);
          for(let i=0;i<w;i++,p++){
            const r=azar(), onda=Math.sin(i*.032+j*.018)+Math.cos(j*.051-i*.009);
            // La diferencia de luminosidad entre vecinos produce un bisel en cada junta.
            const borde=i>=paso&&j>=paso&&i<w-paso&&j<h-paso ? (l[p-paso]-l[p+paso]+l[p-paso*w]-l[p+paso*w])*.42 : 0;
            let v=0, b=0;
            if(tipo===0){
              const reflejo=Math.max(0,Math.sin(i*.007+j*.011+onda*.15+r*.09));
              const z=region.lab[p], gr=region.sin[z]?0:grietas[((j+region.oy[z])&511)*512+((i+region.ox[z])&511)];
              v=borde+22*r+5*onda+gr; b=.025+.21*reflejo**14;
            } else if(tipo===1){
              const agua=(liso(i*f1,j*f1)-.5)*2.4+(liso(i*f2+7,j*f2+3)-.5)*1.2+(liso(i*f3+19,j*f3+11)-.5)*.6;
              b=.13+.055*agua; v=r*27+agua*6;
            } else if(tipo===2){
              v=r*39+veta*3;
            } else {
              v=r*20+11*Math.sin(j*.52+Math.sin(i*.023)+onda)+veta*6+borde*.4;
            }
            campoV[p]=v*16; campoB[p]=b*1000;
          }
        }
        tipoCalc=tipo;
      }
      function pintar() {
        if(!base || !d.open) return;
        if(tipo===4){ ctx.putImageData(base,0,0); return; }
        if(tipoCalc!==tipo) preparar();
        const luz=+brillo.value/100, alto=+relieve.value/1600, a=base.data, o=salida.data, n=campoV.length;
        // blanco = b0 + kb·campoB; el tono tiñe el papel y la madera
        const b0=tipo===1?luz*.18:tipo===2?luz*.17:tipo===3?luz*.12:0, kb=tipo===0?luz/1000:tipo===1?.001:0;
        const t0=tipo===3?1.04:1, t1=tipo===3?.95:tipo===2?.965:1, t2=tipo===3?.86:tipo===2?.93:1;
        for(let p=0,t=0;p<n;p++,t+=4){
          const bl=b0+kb*campoB[p], k=1-bl, s=255*bl+campoV[p]*alto;
          o[t]=(a[t]*k+s)*t0; o[t+1]=(a[t+1]*k+s)*t1; o[t+2]=(a[t+2]*k+s)*t2; o[t+3]=a[t+3];
        }
        ctx.putImageData(salida,0,0);
      }
      const actualizar=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(pintar);};
      const recordar=()=>{ EST.acabados={t:tipo,b:+brillo.value,r:+relieve.value}; guardar(); };
      d.querySelectorAll('[data-mat]').forEach((b,i)=>b.onclick=()=>{
        q('[aria-pressed=true]').setAttribute('aria-pressed','false'); b.setAttribute('aria-pressed','true');
        tipo=i; mandos(); recordar(); actualizar();
      });
      brillo.oninput=relieve.oninput=()=>{ mandos(); actualizar(); };
      brillo.onchange=relieve.onchange=recordar;
      png.onclick=async()=>{
        png.disabled=true;
        cancelAnimationFrame(frame); pintar();
        try {
          // 4.6: con grano (cerámica, acuarela, papel, madera) en JPG de calidad alta (un PNG pesaba unos 8 MB); el color plano, en PNG
          const jpg=tipo!==4, blob=await new Promise(ok=>canvas.toBlob(ok,jpg?'image/jpeg':'image/png',.92));
          if(!blob) throw Error();
          msg.textContent=await DIBUJO.entregar(blob,'mosaicos-'+pat.id+'-'+MAT[tipo]+(jpg?'.jpg':'.png'));
        } catch(e){msg.textContent=tx('No se pudo guardar.','Could not save.');}
        finally {png.disabled=false;}
      };
      try {
        msg.textContent=tx('Preparando la imagen…','Preparing image…');
        const im=imagen();
        const blob=await DIBUJO.imagen(im.cuerpo,im.vb,{trazo:im.trazo,px:2000});
        fuente=await createImageBitmap(blob);
        if(!d.open){fuente.close();return;}
        canvas.width=fuente.width;canvas.height=fuente.height;ajustar();
        ctx.drawImage(fuente,0,0);
        base=ctx.getImageData(0,0,canvas.width,canvas.height); salida=ctx.createImageData(canvas.width,canvas.height);
        const datos=base.data;
        previa=new Uint8Array(datos.length/4);
        for(let p=0;p<previa.length;p++) previa[p]=(datos[p*4]+2*datos[p*4+1]+datos[p*4+2])/4;
        pintar();png.disabled=false;msg.textContent='';
      } catch(e){msg.textContent=tx('No se pudo abrir la vista.','Could not open preview.');}
    };
  }
