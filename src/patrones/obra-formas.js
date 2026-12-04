/* ===== 3.24 · La obra compuesta: geometría (también en node, para las pruebas) =====
   Todo en centímetros de la hoja, con la y hacia abajo. Las formas del corte son polígonos convexos
   (el tondo y el arco, con muchos lados), así que se recorta siempre igual: tramos, polígonos y marcos.
     OBRAF.circulo, octogono, arco      formas del corte
     OBRAF.rombo, triangulo             (3.25) rombo y triángulo equilátero
     OBRAF.hexagono, dodecagono, apuntado, herradura, estrella8   (3.26) más formas; la herradura y la estrella tienen entrantes:
                                        para ellas el recorte va por triángulos (partes) y los trozos se vuelven a unir
     OBRAF.segmentos, cortarTodos       (3.26) todos los tramos y todos los trozos que quedan dentro (con entrantes pueden ser varios)
     OBRAF.dentro, segmento, cortar     recortes contra un polígono convexo
     OBRAF.crecer                       el polígono con cada lado b cm hacia fuera (o hacia dentro, con b negativo)
     OBRAF.almenas                      remate de almenillas escalonadas (zócalo)
     OBRAF.lazo                         cenefa de cinta entrelazada (dos cintas que se cruzan por encima y por debajo)
     OBRAF.pauta                        renglones de la banda para rotular
     OBRAF.control                      medidas de control: ejes de centros y distancias entre centros alejados
     OBRAF.gris                         el gris de una claridad L* (0 a 100) */
