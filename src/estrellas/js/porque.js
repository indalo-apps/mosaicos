/* ===== Estrellas · por qué se hace así cada paso (3.10) · © 2026 Carlos Moreno Otto =====
   Un porqué propio de cada paso, según lo que hace: dividir la circunferencia, una estrella, un polígono, paralelas,
   el compás, líneas por cruces, repasar, girar o repetir. Usa los números y las figuras del propio paso.
   Si un paso no encaja en ninguno, queda el porqué general del motor (porqueDe en src/patrones/app.js). */
const PORQUE_EST = (function () {
  const NUM = { dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, dieciséis: 16, dieciseis: 16, veinticuatro: 24 };
  const POL = ['triángulo', 'cuadrado', 'pentágono', 'hexágono', 'heptágono', 'octógono', 'decágono', 'dodecágono'];
  const num = w => NUM[String(w).toLowerCase()] || +w || 0;
  function deUnPaso(t, pat, i, antes) {
    const T = t.toLowerCase(), tinta = !!(pat.pasos[i].tinta && pat.pasos[i].tinta.length), compas = !!(pat.pasos[i].compas && pat.pasos[i].compas.length);
    const loseta = !!pat.rep, borde = /lado a lado|hasta el borde|al borde|los bordes|de un lado al/.test(T);
    if (/^la loseta está terminada/.test(T)) return 'Las líneas llegan a los cuatro bordes en los mismos sitios a un lado y al otro: por eso, al poner otra loseta al lado, el dibujo sigue de una a otra sin cortes.';
    if (/^el dibujo está terminado/.test(T)) return '';
    let m = T.match(/divídela en (\w+) partes/);
    if (m) {
      const n = num(m[1]), dentro = /cuadrado y, dentro, una circunferencia/.test(T);
      return (dentro ? 'La circunferencia toca los cuatro lados justo en su punto medio: lo que se dibuje dentro llegará a los bordes en sitios simétricos y casará con la loseta de al lado. ' : '')
        + `Se divide en ${n} porque todas las direcciones del dibujo salen de esas ${n} divisiones: cada punta, lado o brazo arranca en una, así que todas salen iguales sin medir ningún ángulo.`
        + (/vertical|horizontal/.test(T) ? ' La línea vertical u horizontal fija cómo queda colocada la figura en el papel.' : '');
    }
    if (tinta) {
      if (/^ya están todas las líneas/.test(T)) return 'Hasta aquí todo era lápiz: un andamio. Ahora se elige qué tramos forman el dibujo. Empezar por un tramo marcado, de cruce a cruce, evita pasarse de largo y tener que borrar tinta.';
      if (/repite|veces más|vez más|girad|gira el papel|una en cada|en cada \w+ parte|haz lo mismo|iguales pero|las otras|los otros|el resto/.test(T)) return 'El dibujo es igual en cada parte alrededor del centro: lo que acabas de repasar se repite girado. Girar el papel en lugar de la regla ayuda a que todas las partes salgan iguales.';
      if (/entrelaza|por encima|por debajo|hueco/.test(T)) return 'Los huecos son los cruces donde esta línea pasa por debajo de otra: dejarlos en blanco hace que las cintas parezcan entrelazadas, por encima y por debajo, alternando.';
      return 'Se repasa de cruce a cruce lo que forma esta parte del dibujo. Las demás líneas de lápiz quedan como andamio: no se repasan.';
    }
    if (compas || /compás|pincha/.test(T)) return 'La abertura del compás se toma de dos puntos del propio dibujo, así que la circunferencia pasa justo por donde hace falta sea cual sea el tamaño del papel. Donde corte a las líneas que ya hay saldrán los cruces del paso siguiente.';
    if (/^el rosetón está terminado/.test(T)) return '';
    m = T.match(/estrella de (\w+) puntas/);
    if (m && /otra|quedan libres|igual/.test(T)) return `La segunda estrella de ${num(m[1])} puntas es la primera girada: entre las dos usan todas las divisiones, y sus cruces dejan marcados los puntos del resto del dibujo.`;
    if (m && /salt|de (\w+) en (\w+)|une/.test(T)) {
      const n = num(m[1]);
      return `Unir los puntos de la circunferencia saltándose siempre los mismos da una estrella de ${n} puntas regular: todas las puntas salen iguales porque las divisiones lo son. Sus cruces son los puntos de apoyo de los pasos siguientes.`;
    }
    if (/paralel/.test(T)) return 'Las parejas de paralelas marcan el ancho de las cintas o de los brazos. Salen todas iguales porque cada línea pasa por cruces que el dibujo ya tiene colocados en su sitio.';
    if (/uve/.test(T)) return 'Las dos líneas de la uve salen de una punta y pasan por cruces ya dibujados: así su ángulo sale exacto sin transportador, y es el mismo en todas las puntas.';
    const cab = T.split(/[:.,;]/)[0].slice(0, 60), pol = /^(vuelve al lápiz y )?(a lápiz, )?(dibuja|traza)/.test(cab) && !/líneas|parejas/.test(cab) ? POL.find(p => cab.includes(p)) : null;
    const varios = pol && /\b(dos|tres|cuatro|otros|otras)\b/.test(cab), pl = varios ? pol + 's' : pol;
    if (pol && /más pequeñ|encajan|dentro de los|dentro del/.test(cab)) return `${varios ? `Los ${pl} pequeños se apoyan` : `El ${pol} pequeño se apoya`} en cruces de las figuras anteriores: así ${varios ? 'salen' : 'sale'} del tamaño justo sin medir, y sus lados dan los cruces que faltaban.`;
    if (pol && /otro|otra|otros|otras|quedan libres|girad|más/.test(cab)) return `${varios ? `Los nuevos ${pl} son los anteriores, girados` : `El nuevo ${pol} es el anterior, girado`}: juntos reparten la figura por igual alrededor del centro, y donde se cortan aparecen las puntas y los cruces que guían el resto del dibujo.`;
    if (pol) return `${varios ? `Los ${pl} salen` : `El ${pol} sale`} de unir divisiones de la circunferencia, así que ${varios ? 'son regulares y están' : 'es regular y está'} bien centrado${varios ? 's' : ''}. Sus lados, al cortarse con las líneas que ya hay, dejan los cruces que guían lo que viene después.`;
    if (/diagonal/.test(T)) return 'Las diagonales pasan por el centro y por las esquinas: dan las direcciones a 45° sin medir ningún ángulo, y sus cruces con la circunferencia son puntos de partida.' + (borde ? ' Al llegar al borde, la loseta casa con la de al lado.' : '');
    if (/repite lo mismo|haz lo mismo|últimas|últimos|girad/.test(T)) return 'Es lo mismo que en el paso anterior, girado o más pequeño: la figura se construye repitiendo una regla sencilla, y cada repetición deja los cruces de la siguiente.';
    if (/borra/.test(T)) return 'Se borran las líneas de lápiz que ya no van a servir, para que no se confundan con las del dibujo en los pasos siguientes.';
    if (/línea|líneas|une los cruces|usa los cruces/.test(T)) {
      const n = (T.match(/(\w+) (?:parejas de )?líneas/) || [])[1];
      return `${n && num(n) ? `Cada una de las ${num(n)} líneas` : 'Cada línea'} queda fijada por dos cruces que ya están dibujados: no hay que medir ninguna distancia ni ningún ángulo.`
        + (borde ? (loseta ? ' Va de borde a borde para que, al repetir la loseta, siga en la de al lado sin cortes.' : ' Se prolonga hasta el borde para que los cruces nuevos queden dentro del dibujo.') : ' Los cruces nuevos que deja servirán para los pasos siguientes.');
    }
    if (/circunferencia/.test(T)) return 'La circunferencia reparte los puntos a la misma distancia del centro: por eso la figura que salga de ella será regular.';
    return null;
  }
  // Pone el porqué a los pasos que no lo tienen escrito a mano
  function poner(pat) {
    pat.pasos.forEach((p, i) => { if (p.porque || p.rep) return; const t = deUnPaso(p.txt || '', pat, i); if (t) p.porque = t; });
    return pat;
  }
  return { poner, deUnPaso };
})();
if (typeof module !== 'undefined') module.exports = PORQUE_EST;
