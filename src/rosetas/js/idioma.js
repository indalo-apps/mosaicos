/* ===== Idioma (3.15): español o inglés, el mismo ajuste que en la portada de Mosaicos (laceria-pref-v1).
   «Automático» sigue al móvil (español, catalán, gallego y vasco → español). Los textos se traducen con src/patrones/ingles.js ===== */
const IDIOMA=(function(){let p='auto';try{p=(JSON.parse(localStorage.getItem('laceria-pref-v1')||'{}').idioma)||'auto';}catch(e){}
  if(p==='es'||p==='en')return p;const l=(navigator.languages&&navigator.languages[0])||navigator.language||'es';return /^(es|ca|gl|eu)\b/i.test(l)?'es':'en';})();
const EN=IDIOMA==='en',tr=(es,en)=>EN&&en!=null?en:es;
document.documentElement.lang=IDIOMA;
