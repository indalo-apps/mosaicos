/* ===== 3.15 · Inglés en Estrellas, Rosetas y los alicatados (motor común) =====
   La app se escribe en español; con el idioma en inglés, esto traduce lo que sale en pantalla (textos, aria-label,
   title, alt) y lo que va a los PDF, con el diccionario TEXTOS_EN (src/patrones/ingles-textos.js):
   1) texto exacto, con los números cambiados por #;
   2) plantillas con %s (p. ej. «Paso # de #: %s»), cuyo %s se traduce también;
   3) frase a frase, si el texto junta varias frases (los porqués).
   Lo que no está en el diccionario se queda en español. INGLES.faltan guarda lo que no encontró (para las pruebas). */
const INGLES = (function () {
  if (typeof EN === 'undefined' || !EN || typeof TEXTOS_EN === 'undefined') return null;
  const D = TEXTOS_EN, NUM = /\d+(?:[.,]\d+)?/g, faltan = new Set();
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const PL = Object.keys(D).filter(k => k.includes('%s')).map(k => {
    const orden = []; const re = esc(k).replace(/#|%s/g, m => { orden.push(m); return m === '#' ? '(\\d+(?:[.,]\\d+)?)' : '(.+?)'; });
    return { re: new RegExp('^' + re + '$'), orden, en: D[k] };
  });
  const decimal = n => n.replace(',', '.');
  function exacto(s) {
    const nums = []; const k = s.replace(NUM, m => { nums.push(m); return '#'; });
    const e = D[k]; if (e == null) return null;
    let i = 0; return e.replace(/#/g, () => i < nums.length ? decimal(nums[i++]) : '#');
  }
  function plantilla(s) {
    for (const p of PL) {
      const m = s.match(p.re); if (!m) continue;
      const nums = [], txt = []; p.orden.forEach((o, i) => (o === '#' ? nums : txt).push(m[i + 1]));
      const tt = txt.map(x => uno(x) || x);
      let a = 0, b = 0; return p.en.replace(/#|%s/g, o => o === '#' ? decimal(nums[a++] || '') : tt[b++] || '');
    }
    return null;
  }
  function frases(s) {
    const F = s.split(/(?<=[.!?:;])\s+(?=[¿¡«(A-ZÁÉÍÓÚÑ])/); if (F.length < 2) return null;
    let alguna = false; const o = F.map(f => { const e = exacto(f) || plantilla(f); if (e) alguna = true; return e || f; });
    return alguna ? o.join(' ') : null;
  }
  // Trozos separados por « · » (listas: «1. Marfil · 1 pieza distinta»)
  function trozos(s) {
    if (!s.includes(' · ') && !s.startsWith('· ')) return null;
    const P = s.split(/(\s*·\s*)/); let alguna = false;
    const o = P.map((x, i) => { if (i % 2 || !x.trim()) return x; const e = uno(x) || frases(x); if (e) alguna = true; return e || x; });
    return alguna ? o.join('') : null;
  }
  function uno(s) { return exacto(s) || plantilla(s); }
  // Un símbolo o emoji delante («📐 Cómo dividir…», «★ El objetivo») se deja tal cual y se traduce el resto
  const PREFIJO = /^([^\p{L}\p{N}¿¡«(\s]+\s*)(.*)$/su;
  function t(s) {
    const n = String(s).replace(/\s+/g, ' ').trim(); if (!n || !/[a-záéíóúñ]/i.test(n)) return null;
    let e = uno(n) || frases(n) || trozos(n);
    if (e == null) { const m = n.match(PREFIJO); if (m && m[2]) { const r = uno(m[2]) || frases(m[2]) || trozos(m[2]); if (r != null) e = m[1] + r; } }
    if (e == null && !/\b(the|and|of|with|your|from)\b/i.test(n) && /[¿¡]|\b(el|la|los|las|del|que|con|una?|por|para|y)\b/i.test(n)) faltan.add(n);
    return e;
  }
  const SALTAR = /^(SCRIPT|STYLE|TEXTAREA|CODE)$/;
  // 5.2 · En inglés, las comillas «…» pasan a “…” (también en lo que ya venía en inglés o no está en el diccionario)
  const comillas = s => s.replace(/«/g, '“').replace(/»/g, '”');
  function nodo(n) {
    if (n.nodeType === 3) { const p = n.parentNode; if (!p || SALTAR.test(p.nodeName) || (p.getAttribute && p.getAttribute('translate') === 'no')) return;   /* 3.24: lo que escribe el usuario (translate="no") no se traduce */ const v = n.nodeValue, e = t(v); if (e != null && e !== v.trim()) n.nodeValue = v.match(/^\s*/)[0] + comillas(e) + v.match(/\s*$/)[0]; else if (/[«»]/.test(v)) n.nodeValue = comillas(v); return; }
    if (n.nodeType !== 1 || SALTAR.test(n.nodeName) || n.getAttribute('translate') === 'no') return;
    for (const a of ['aria-label', 'title', 'placeholder', 'alt', 'aria-valuetext']) { const v = n.getAttribute(a); if (v) { const e = t(v); if (e != null && e !== v) n.setAttribute(a, comillas(e)); else if (/[«»]/.test(v)) n.setAttribute(a, comillas(v)); } }
    for (let c = n.firstChild; c; c = c.nextSibling) nodo(c);
  }
  let ocupado = false;
  const obs = new MutationObserver(L => {
    if (ocupado) return; ocupado = true;
    try {
      for (const m of L) {
        if (m.type === 'childList') m.addedNodes.forEach(nodo);
        else if (m.type === 'characterData') nodo(m.target);
        else if (m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName); if (v) { const e = t(v); if (e != null && e !== v) m.target.setAttribute(m.attributeName, comillas(e)); else if (/[«»]/.test(v)) m.target.setAttribute(m.attributeName, comillas(v)); } }
      }
      const ti = t(document.title); if (ti) document.title = comillas(ti);
    } finally { ocupado = false; }
  });
  function empezar() { nodo(document.body); const ti = t(document.title); if (ti) document.title = ti; obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'title', 'placeholder', 'alt', 'aria-valuetext'] }); }
  if (document.body) empezar(); else addEventListener('DOMContentLoaded', empezar);
  return { t: s => t(s) || s, faltan };
})();
