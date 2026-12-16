// 5.5 · Números con coma en español. Los campos de medidas (input type="number" inputmode="decimal") enseñaban «4.6» mientras
// el resto de la app escribe «4,6 cm». Aquí se pasan a campos de texto con teclado decimal que muestran la coma, pero el código
// que los lee y los escribe sigue usando el punto: .value se lee con punto y, al poner un número, se enseña con coma.
// Vale para todo lo que se dibuje después (un MutationObserver mira los campos nuevos). En inglés no se toca nada.
(function () {
  const nativo = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  const esp = () => !/^en/i.test(document.documentElement.lang || 'es');
  function preparar(el) {
    if (el.dataset.coma || !esp()) return; el.dataset.coma = '1';
    const ini = nativo.get.call(el);
    el.type = 'text'; el.setAttribute('inputmode', 'decimal'); el.setAttribute('autocomplete', 'off'); el.setAttribute('spellcheck', 'false');
    Object.defineProperty(el, 'value', { configurable: true,
      get() { return nativo.get.call(this).replace(/\s/g, '').replace(',', '.'); },
      set(v) { nativo.set.call(this, v == null ? '' : String(v).replace('.', ',')); } });
    Object.defineProperty(el, 'valueAsNumber', { configurable: true, get() { const v = parseFloat(this.value); return isNaN(v) ? NaN : v; }, set(v) { this.value = v; } });
    el.value = ini;
  }
  const mirar = raiz => { if (!raiz || !raiz.querySelectorAll) return; if (raiz.matches && raiz.matches('input[type="number"][inputmode="decimal"]')) preparar(raiz); raiz.querySelectorAll('input[type="number"][inputmode="decimal"]').forEach(preparar); };
  const empezar = () => { mirar(document.body); new MutationObserver(L => L.forEach(m => m.addedNodes.forEach(mirar))).observe(document.body, { childList: true, subtree: true }); };
  if (document.body) empezar(); else document.addEventListener('DOMContentLoaded', empezar);
})();
