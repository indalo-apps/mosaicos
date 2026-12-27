/* ===== Estrellas · la colección para el motor común (src/patrones) · © 2026 Carlos Moreno Otto =====
   Los dos libros de Eric Broug: las siete estrellas (PATRONES, rosetones sueltos) y los patrones en loseta (LOSETAS).
   Las losetas (cuadradas y hexagonales) pasan al formato común de patrón: borde de la pieza, red de repetición (rep),
   tamaño de la vista y nombre de la pieza. Los rosetones sueltos (sin rep: las siete estrellas y Chella) quedan como están. */
const ESTRELLAS_COL = (function () {
  const G = GEO, s3 = Math.sqrt(3);
  // La caja de lo que se dibuja en los pasos (para la vista de Trazar)
  function alcance(l) {
    let m = 1;
    for (const p of l.pasos) for (const e of [...(p.cons || []), ...(p.tinta || [])]) {
      const pts = e.t === 'c' || e.t === 'k' ? [G.add(e.c, G.P(e.r, e.r)), G.sub(e.c, G.P(e.r, e.r))] : e.t === 'l' ? [e.a, e.b] : e.v || (e.p ? [e.p] : []);
      for (const q of pts) m = Math.max(m, Math.abs(q.x), Math.abs(q.y));
    }
    return m;
  }
  // Ajustes de patrones concretos: la roseta de «Rosetas en rombo» (la figura del centro, cuando no es la de más lados)
  // y los que no tienen rosetas que se puedan poner en rombo (la Alhambra: pajaritas)
  const AJUSTES = { 'abd-al-samad': { roseta: 6 }, alhambra: { sinRombo: true, carasLoseta: false, colores: 2 } };   // 3.32: las pajaritas enteras (dos por loseta, hacia arriba y hacia abajo), no los trozos de cada loseta
  function convertir(l) {
    if (!(l.libro === 2 && l.marco !== 'circulo' && l.borde)) return l;   // rosetón suelto
    const cuad = l.marco === 'cuadrado', h0 = l.hex0 || 0;
    const rep = cuad ? { v1: G.P(2, 0), v2: G.P(0, 2) } : { v1: G.pol(s3, h0 - 30), v2: G.pol(s3, h0 + 30) };
    return Object.assign({}, l, {
      viejo: l, borde: { t: 'p', v: l.borde, z: true }, rep,
      pieza: cuad ? 'cuadrado' : 'hexágono', dificultad: l.nivel,
      division: l.division || (cuad ? undefined : PATRONES.division(12, 0)),
      carasLoseta: !!l.colores,
      vista: Math.max(1.17, +(alcance(l) + 0.07).toFixed(2)), vistaRep: cuad ? 2.4 : 2.1
    }, AJUSTES[l.id] || {});
  }
  // 3.69 · Los rosetones sueltos (las siete estrellas y Chella) se pueden terminar como cinta entrelazada
  // 3.72 · También las losetas cuyo dibujo solo tiene cruces de dos líneas (todos sus vértices de grado 2 o 4): las demás
  // tienen uniones en T y no hay una cinta que pase por encima y por debajo sin inventar el dibujo.
  const LAZO_LOSETAS = ['ibn-tulun', 'palatina', 'omeyas', 'herat', 'shah-jahan'];
  const conCinta = p => {
    if (p.cintaTrazado || !PATRONES.cintasDe) return p;
    if (!p.rep) p.cintaTrazado = caras => PATRONES.cintasDe(caras);
    else if (LAZO_LOSETAS.includes(p.id)) { let c; p.cintaTrazado = () => c || (c = (typeof CINTAS !== 'undefined' ? CINTAS : require('../../patrones/cintas.js')).deMosaico(p)); }
    return p;
  };
  const todos = () => PATRONES.concat(LOSETAS).map(convertir).map(conCinta).map(p => typeof PORQUE_MANO !== "undefined" ? PORQUE_MANO.poner(p) : p).map(p => typeof PORQUE_EST !== "undefined" ? PORQUE_EST.poner(p) : p); // 3.10: porqué por reglas; 3.18: escrito a mano antes
  return { convertir, todos };
})();
if (typeof module !== 'undefined') module.exports = ESTRELLAS_COL;
// En la página: la colección para el motor común
if (typeof window !== 'undefined') window.COLECCION = {
  nombre: 'Estrellas', titulo: 'Estrellas de Eric Broug', pagina: 'estrellas.html', icono: 'estrellas-icono.svg', global: 'ESTRELLAS', clave: 'estrellas-v1', pref: 'estrellas-pref-v1', miniTinta: false, web: 'indalo-apps.github.io/mosaicos/estrellas.html',
  patrones: ESTRELLAS_COL.todos(),
  libros: {
    1: { boton: 'Estrellas sueltas', h2: 'Las siete estrellas', corto: 'Siete estrellas, de Bagdad a Fez, con regla y compás.', texto: 'Siete estrellas islámicas de Bagdad, El Cairo, Konya, Delhi, Damasco y Fez, paso a paso, con regla y compás. Del libro «Draw Islamic Geometric Star Patterns» de Eric Broug.' },
    2: { boton: 'Patrones en loseta', h2: 'Patrones en loseta', niveles: true, corto: 'Losetas que se repiten, en tres niveles, con regla y compás.', texto: 'Patrones de al-Ándalus, el Magreb, Sicilia, Egipto, Siria, Turquía, Irán, Irak, Afganistán, la India, Pakistán y los Emiratos en losetas que se repiten, paso a paso, con regla y compás, en tres niveles. Del libro «Islamic Geometric Patterns» de Eric Broug.' }
  },
  notaLista: (libro, lista) => libro === 2 && lista.length < 23 ? `<p class="muted mt">Del nivel 3 (difícil) están ${lista.filter(p => p.nivel === 3).length} de los once patrones del libro. Los demás llegarán en las próximas versiones.</p>` : '',
  piezaTxt: p => `Loseta ${p.pieza === 'cuadrado' ? 'cuadrada' : 'hexagonal'}`,
  fechaLista: p => p.fecha, fechaFicha: p => p.fecha, fechaObra: p => p.fecha,
  credito: p => `Estrellas (libro de Eric Broug${p.paginas ? ', págs. ' + p.paginas : ''})`,
  autor: null, radioDef: 5, dePieza: 'del libro', otroColor: false, rotulosAntes: true,
  consejos: libro => `<li><b>Qué necesitas:</b> compás, regla, lápiz, goma y un rotulador o lápiz de color para el dibujo final.</li>
        <li><b>Cada dibujo va en el orden del trabajo en papel:</b> eliges tu hoja, lo trazas paso a paso, lo teselas con papel vegetal (en las losetas), lo calcas al papel de acuarela, lo pintas y, si quieres, lo montas como obra.</li>
        <li><b>Líneas de lápiz y de rotulador:</b> primero se hacen las líneas de construcción, finas y a lápiz; luego se repasan con rotulador los tramos que forman el dibujo.</li>
        <li><b>Todo se hace uniendo cruces:</b> ninguna línea va «a ojo»; siempre va de un cruce a otro. Los cuadraditos marcan los cruces importantes y el círculo con punto, dónde pinchar el compás.</li>
        <li><b>Si no quieres dividir la circunferencia a mano,</b> imprime la plantilla del paso 1 desde «Calcar».</li>
        ${libro === 2 ? '<li><b>Las losetas se repiten:</b> cada patrón se dibuja en un cuadrado o un hexágono que, repetido, cubre una pared entera (salvo el rosetón de Chella, que va solo). En «Teselar» ves cómo se repite, su módulo y sus simetrías, y «Calcar» te da la plantilla del mosaico a la medida de tu hoja.</li>' : ''}`
};
