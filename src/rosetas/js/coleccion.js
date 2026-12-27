/* ===== Rosetas · la colección para el motor común (src/patrones) · © 2026 Carlos Moreno Otto =====
   Los «Tutorial Packs» de Samira Mian (PATRONES, en patrones.js), ya en el formato común de patrón. */
// 3.72 · Lazo (cinta entrelazada) en los patrones cuyo dibujo solo tiene cruces de dos líneas (vértices de grado 2 o 4 en el mosaico repetido)
const LAZO_ROSETAS = ['malaga', 'alhambra-barca', 'el-cairo', 'lisboa-rabat'];
PATRONES.forEach(p => { if (p.rep && !p.cintaTrazado && LAZO_ROSETAS.includes(p.id)) { let c; p.cintaTrazado = () => c || (c = CINTAS.deMosaico(p)); } });
window.COLECCION = {
  nombre: 'Rosetas', titulo: 'Rosetas de Samira Mian', pagina: 'rosetas.html', icono: 'rosetas-icono.svg', global: 'ROSETAS', clave: 'rosetas-v1', web: 'indalo-apps.github.io/mosaicos/rosetas.html',
  patrones: PATRONES, portada: (PATRONES[1] || PATRONES[0]).id,
  h2: 'Los patrones',
  corto: 'Diez mosaicos, de Málaga a Samarcanda: se dibuja una pieza y se repite.',
  texto: 'Diez mosaicos islámicos, de Málaga y la Alhambra a Samarcanda y El Cairo, paso a paso y con regla y compás, a partir de los «Tutorial Packs» de Samira Mian. Se dibuja una pieza y se repite.',
  piezaTxt: p => `Pieza: ${p.pieza}`,
  fechaLista: p => `pack de ${p.fecha}`, fechaFicha: p => p.fecha,
  credito: p => `Rosetas (Samira Mian, ${p.pack})`,
  autor: 'Samira Mian', dePieza: 'del pack', otroColor: true, rotulosAntes: false, miniTinta: false,
  consejos: () => `<li><b>Qué necesitas:</b> compás, regla, lápiz, goma y un rotulador o lápiz de color para el dibujo final.</li>
        <li><b>Cada patrón va en el orden del trabajo en papel:</b> eliges tu hoja, trazas la pieza paso a paso, la teselas con papel vegetal (ves cómo se repite), la calcas al papel de acuarela, la pintas y, si quieres, la montas como obra.</li>
        <li><b>Una pieza que se repite:</b> se dibuja una sola pieza (un hexágono, un cuadrado…) y se calca en papel vegetal para repetirla. Las líneas pasan de una pieza a la siguiente.</li>
        <li><b>Líneas de lápiz y de rotulador:</b> primero se hacen las líneas de construcción, finas y a lápiz; luego se repasan con rotulador los tramos que forman el dibujo.</li>
        <li><b>Todo se hace uniendo cruces:</b> ninguna línea va «a ojo»; siempre va de un cruce a otro. Los cuadraditos marcan los cruces importantes y el círculo con punto, dónde pinchar el compás.</li>
        <li><b>Para el mosaico entero,</b> «Calcar» te da una plantilla con la pieza repetida a la medida de tu hoja.</li>`
};
