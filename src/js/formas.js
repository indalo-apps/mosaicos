/* ===== Formas del módulo en Teselar (3.4) · © 2026 Carlos Moreno Otto =====
   Qué formas admite cada alicatado según su red, sin estirar nunca el dibujo:
   - red hexagonal (módulo hexágono): hexágono, triángulo (el mínimo del libro), rombo de 60°/120° y rectángulo de lados 1 : √3
   - red cuadrada (módulo cuadrado de lado m, o el bloque de color W × H): cuadrado (o rectángulo, si W ≠ H), rombo (el cuadrado girado 45°)
     y rectángulo de 2 × 1 módulos
   Cada forma: A y B, los dos desplazamientos con los que se repite (en el dibujo de Mosaicos: x a la derecha, y hacia abajo,
   y en el marco del módulo derecho si el alicatado va girado en el muro); celda, el contorno de una forma, con su punto de partida en (0, 0);
   refleja, si una copia va dada la vuelta (el triángulo). La geometría se comprueba en pruebas/formas.js. */
const FORMAS = (function () {
  const s3 = Math.sqrt(3);
  function de(p) {
    const M = p.modulo;
    if (M && M.tipo === 'hex') {
      const R = M.R, L = R * s3, A = [L, 0], B = [L / 2, 1.5 * R];
      const hex = Array.from({ length: 6 }, (_, i) => { const t = (90 + 60 * i) * Math.PI / 180; return [R * Math.cos(t), R * Math.sin(t)]; });
      return [
        { id: 'hex', n: ['⬡ Hexágono', '⬡ Hexagon'], A, B, celda: hex, como: ['Se repite trasladándolo: cada hexágono toca a seis.', 'It repeats by sliding: each hexagon touches six others.'] },
        { id: 'tri', n: ['△ Triángulo (mínimo)', '△ Triangle (minimal)'], A, B, celda: [[0, 0], [L, 0], [L / 2, 1.5 * R]], refleja: true, como: ['Es el módulo mínimo del libro: el triángulo entre tres estrellas. Con su copia dada la vuelta forma un rombo, que se repite trasladándolo.', 'It is the book’s minimal module: the triangle between three stars. With its flipped copy it makes a rhombus, which repeats by sliding.'] },
        { id: 'rombo', n: ['◇ Rombo', '◇ Rhombus'], A, B, celda: [[0, 0], [L, 0], [1.5 * L, 1.5 * R], [L / 2, 1.5 * R]], como: ['Rombo de 60° y 120° con una estrella en cada esquina: se repite trasladándolo, sin darle la vuelta. Cabe lo mismo que en un hexágono.', '60°/120° rhombus with a star at each corner: it repeats by sliding, without flipping. It holds as much as one hexagon.'] },
        { id: 'rect', n: ['▭ Rectángulo', '▭ Rectangle'], A: [L, 0], B: [0, 3 * R], celda: [[0, 0], [L, 0], [L, 3 * R], [0, 3 * R]], como: [`Rectángulo de lados 1 : √3 (${(L).toFixed(2).replace('.', ',')} × ${(3 * R).toFixed(2).replace('.', ',')} en unidades del libro), con estrellas en las esquinas y en el centro: cabe lo mismo que en dos hexágonos y se repite trasladándolo en filas y columnas.`, `1 : √3 rectangle with stars at the corners and in the middle: it holds as much as two hexagons and repeats by sliding in rows and columns.`] }
      ];
    }
    const [w, h] = M ? [M.m, M.m] : [p.W, p.H], cuad = Math.abs(w - h) < 1e-9;
    const F = [
      { id: 'cuad', n: cuad ? ['□ Cuadrado', '□ Square'] : ['▭ Rectángulo', '▭ Rectangle'], A: [w, 0], B: [0, h], celda: [[0, 0], [w, 0], [w, h], [0, h]], como: cuad ? ['El cuadrado del libro: se repite trasladándolo en filas y columnas.', 'The book’s square: it repeats by sliding in rows and columns.'] : ['El rectángulo del libro: se repite trasladándolo en filas y columnas.', 'The book’s rectangle: it repeats by sliding in rows and columns.'] },
      { id: 'rombo', n: cuad ? ['◇ Rombo (girado 45°)', '◇ Rhombus (turned 45°)'] : ['◇ Rombo', '◇ Rhombus'], A: [w, h], B: [w, -h], celda: [[w, 0], [0, h], [-w, 0], [0, -h]], como: cuad ? ['El mismo cuadrado girado 45°, con el centro en una esquina de los módulos y las puntas en el centro de cuatro de ellos: cabe lo mismo que en dos módulos y se repite trasladándolo.', 'The same square turned 45°, centered on a module corner with its tips at the centers of four modules: it holds two modules and repeats by sliding.'] : ['Rombo con el centro en una esquina y las puntas en el centro de cuatro bloques: cabe lo mismo que en dos y se repite trasladándolo.', 'Rhombus centered on a corner with its tips at the centers of four blocks: it holds two and repeats by sliding.'] }
    ];
    if (cuad) F.push({ id: 'rect', n: ['▭ Rectángulo (2 × 1)', '▭ Rectangle (2 × 1)'], A: [2 * w, 0], B: [0, h], celda: [[0, 0], [2 * w, 0], [2 * w, h], [0, h]], como: ['Dos cuadrados juntos: se repite trasladándolo, con las filas iguales (también vale de 3 × 1, 3 × 2…, siempre con cuadrados enteros, nunca estirado).', 'Two squares side by side: it repeats by sliding (3 × 1, 3 × 2… also work, always whole squares, never stretched).'] });
    return F;
  }
  // La forma elegida, o la primera si la elegida no vale para este alicatado
  const elegida = (p, id) => { const F = de(p); return F.find(f => f.id === id) || F[0]; };
  return { de, elegida };
})();
if (typeof module !== 'undefined') module.exports = FORMAS;
