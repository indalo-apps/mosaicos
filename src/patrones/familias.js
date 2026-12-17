/* ===== 3.14 · Familias de estrellas, la red de cada patrón y por qué va así =====
   FAMILIAS.de(pat) → { clave, nombre, corto, red, orden, porque }
   - clave: 'f8' (estrellas de 4, 8 y 16, red cuadrada), 'f6' (de 6 y 12, red hexagonal), 'f10' (de 5 y 10), 'otras'
   - orden: el mayor orden de giro del patrón (4 en la red cuadrada, 6 o 3 en la hexagonal, 2 o ninguno en las demás)
   Se calcula con las simetrías del motor (MODULOS.simetrias); los rosetones sueltos, por la división de la circunferencia.
   FAMILIAS.division(n) → { exacta, texto }: si la circunferencia se divide en n partes de forma exacta con compás y regla. */
const FAMILIAS = (function () {
  const G = typeof GEO !== 'undefined' ? GEO : typeof require !== 'undefined' ? require('../dibujo/geometria.js') : null;
  const cache = {};
  const NOMBRES = {
    f8: ['Estrellas de 4, 8 y 16', 'red cuadrada'],
    f6: ['Estrellas de 6 y 12', 'red hexagonal'],
    f10: ['Estrellas de 5 y 10', 'sin red propia'],
    otras: ['Otras redes', 'red rectangular o en rombo']
  };
  const PORQUE = {
    f8: 'La red cuadrada vuelve a coincidir consigo misma al girarla un cuarto de vuelta (90°). Una estrella de 8 tiene una punta cada 45°, la mitad de 90°: sus puntas caen sobre los lados y las diagonales de la cuadrícula, y encaja con sus vecinas en las cuatro direcciones rectas y en las cuatro diagonales. Como 8 es múltiplo de 4, el giro de un cuarto de vuelta de la red también es un giro de la estrella. La estrella conserva ella sola sus 8 puntas iguales; lo que la red limita es el mosaico entero, que solo repite el giro de un cuarto de vuelta. Los huecos que quedan entre ellas dan las cruces y los octógonos tan típicos del Alcázar.',
    f6: 'La red hexagonal (o triangular) vuelve a coincidir consigo misma al girarla un sexto de vuelta (60°): cada nudo tiene seis vecinos a la misma distancia. La estrella de 6 apunta a esos seis vecinos; la de 12, que es el doble, añade una punta entre cada dos. Las filas van desplazadas medio paso, y por eso el dibujo parece ir «en diagonal». Como 12 es múltiplo de 6, el giro de un sexto de vuelta de la red también es un giro de la estrella, que conserva ella sola sus 12 puntas iguales; lo que la red limita es el mosaico entero. Las estrellas de 9 puntas, que son múltiplo de 3 pero no de 6, solo repiten el giro de un tercio de vuelta.',
    f10: 'Una red que llena el plano solo admite giros de media vuelta, un tercio, un cuarto o un sexto (de orden 2, 3, 4 o 6): es la «restricción cristalográfica». Una estrella de n puntas solo cabe en una red si n es múltiplo de alguno de esos órdenes. El 10 solo es múltiplo de 2, y el 5 y el 7 no lo son de ninguno. Por eso las estrellas de 10 solo repiten el giro de media vuelta: se combinan con otras figuras o se colocan en celdas rectangulares o en rombo, y la estrella se adapta un poco; las de 5 y las de 7 no tienen red propia.',
    otras: 'Este patrón se repite en una red rectangular o en rombo: al girarlo, solo vuelve a coincidir con media vuelta (o con ninguna). Lo que manda aquí son las filas y columnas, no un giro de la estrella.'
  };
  // 3.17: los alicatados no siempre tienen estrellas ni rosetas: textos propios
  const PORQUE_ALIC = {
    f8: 'La red cuadrada vuelve a coincidir consigo misma al girarla un cuarto de vuelta (90°). Por eso este alicatado se repite en filas y columnas iguales, y sus piezas se ordenan alrededor de centros de giro de cuarto de vuelta: cuadrados, cruces u octógonos, y estrellas de 8 cuando las hay.',
    f6: 'La red hexagonal (o triangular) vuelve a coincidir consigo misma al girarla un sexto de vuelta (60°): las filas van desplazadas medio paso. Las piezas se ordenan alrededor de centros de giro de tercio o de sexto de vuelta: triángulos y hexágonos, y estrellas de 6 o de 12 cuando las hay.',
    f10: 'Una red que llena el plano solo admite giros de media vuelta, un tercio, un cuarto o un sexto (de orden 2, 3, 4 o 6): es la «restricción cristalográfica». Las figuras de 5 o de 10 se combinan con otras piezas para poder repetirse.',
    otras: 'Este alicatado se repite en una red rectangular o en rombo: al girarlo, solo vuelve a coincidir con media vuelta (o con ninguna). Lo que manda aquí son las filas y las columnas, no un giro.'
  };
  // En inglés, para la portada de Mosaicos
  const NOMBRES_EN = { f8: ['Stars of 4, 8 and 16', 'square grid'], f6: ['Stars of 6 and 12', 'hexagonal grid'], f10: ['Stars of 5 and 10', 'no grid of their own'], otras: ['Other grids', 'rectangular or rhombic grid'] };
  const PORQUE_EN = {
    f8: 'A square grid matches itself when turned a quarter turn (90°). An 8-pointed star has a point every 45°, half of 90°: its points fall on the sides and diagonals of the grid, and it fits its neighbours in the four straight and the four diagonal directions. Since 8 is a multiple of 4, the quarter turn of the grid is also a turn of the star. The star keeps its 8 equal points on its own; what the grid limits is the whole tiling, which only repeats the quarter turn. The gaps between them give the crosses and octagons so typical of the Alcázar.',
    f6: 'A hexagonal (or triangular) grid matches itself when turned a sixth of a turn (60°): every node has six neighbours at the same distance. The 6-pointed star points at them; the 12-pointed one, twice as many, adds a point between each two. Rows are shifted by half a step, which is why the design seems to run diagonally. Since 12 is a multiple of 6, the sixth of a turn of the grid is also a turn of the star, which keeps its 12 equal points on its own; what the grid limits is the whole tiling. Stars with 9 points, which are a multiple of 3 but not of 6, only repeat the third of a turn.',
    f10: 'A grid that fills the plane only allows half, third, quarter or sixth turns (of order 2, 3, 4 or 6): the “crystallographic restriction”. An n-pointed star only fits a grid if n is a multiple of one of those orders. 10 is only a multiple of 2, and 5 and 7 are a multiple of none of them. So 10-pointed stars only repeat the half turn: they are combined with other shapes or placed in rectangular or rhombic cells, and the star adapts a little; those with 5 or 7 points have no grid of their own.',
    otras: 'This pattern repeats on a rectangular or rhombic grid: when turned, it only matches itself with a half turn (or not at all). Rows and columns rule here, not the turn of a star.'
  };
  const textos = en => ({ nombres: en ? NOMBRES_EN : NOMBRES, porque: en ? PORQUE_EN : PORQUE });
  // Mayor orden de giro dentro de una celda alrededor del centro
  function orden(pat) {
    if (!pat.rep || typeof MODULOS === 'undefined') return 0;
    const L = Math.max(G.len(pat.rep.v1), G.len(pat.rep.v2)) * 0.6;
    try { const S = MODULOS.simetrias(pat, [-L, L, -L, L]); return S.centros.reduce((m, c) => Math.max(m, c.n), 0); } catch (e) { return 0; }
  }
  // Tipo de red de las rosetas: cuadrada, hexagonal o rectangular / en rombo
  function tipoRed(pat) {
    if (!pat.rep) return 'suelto';
    try {
      const R = RECORTE.red(pat), la = G.len(R.a), lb = G.len(R.b), c = G.dot(R.a, R.b) / (la * lb);
      if (Math.abs(la - lb) < 1e-6 * la && Math.abs(c) < 1e-6) return 'cuadrada';
      if (RECORTE.hexagonal(pat)) return 'hexagonal';
    } catch (e) { }
    return 'otra';
  }
  const RED_TXT = { cuadrada: 'red cuadrada', hexagonal: 'red hexagonal', otra: 'red rectangular o en rombo', suelto: 'rosetón suelto' };
  function de(pat) {
    if (cache[pat.id]) return cache[pat.id];
    const div = +pat.div || 0, o = orden(pat), tr = tipoRed(pat);
    // La familia, por las puntas de la estrella (la división de la circunferencia); sin ella (alicatados), por el giro mayor
    let clave;
    if (div) clave = div % 5 === 0 ? 'f10' : div === 4 || div % 8 === 0 ? 'f8' : div % 6 === 0 || div % 3 === 0 ? 'f6' : 'otras';
    else clave = o === 4 || tr === 'cuadrada' && o !== 3 && o !== 6 ? 'f8' : o === 3 || o === 6 || tr === 'hexagonal' ? 'f6' : 'otras';
    // 5.8.2 · Si la estrella que da nombre al patrón no es la de la división (Al Fahidi: circunferencia en 12, estrella de 8) o la red
    // no es la típica de su figura (rueda de doce de la Torre de las Damas, en red cuadrada), el patrón dice su familia con «familia»
    const fija = pat.familia && NOMBRES[pat.familia] ? pat.familia : null;
    if (fija) clave = fija;
    const nombre = NOMBRES[clave][0], red = RED_TXT[tr];
    const giro = o ? { 2: 'media vuelta', 3: 'un tercio de vuelta', 4: 'un cuarto de vuelta', 6: 'un sexto de vuelta' }[o] : '';
    const tipica = { f8: 'cuadrada', f6: 'hexagonal' }[clave];
    let propio = '';
    const alic = !div && !!pat.rep;
    if (alic && !fija && clave === 'f8' && o && o < 4) {
      // 3.27: red cuadrada, pero el dibujo (sus piezas o sus colores) solo coincide con media vuelta: no se habla de cuartos de vuelta
      return (cache[pat.id] = { clave, nombre, corto: nombre.replace('Estrellas de ', 'de '), red, tipoRed: tr, orden: o, alic, titulo: 'Alicatado en ' + red, rayas: 'rayas por los centros de las piezas mayores', porque: `Aquí los centros de las piezas mayores forman una ${red}. Una red así, sola, vuelve a coincidir consigo misma al girarla un cuarto de vuelta (90°), pero en este alicatado las piezas y sus colores no se reparten igual en las cuatro direcciones: el dibujo solo vuelve a coincidir con media vuelta (180°). Por eso se repite en filas y columnas, pero girado 90° ya no es el mismo.` + (pat.porqueRed ? ' ' + pat.porqueRed : '') });
    }
    if (alic && fija && tipica && tipica !== tr) {
      propio = ` Aquí las figuras mayores forman una ${red}, no la ${RED_TXT[tipica]} de siempre: la figura se adapta a esa red.`;
      propio += giro ? ` El mayor giro que deja el dibujo igual es de ${giro}.` : ' Ningún giro deja el dibujo igual (salvo la vuelta entera).';
    } else if (alic) {
      propio = ` Aquí los centros de las piezas mayores forman una ${red}.`;
      propio += giro ? ` El mayor giro que deja el dibujo igual es de ${giro}.` : ' Ningún giro deja el dibujo igual (salvo la vuelta entera).';
    } else if (pat.rep) {
      propio = ` Aquí las rosetas forman una ${red}` + (tipica && tipica !== tr ? `, no la ${RED_TXT[tipica]} de siempre: la estrella se adapta a esa red.` : '.');
      propio += giro ? ` El mayor giro que deja el dibujo igual es de ${giro}.` : ' Ningún giro deja el dibujo igual (salvo la vuelta entera).';
    } else if (div) propio = ` Este rosetón parte de la circunferencia dividida en ${div} partes.`;
    return (cache[pat.id] = { clave, nombre, corto: nombre.replace('Estrellas de ', 'de '), red, tipoRed: tr, orden: o, alic, titulo: alic ? 'Alicatado en ' + red : nombre, rayas: alic ? 'rayas por los centros de las piezas mayores' : 'rayas por los centros de las rosetas', porque: (alic && !(fija && tipica && tipica !== tr) ? PORQUE_ALIC : PORQUE)[clave] + propio + (pat.porqueRed ? ' ' + pat.porqueRed : '') });
  }
  // Gauss-Wantzel: n partes exactas si n = 2^k · (primos de Fermat distintos: 3, 5, 17, 257, 65537)
  function division(n) {
    let m = n; while (m % 2 === 0 && m > 1) m /= 2;
    for (const p of [3, 5, 17, 257, 65537]) if (m % p === 0) { m /= p; if (m % p === 0) { m = -1; break; } }
    const exacta = m === 1;
    const texto = exacta
      ? `Dividir la circunferencia en ${n} partes se puede hacer de forma exacta solo con compás y regla, sin medir ángulos: ${n} = ${desc(n)}. Si las marcas no te cuadran, el error es del compás (que se abre) o de los centros mal marcados, no del método.`
      : `${n} partes no se pueden sacar de forma exacta con compás y regla (Gauss y Wantzel lo demostraron en el siglo XIX): se trazan con una aproximación, y conviene repartir el error entre todas las marcas.`;
    return { exacta, texto };
  }
  function desc(n) {
    const f = []; let m = n, k = 0; while (m % 2 === 0) { m /= 2; k++; }
    for (const p of [3, 5, 17]) if (m % p === 0) { f.push(p); m /= p; }
    const pot = k ? (k === 1 ? '2' : k === 2 ? '4' : k === 3 ? '8' : k === 4 ? '16' : '2^' + k) : '';
    const t = [pot, ...f.map(String)].filter(Boolean);
    return (t.length > 1 ? t.join(' × ') : t[0] || String(n)) + (f.length ? `, y ${f.length === 1 ? 'el ' + f[0] + ' se saca' : 'el ' + f.join(' y el ') + ' se sacan'} con compás (el 3 con el radio, que cabe seis veces; el 5, con el pentágono)` : ', que se saca partiendo ángulos por la mitad');
  }
  // Lista de lo que se ve de las simetrías, para el juego
  const FRAC = { 2: 'media vuelta', 3: 'un tercio', 4: 'un cuarto', 6: 'un sexto' };
  return { de, division, orden, tipoRed, NOMBRES, FRAC, textos };
})();
if (typeof module !== 'undefined') module.exports = FAMILIAS;