const OBRAF = (function () {
  const P = (x, y) => ({ x, y });
  const area2 = F => F.reduce((s, p, i) => { const q = F[(i + 1) % F.length]; return s + p.x * q.y - q.x * p.y; }, 0);
  const area = F => Math.abs(area2(F)) / 2;
  const signo = F => area2(F) >= 0 ? 1 : -1;
  // Lo que un punto está por dentro de cada lado (positivo: dentro)
  const lado = (F, i, s, p) => { const a = F[i], b = F[(i + 1) % F.length]; return s * ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)); };
  function dentroC(p, F, e) { const s = signo(F); e = e || 0; for (let i = 0; i < F.length; i++) if (lado(F, i, s, p) < -e) return false; return true; }
  // 3.26 · Formas con entrantes: se parten en triángulos (orejas), que son convexos; se guardan en F.partes
  function convexa(F) { const s = signo(F); for (let i = 0; i < F.length; i++) { const a = F[i], b = F[(i + 1) % F.length], c = F[(i + 2) % F.length]; if (s * ((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x)) < -1e-9 * (Math.hypot(b.x - a.x, b.y - a.y) * Math.hypot(c.x - b.x, c.y - b.y) + 1e-12)) return false; } return true; }
  function partes(F) {
    if (F.partes !== undefined) return F.partes;
    if (convexa(F)) return (F.partes = null);
    const s = signo(F), v = F.slice(), T = [], cruz = (a, b, c) => s * ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
    let guarda = 0;
    while (v.length > 3 && guarda++ < 10000) {
      let hecho = false;
      for (let i = 0; i < v.length; i++) {
        const a = v[(i + v.length - 1) % v.length], b = v[i], c = v[(i + 1) % v.length];
        if (cruz(a, b, c) <= 1e-12) continue;
        if (v.some(q => q !== a && q !== b && q !== c && cruz(a, b, q) >= -1e-12 && cruz(b, c, q) >= -1e-12 && cruz(c, a, q) >= -1e-12)) continue;
        T.push(s > 0 ? [a, b, c] : [c, b, a]); v.splice(i, 1); hecho = true; break;
      }
      if (!hecho) break;
    }
    if (v.length === 3) T.push(s > 0 ? v : v.slice().reverse());
    T.forEach(t => { t.k = caja(t); });
    return (F.partes = T);
  }
  const cruzaCaja = (k, a, b) => !(Math.max(a.x, b.x) < k[0] - 1e-9 || Math.min(a.x, b.x) > k[2] + 1e-9 || Math.max(a.y, b.y) < k[1] - 1e-9 || Math.min(a.y, b.y) > k[3] + 1e-9);
  function dentro(p, F, e) { const T = partes(F); return T ? T.some(t => dentroC(p, t, e)) : dentroC(p, F, e); }
  // El tramo a-b dentro del polígono convexo (Cyrus-Beck); null si queda fuera
  function segmentoC(a, b, F) {
    const s = signo(F); let t0 = 0, t1 = 1;
    for (let i = 0; i < F.length; i++) {
      const fa = lado(F, i, s, a), df = lado(F, i, s, b) - fa;
      if (Math.abs(df) < 1e-12) { if (fa < -1e-9) return null; continue; }
      const t = -fa / df; if (df > 0) { if (t > t0) t0 = t; } else if (t < t1) t1 = t;
      if (t0 > t1 - 1e-9) return null;
    }
    return [P(a.x + (b.x - a.x) * t0, a.y + (b.y - a.y) * t0), P(a.x + (b.x - a.x) * t1, a.y + (b.y - a.y) * t1)];
  }
  // 3.26 · Todos los tramos de a-b dentro de la forma (con entrantes, puede haber varios); [] si queda fuera
  function segmentos(a, b, F) {
    const T = partes(F); if (!T) { const r = segmentoC(a, b, F); return r ? [r] : []; }
    const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1, tt = q => ((q.x - a.x) * dx + (q.y - a.y) * dy) / L, I = [];
    for (const t of T) { if (!cruzaCaja(t.k, a, b)) continue; const r = segmentoC(a, b, t); if (r) I.push([tt(r[0]), tt(r[1])]); }
    I.sort((u, v) => u[0] - v[0]); const J = [];
    for (const u of I) { const w = J[J.length - 1]; if (w && u[0] <= w[1] + 1e-9) w[1] = Math.max(w[1], u[1]); else J.push(u.slice()); }
    return J.filter(u => u[1] - u[0] > 1e-12).map(([t0, t1]) => [P(a.x + dx * t0, a.y + dy * t0), P(a.x + dx * t1, a.y + dy * t1)]);
  }
  // El tramo a-b dentro de la forma; con entrantes, el más largo (para quien solo espera uno)
  function segmento(a, b, F) { const S = segmentos(a, b, F); if (!S.length) return null; return S.reduce((m, q) => Math.hypot(q[1].x - q[0].x, q[1].y - q[0].y) > Math.hypot(m[1].x - m[0].x, m[1].y - m[0].y) ? q : m); }
  // Un polígono cualquiera recortado al convexo (Sutherland-Hodgman)
  function cortarC(v, F) {
    const s = signo(F);
    for (let i = 0; i < F.length && v.length; i++) {
      const o = [];
      v.forEach((a, k) => { const b = v[(k + 1) % v.length], da = lado(F, i, s, a), db = lado(F, i, s, b); if (da >= 0) o.push(a); if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); o.push(P(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)); } });
      v = o;
    }
    return v;
  }
  // 3.26 · Todos los trozos de un polígono dentro de la forma. Con entrantes: se recorta por cada triángulo y los trozos vecinos se vuelven a unir
  // (se quitan los lados que comparten dos trozos y se encadenan los que quedan)
  function cortarTodos(v, F) {
    const T = partes(F); if (!T) { const r = cortarC(v, F); return r.length >= 3 ? [r] : []; }
    const kv = caja(v), frag = [];
    for (const t of T) { if (kv[2] < t.k[0] - 1e-9 || kv[0] > t.k[2] + 1e-9 || kv[3] < t.k[1] - 1e-9 || kv[1] > t.k[3] + 1e-9) continue; const r = cortarC(v, t); if (r.length >= 3 && area(r) > 1e-12) frag.push(signo(r) > 0 ? r : r.slice().reverse()); }
    if (frag.length < 2) return frag;
    const K = p => Math.round(p.x * 1e5) + ',' + Math.round(p.y * 1e5), lados = new Map();
    for (const f of frag) f.forEach((p, i) => { const q = f[(i + 1) % f.length], ka = K(p), kb = K(q); if (ka === kb) return; const inv = kb + '>' + ka; if (lados.has(inv)) lados.delete(inv); else lados.set(ka + '>' + kb, [p, q, ka, kb]); });
    const sale = new Map(); for (const e of lados.values()) { if (!sale.has(e[2])) sale.set(e[2], []); sale.get(e[2]).push(e); }
    const usados = new Set(), lazos = [];
    for (const e0 of lados.values()) {
      if (usados.has(e0)) continue; const L = []; let e = e0, n = 0;
      while (e && !usados.has(e) && n++ < 100000) { usados.add(e); L.push(e[0]); e = (sale.get(e[3]) || []).find(q => !usados.has(q)); }
      if (L.length >= 3) lazos.push(L);
    }
    const tot = frag.reduce((s, f) => s + area(f), 0), unido = lazos.reduce((s, f) => s + area(f), 0);
    return Math.abs(tot - unido) < 1e-6 * Math.max(1, tot) ? lazos : frag;   // si no se pudieron unir bien, los trozos tal cual
  }
  // Un polígono recortado a la forma; con entrantes, el trozo mayor (para quien solo espera uno)
  function cortar(v, F) { if (!partes(F)) return cortarC(v, F); const L = cortarTodos(v, F); return L.length ? L.reduce((m, q) => area(q) > area(m) ? q : m) : []; }
  // Cada lado, b cm hacia fuera; los vértices nuevos, donde se cortan los lados vecinos
  function crecer(F, b) {
    const s = signo(F), n = F.length, L = F.map((a, i) => { const q = F[(i + 1) % n], ex = q.x - a.x, ey = q.y - a.y, l = Math.hypot(ex, ey) || 1; return { p: P(a.x + s * ey / l * b, a.y - s * ex / l * b), ex, ey }; });
    return F.map((_, i) => {
      const A = L[(i + n - 1) % n], B = L[i], d = A.ex * B.ey - A.ey * B.ex;
      if (Math.abs(d) < 1e-9) return B.p;
      const t = ((B.p.x - A.p.x) * B.ey - (B.p.y - A.p.y) * B.ex) / d; return P(A.p.x + A.ex * t, A.p.y + A.ey * t);
    });
  }
  const OBRAF_caja2 = (p, q) => [Math.min(p.x, q.x) - 1e-6, Math.min(p.y, q.y) - 1e-6, Math.max(p.x, q.x) + 1e-6, Math.max(p.y, q.y) + 1e-6];
  const caja = F => [Math.min(...F.map(p => p.x)), Math.min(...F.map(p => p.y)), Math.max(...F.map(p => p.x)), Math.max(...F.map(p => p.y))];
  // Si el tramo va por un lado del polígono (para no dibujar dos veces el borde)
  function enLado(a, b, F) { const s = signo(F), cx = partes(F) ? 1 : 0; for (let i = 0; i < F.length; i++) if ((!cx || (cruzaCaja(OBRAF_caja2(F[i], F[(i + 1) % F.length]), a, a) && cruzaCaja(OBRAF_caja2(F[i], F[(i + 1) % F.length]), b, b))) && Math.abs(lado(F, i, s, a)) < 1e-5 * Math.hypot(F[(i + 1) % F.length].x - F[i].x, F[(i + 1) % F.length].y - F[i].y) + 1e-9 && Math.abs(lado(F, i, s, b)) < 1e-5 * Math.hypot(F[(i + 1) % F.length].x - F[i].x, F[(i + 1) % F.length].y - F[i].y) + 1e-9) return true; return false; }

  // ---- Formas del corte
  const N_ARCO = 96;
  const circulo = (cx, cy, r) => Array.from({ length: N_ARCO }, (_, k) => P(cx + r * Math.cos(2 * Math.PI * k / N_ARCO), cy + r * Math.sin(2 * Math.PI * k / N_ARCO)));
  // Octógono regular con dos lados horizontales y dos verticales; a: del centro a un lado
  function octogono(cx, cy, a) { const t = a * Math.tan(Math.PI / 8); return [[a, -t], [a, t], [t, a], [-t, a], [-a, t], [-a, -t], [-t, -a], [t, -a]].map(([x, y]) => P(cx + x, cy + y)); }
  // Arco de medio punto: un rectángulo rematado por media circunferencia. (cx, cy): centro de su caja; hw: medio ancho; hh: media altura
  function arco(cx, cy, hw, hh) {
    const ys = cy - hh + hw, F = [P(cx - hw, cy + hh), P(cx + hw, cy + hh)];
    for (let k = 0; k <= N_ARCO / 2; k++) { const a = Math.PI * k / (N_ARCO / 2); F.push(P(cx + hw * Math.cos(a), ys - hw * Math.sin(a))); }
    return F;
  }

  // 3.25 · Rombo con los vértices en el centro de cada lado de su caja (en una caja cuadrada, un cuadrado de pie sobre un vértice)
  const rombo = (cx, cy, hw, hh) => [P(cx, cy - hh), P(cx + hw, cy), P(cx, cy + hh), P(cx - hw, cy)];
  // 3.25 · Triángulo con la punta arriba y la base abajo; (cx, cy): centro de su caja. Equilátero si hh = hw · √3 / 2
  const triangulo = (cx, cy, hw, hh) => [P(cx, cy - hh), P(cx + hw, cy + hh), P(cx - hw, cy + hh)];

  // 3.26 · Hexágono con la punta arriba y dos lados verticales; r: del centro a una punta (medio ancho: r · √3 / 2)
  const hexagono = (cx, cy, r) => Array.from({ length: 6 }, (_, k) => P(cx + r * Math.cos(Math.PI / 2 + k * Math.PI / 3), cy - r * Math.sin(Math.PI / 2 + k * Math.PI / 3)));
  // 3.26 · Dodecágono con dos lados horizontales y dos verticales; a: del centro a un lado
  const dodecagono = (cx, cy, a) => { const r = a / Math.cos(Math.PI / 12); return Array.from({ length: 12 }, (_, k) => P(cx + r * Math.cos(Math.PI / 12 + k * Math.PI / 6), cy + r * Math.sin(Math.PI / 12 + k * Math.PI / 6))); };
  // 3.26 · Arco apuntado equilátero: dos arcos de radio igual a la luz, con centro en los arranques; debajo, la parte recta.
  // (cx, cy): centro de su caja; hw: medio ancho; hh: media altura. La flecha del arco es hw · √3
  function apuntado(cx, cy, hw, hh) {
    const ys = cy - hh + hw * Math.sqrt(3), n = N_ARCO / 4, F = [P(cx - hw, cy + hh), P(cx + hw, cy + hh)];
    for (let k = 0; k <= n; k++) { const a = Math.PI / 3 * k / n; F.push(P(cx - hw + 2 * hw * Math.cos(a), ys - 2 * hw * Math.sin(a))); }   // el de la derecha: centro en el arranque izquierdo
    for (let k = n - 1; k >= 0; k--) { const a = Math.PI / 3 * k / n; F.push(P(cx + hw - 2 * hw * Math.cos(a), ys - 2 * hw * Math.sin(a))); }
    return F;
  }
  // 3.26 · Arco de herradura (cordobés): la circunferencia sigue bajo su centro hasta medio radio por debajo (30°: el paso entre las jambas es r · √3)
  // y bajan las jambas, rectas, hasta abajo. (cx, cy): centro de su caja; r = hw; hh: media altura. Tiene entrantes donde el arco llega a las jambas
  const HERR = Math.PI / 6;
  function herradura(cx, cy, r, hh) {
    const yc = cy - hh + r, w = r * Math.cos(HERR), yb = yc + r * Math.sin(HERR), n = N_ARCO, F = [P(cx - w, cy + hh), P(cx + w, cy + hh), P(cx + w, yb)];
    for (let k = 1; k < n; k++) { const a = -HERR + (Math.PI + 2 * HERR) * k / n; F.push(P(cx + r * Math.cos(a), yc - r * Math.sin(a))); }
    F.push(P(cx - w, yb));
    return F;
  }
  // 3.26 · Estrella de ocho: dos cuadrados cruzados, con una punta arriba; R: del centro a una punta
  function estrella8(cx, cy, R) {
    const ri = R * Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8), F = [];
    for (let k = 0; k < 16; k++) { const a = Math.PI / 2 + k * Math.PI / 8, r = k % 2 ? ri : R; F.push(P(cx + r * Math.cos(a), cy - r * Math.sin(a))); }
    return F;
  }

  // ---- Remate de almenillas (zócalo): almenas escalonadas de tres escalones (5, 3 y 1 cuadros de ancho) sobre la línea y = oy,
  // entre x = ox y x = ex. Las oscuras miran hacia arriba; entre ellas quedan, del color del papel, las mismas almenas del revés.
  function almenas(ox, ex, oy) {
    const L = ex - ox, k = Math.max(1, Math.round(L / 3)), s = L / (6 * k), rellenos = [], lineas = [];
    for (let i = 0; i < k; i++) {
      const c = ox + (i + 0.5) * 6 * s;
      const v = [[-2.5, 0], [-2.5, 1], [-1.5, 1], [-1.5, 2], [-0.5, 2], [-0.5, 3], [0.5, 3], [0.5, 2], [1.5, 2], [1.5, 1], [2.5, 1], [2.5, 0]].map(([x, y]) => [c + x * s, oy - y * s]);
      rellenos.push({ v, c: 'o' });
      for (let j = 0; j + 1 < v.length; j++) lineas.push([v[j][0], v[j][1], v[j + 1][0], v[j + 1][1]]);
    }
    lineas.push([ox, oy, ex, oy], [ox, oy - 3 * s, ex, oy - 3 * s], [ox, oy - 3 * s, ox, oy], [ex, oy - 3 * s, ex, oy]);
    return { rellenos, lineas, alto: 3 * s, s, k };
  }
  const altoAlmenas = L => 3 * L / (6 * Math.max(1, Math.round(L / 3)));

  // ---- Cinta entrelazada alrededor del rectángulo [x0, y0, x1, y1], en una banda de d cm: en cada lado, dos cintas en zigzag
  // que se cruzan, una vez por encima y otra por debajo; en las esquinas, un cuadro con un rombo.
  function lazo(x0, y0, x1, y1, d) {
    const rellenos = [], lineas = [], a = 0.3 * d, A = d - 2 * a, t = 0.2 * d;
    function tramo(L, m) {
      const k = Math.max(1, Math.round(L / (0.5 * d))), h = L / k, s = A / h, v = t / 2 * Math.sqrt(1 + s * s);
      const z = (S, i) => (i % 2 === 0) === (S === 0) ? a : d - a;   // la cinta 0 empieza abajo (junto al mosaico); la 1, arriba
      rellenos.push({ v: [m(0, 0), m(L, 0), m(L, d), m(0, d)], c: 'o' });
      for (const S of [0, 1]) {
        const arr = [], aba = []; for (let i = 0; i <= k; i++) { arr.push(m(i * h, z(S, i) + v)); aba.push(m(i * h, z(S, i) - v)); }
        rellenos.push({ v: [...arr, ...aba.reverse()], c: 'c' });
        for (let i = 0; i < k; i++) {
          const u0 = i * h, u1 = u0 + h, za = z(S, i), zb = z(S, i + 1), c = u0 + h / 2, r = 2 * (zb - za) / h, debajo = (i % 2 === 0) === (S === 1);
          for (const e of [v, -v]) {
            const y = u => za + (zb - za) * (u - u0) / h + e, tr = (p, q) => { if (q - p > 1e-9) { const A1 = m(p, y(p)), B1 = m(q, y(q)); lineas.push([A1[0], A1[1], B1[0], B1[1]]); } };
            if (!debajo) { tr(u0, u1); continue; }
            const g = [(-v - e) / r, (v - e) / r].sort((p, q) => p - q); tr(u0, c + g[0]); tr(c + g[1], u1);
          }
        }
      }
      return { k, h, v };
    }
    const T = tramo(x1 - x0, (u, w) => [x0 + u, y0 - w]); tramo(x1 - x0, (u, w) => [x0 + u, y1 + w]);
    tramo(y1 - y0, (u, w) => [x0 - w, y0 + u]); tramo(y1 - y0, (u, w) => [x1 + w, y0 + u]);
    const ox = x0 - d, oy = y0 - d, ex = x1 + d, ey = y1 + d, e = 0.2 * d;
    for (const [qx, qy] of [[ox, oy], [x1, oy], [ox, y1], [x1, y1]]) {
      rellenos.push({ v: [[qx, qy], [qx + d, qy], [qx + d, qy + d], [qx, qy + d]], c: 'c' });
      const R = [[qx + d / 2, qy + e], [qx + d - e, qy + d / 2], [qx + d / 2, qy + d - e], [qx + e, qy + d / 2]];
      rellenos.push({ v: R, c: 'o' }); R.forEach((p, i) => { const q = R[(i + 1) % 4]; lineas.push([p[0], p[1], q[0], q[1]]); });
    }
    const rect = (p, q, r, w) => [[p, q, r, q], [r, q, r, w], [r, w, p, w], [p, w, p, q]];
    lineas.push(...rect(x0, y0, x1, y1), ...rect(ox, oy, ex, ey), [x0, oy, x0, y0], [x1, oy, x1, y0], [x0, y1, x0, ey], [x1, y1, x1, ey], [ox, y0, x0, y0], [x1, y0, ex, y0], [ox, y1, x0, y1], [x1, y1, ex, y1]);
    return { rellenos, lineas, fuera: [ox, oy, ex, ey], cruces: T.k };
  }

  // ---- Banda para rotular: la caja [x0, y0, x1, y1] y sus renglones. «inglesa»: ascendentes, ojo y descendentes en 3 : 2 : 3,
  // con líneas de inclinación de 55° cada centímetro; «recta»: tres partes iguales, sin inclinación.
  function pauta(x0, y0, x1, y1, tipo) {
    const h = y1 - y0, m = Math.min(0.4, h * 0.12), u = h - 2 * m, ing = tipo !== 'recta', lineas = [];
    const asc = y0 + m, ojo = asc + u * (ing ? 3 / 8 : 1 / 3), base = asc + u * (ing ? 5 / 8 : 2 / 3), des = y1 - m, mx = Math.min(0.5, (x1 - x0) * 0.05);
    for (const y of [asc, ojo, base, des]) lineas.push([x0 + mx, y, x1 - mx, y]);
    if (ing) { const dx = u / Math.tan(55 * Math.PI / 180); for (let x = x0 + mx; x + dx <= x1 - mx + 1e-9; x += 1) lineas.push([x, des, x + dx, asc]); }
    return { lineas, asc, ojo, base, des, altoOjo: base - ojo, inclinacion: ing ? 55 : 90 };
  }

  // ---- Medidas de control. caja: [x0, y0, x1, y1] del mosaico; (ox, oy): dónde cae en la hoja el centro de una pieza;
  // (px, py): de un centro al siguiente igual, a lo ancho y a lo alto. Da los ejes de centros medidos desde la esquina de arriba
  // a la izquierda del mosaico (siempre desde el mismo origen, para no acumular error) y las distancias entre los centros más alejados.
  function control([x0, y0, x1, y1], ox, oy, px, py) {
    const eje = (o, p, a, b) => { const L = []; if (!(p > 1e-6)) return L; for (let i = Math.ceil((a - o) / p - 1e-6); o + i * p <= b + 1e-6; i++) L.push(o + i * p); return L; };
    const X = eje(ox, px, x0, x1), Y = eje(oy, py, y0, y1), w = x1 - x0, h = y1 - y0, r = { diagonal: Math.hypot(w, h), ancho: w, alto: h, cols: X.map(x => x - x0), filas: Y.map(y => y - y0), puntos: null };
    if (X.length >= 2 && Y.length >= 2) {
      const xa = X[0], xb = X[X.length - 1], ya = Y[0], yb = Y[Y.length - 1];
      r.puntos = { A: [xa, ya], B: [xb, ya], C: [xb, yb], D: [xa, yb] }; r.AB = xb - xa; r.AD = yb - ya; r.AC = Math.hypot(xb - xa, yb - ya);
    }
    // Tolerancia: 1 mm hasta medio metro de diagonal; 2 mm en hojas mayores
    r.tolerancia = r.diagonal > 50 ? 0.2 : 0.1;
    return r;
  }

  // El gris que tiene la claridad L* (0 a 100)
  function gris(L) {
    L = Math.max(0, Math.min(100, L)); const Y = L > 8 ? Math.pow((L + 16) / 116, 3) : L / 903.3, c = Y <= 0.0031308 ? 12.92 * Y : 1.055 * Math.pow(Y, 1 / 2.4) - 0.055;
    const h = Math.max(0, Math.min(255, Math.round(c * 255))).toString(16).padStart(2, '0'); return '#' + h + h + h;
  }
  return { P, area, dentro, segmento, segmentos, cortar, cortarTodos, convexa, partes, hexagono, dodecagono, apuntado, herradura, HERR, estrella8, crecer, caja, enLado, circulo, octogono, arco, rombo, triangulo, almenas, altoAlmenas, lazo, pauta, control, gris };
})();
if (typeof module !== 'undefined') module.exports = OBRAF;
