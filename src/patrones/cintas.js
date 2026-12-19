/* ===== La cinta entrelazada (lazo): Estrellas y Rosetas · © 2026 Carlos Moreno Otto =====
   3.72 · Antes vivía dentro de src/estrellas/js/patrones.js; ahora la usan también las losetas y los patrones de Rosetas. */
const CINTAS = (function () {
  const G = GEO, { poli, cp, sub, mul, len, dist, add, cadena } = G;
  // 3.69 · La cinta entrelazada de cualquier estrella suelta (antes solo Fez).
  // Las caras ya comparten un vértice en cada cruce del dibujo terminado. El borde es un polígono (Fez: el hexágono)
  // o, si no se da, la circunferencia de partida. Las cintas que no tocan el borde son lazos cerrados.
  const CIRCULO = poli([...Array(360)].map((_, k) => cp(k)), true);
  function cintasDe(caras, borde) {
    const lados = borde ? cadena(borde.v, true) : null;
    const enLado = (p, l) => Math.abs(G.crs(sub(l.b, l.a), sub(p, l.a))) < 2e-6;
    const enBorde = p => lados ? lados.some(l => enLado(p, l)) : Math.abs(len(p) - 1) < 2e-6;
    const tramoDeBorde = (p, q) => lados ? lados.some(l => enLado(p, l) && enLado(q, l)) : enBorde(p) && enBorde(q) && dist(p, q) < .05;
    // Vértices casi iguales (cruces calculados por dos caminos) cuentan como uno solo
    // 6.6.1 · Con una rejilla (antes, buscando en la lista entera): el lazo de una hoja llena tiene miles de vértices
    const rejilla = new Map(), TOL = 1e-5, celda = v => Math.floor(v / (4 * TOL));
    const uno = p => {
      const i = celda(p.x), j = celda(p.y);
      for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { const L = rejilla.get(a + ',' + b); if (L) for (const q of L) if (dist(p, q) < TOL) return q; }
      const k = i + ',' + j; if (!rejilla.has(k)) rejilla.set(k, []); rejilla.get(k).push(p); return p;
    };
    const vecinos = new Map();
    for (const { v: v0 } of caras) v0.map(uno).forEach((p, i, v) => {
      const q = v[(i + 1) % v.length];
      if (p === q) return;
      if (tramoDeBorde(p, q)) return;
      if (!vecinos.has(p)) vecinos.set(p, new Set());
      if (!vecinos.has(q)) vecinos.set(q, new Set());
      vecinos.get(p).add(q);
      vecinos.get(q).add(p);
    });
    const extremos = new Set([...vecinos.keys()].filter(enBorde));
    const salidas = [...extremos].flatMap(p => [...vecinos.get(p)].map(q => [p, q]));
    const direccion = (p, q) => mul(sub(q, p), 1 / dist(p, q));
    const recorridos = new Set(), clave = (p, q) => `${p.x},${p.y}>${q.x},${q.y}`;
    const cintas = [], cruces = new Map();
    // Sigue una cinta desde el tramo a → b hasta el borde o hasta volver al tramo del que salió
    function seguir(a, b, cerrada) {
      const cinta = { eje: [a], cruces: [], enlaces: [], cerrada };
      cintas.push(cinta);
      const a0 = a, b0 = b;
      for (;;) {
        recorridos.add(clave(a, b)); recorridos.add(clave(b, a));
        if (!cerrada && extremos.has(b)) break;
        cinta.eje.push(b);
        const siguientes = [...vecinos.get(b)].filter(p => p !== a);
        if (!siguientes.length) break;
        // En una equis se sigue recto; los vértices de dos tramos son dobleces.
        const d = direccion(a, b);
        const c = siguientes.reduce((mejor, p) => G.dot(d, direccion(b, p)) > G.dot(d, direccion(b, mejor)) ? p : mejor);
        if (siguientes.length === 3) {
          const paso = { p: b, d: direccion(a, c), orden: cinta.cruces.length };
          cinta.cruces.push(paso);
          const otro = cruces.get(b);
          if (otro) {
            paso.seno = otro.paso.seno = Math.abs(G.crs(paso.d, otro.paso.d));
            const cambio = (paso.orden + otro.paso.orden + 1) % 2;
            cinta.enlaces.push({ cinta: otro.cinta, cambio });
            if (otro.cinta !== cinta) otro.cinta.enlaces.push({ cinta, cambio });
          } else cruces.set(b, { cinta, paso });
        }
        a = b;
        b = c;
        if (cerrada && a === a0 && b === b0) break;
      }
      if (!cerrada) cinta.eje.push(b);
    }
    for (const [a, b] of salidas) if (!recorridos.has(clave(a, b))) seguir(a, b, false);
    // Los lazos cerrados empiezan en un cruce, para que el primer tramo no quede partido
    for (const [p, l] of vecinos) if (l.size === 4) for (const q of l) if (!recorridos.has(clave(p, q))) seguir(p, q, true);

    // Los cruces seguidos alternan a lo largo de cada cinta, y en cada equis
    // las dos cintas llevan fases opuestas. La primera cinta fija la fase del conjunto.
    for (const primera of cintas) {
      if (primera.fase !== undefined) continue;
      primera.fase = 0;
      const pendientes = [primera];
      while (pendientes.length) {
        const actual = pendientes.pop();
        for (const { cinta, cambio } of actual.enlaces) {
          if (cinta.fase !== undefined) continue;
          cinta.fase = actual.fase ^ cambio;
          pendientes.push(cinta);
        }
      }
    }
    return {
      borde: borde || CIRCULO,
      cintas: cintas.map(({ eje, cruces, fase, cerrada }) => ({
        eje, cerrada, cruces: cruces.map(c => ({ ...c, encima: (fase + c.orden) % 2 === 0 }))
      }))
    };
  }

  // Recorta un polígono con un cuadrado de lado 2h centrado (Sutherland–Hodgman)
  function recortarCuadrado(v, h) {
    const lados = [[p => p.x >= -h, (a, b) => { const t = (-h - a.x) / (b.x - a.x); return G.P(-h, a.y + t * (b.y - a.y)); }],
      [p => p.x <= h, (a, b) => { const t = (h - a.x) / (b.x - a.x); return G.P(h, a.y + t * (b.y - a.y)); }],
      [p => p.y >= -h, (a, b) => { const t = (-h - a.y) / (b.y - a.y); return G.P(a.x + t * (b.x - a.x), -h); }],
      [p => p.y <= h, (a, b) => { const t = (h - a.y) / (b.y - a.y); return G.P(a.x + t * (b.x - a.x), h); }]];
    for (const [dentro, corte] of lados) {
      const sal = [];
      v.forEach((b, i) => { const a = v[(i + v.length - 1) % v.length];
        if (dentro(b)) { if (!dentro(a)) sal.push(corte(a, b)); sal.push(b); } else if (dentro(a)) sal.push(corte(a, b)); });
      v = sal;
      if (!v.length) break;
    }
    return v;
  }
  // La cinta de un mosaico repetido (loseta o pieza de Rosetas): se calcula sobre las piezas de su vista (vistaRep) recortadas
  // a su cuadrado, y sus extremos quedan en el borde, como en un rosetón suelto. Hace falta CARAS (src/patrones/caras.js).
  function deMosaico(p) {
    const h = p.vistaRep, { caras } = CARAS.calcular(p), { v1, v2 } = p.rep;
    const D = CARAS.desplazamientos(p, h * 1.5 + 1.5 + Math.max(G.len(G.add(v1, v2)), G.len(G.sub(v1, v2))) / 2);
    const piezas = D.flatMap(d => caras.map(c => recortarCuadrado(c.v.map(q => G.add(q, d)), h))).filter(v => v.length >= 3).map(v => ({ v }));
    return cintasDe(piezas, G.poli([G.P(-h, -h), G.P(h, -h), G.P(h, h), G.P(-h, h)], true));
  }
  return { cintasDe, deMosaico };
})();
if (typeof module !== 'undefined') module.exports = CINTAS;
