/* Mosaicos · comun/inicio.js · © 2026 Carlos Moreno Otto. Se construye desde src/ (patrones/ingles.js, js/iconos.js, js/fotos.js, dibujo/geometria.js, patrones/cintas.js): no se edita a mano. */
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
// ---------- Iconos (v2.7; 3.10: en las cuatro páginas y con más iconos): iconos de trazo propios en vez de emojis en botones y títulos ----------
// Los textos siguen escritos con su emoji (así se traducen igual); al pintarse, el emoji del principio
// se cambia por un icono dibujado, del mismo grosor que el resto de la app y que no cambia de un móvil a otro.
(function(){
const P={
  lapiz:'<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  imagen:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
  paleta:'<path d="M12 3a9 9 0 1 0 0 18c1.3 0 2-1 1.6-2.1-.5-1.3.3-2.4 1.7-2.4H18a3 3 0 0 0 3-3C21 7.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
  compas:'<circle cx="12" cy="4" r="1.6"/><path d="M11.2 5.5L7 18M12.8 5.5L17 18"/><path d="M4 15.5c2.2 2.6 5 4 8 4s5.8-1.4 8-4"/>',
  cuadricula:'<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16"/>',
  documento:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  descargar:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  instalar:'<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M12 7v7M9.5 11.5L12 14l2.5-2.5"/>',
  movil:'<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
  libro:'<path d="M4 5.5c2.5-1 5.5-1 8 .5 2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13.5"/>',
  deshacer:'<path d="M9 7L4 11l5 4"/><path d="M4 11h10a5 5 0 0 1 0 10h-3"/>',
  carrito:'<path d="M3 4h2.5l2 11h10.5l2-8H6.5"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  marcapaginas:'<path d="M7 3h10v18l-5-4-5 4z"/>',
  tijeras:'<circle cx="6" cy="7" r="2.6"/><circle cx="6" cy="17" r="2.6"/><path d="M8.2 8.5L20 17M8.2 15.5L20 7"/>',
  actualizar:'<path d="M20 11a8 8 0 0 0-14.3-4.6L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.6L20 16"/><path d="M20 20v-4h-4"/>',
  copiar:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  imprimir:'<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  mezclar:'<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4"/><path d="M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  hecho:'<path d="M5 12.5l4.5 4.5L19 7"/>',
  cerrar:'<path d="M6 6l12 12M18 6L6 18"/>',
  correo:'<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  candado:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  regla:'<path d="M3 15.5L15.5 3l5.5 5.5L8.5 21z"/><path d="M7 11.5l2 2M9.5 9l1.5 1.5M12 6.5l2 2M14.5 4l1.5 1.5"/>',
  lugar:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  pasos:'<path d="M10 6h10M10 12h10M10 18h10"/><circle cx="5" cy="6" r="1.3"/><circle cx="5" cy="12" r="1.3"/><circle cx="5" cy="18" r="1.3"/>',
  piezas:'<path d="M12 2.5l2.2 5.3 5.3 2.2-5.3 2.2L12 17.5l-2.2-5.3L4.5 10l5.3-2.2z" transform="translate(0 2)"/>',
  repetir:'<path d="M19 12a7 7 0 1 1-2.1-5"/><path d="M19 4v4h-4"/>',
  reiniciar:'<path d="M5 12a7 7 0 1 0 2.1-5"/><path d="M5 4v4h4"/>',
  puzle:'<path d="M5 8h3.5a2 2 0 1 1 4 0H16v3.5a2 2 0 1 1 0 4V19H5v-3.5a2 2 0 1 0 0-4z"/>',
  matraz:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',
  idea:'<path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  edificio:'<path d="M3 9l9-5 9 5M5 9.5V18M9.5 9.5V18M14.5 9.5V18M19 9.5V18M3 20.5h18"/>',
  dado:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8.5" cy="8.5" r="1.1"/><circle cx="12" cy="12" r="1.1"/><circle cx="15.5" cy="15.5" r="1.1"/>',
  llave:'<path d="M14.5 3.5a5 5 0 0 0-4.6 6.9L3.5 16.8v3.7h3.7l6.4-6.4a5 5 0 0 0 6.9-4.6l-3 1.5-2.5-2.5z"/>',
  aviso:'<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.2v.3"/>',
  lupa:'<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>',
  camara:'<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  diana:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6"/>',
  enlace:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  brujula:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  casa:'<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  contraste:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>',
  estrella:'<path d="M12 3l2.3 5.6 6 .5-4.6 3.9 1.4 5.9L12 15.8 6.9 18.9l1.4-5.9L3.7 9.1l6-.5z"/>',
  roseta:'<path d="M12 2.5l2.3 4 4.4-1.2-1.2 4.4 4 2.3-4 2.3 1.2 4.4-4.4-1.2-2.3 4-2.3-4-4.4 1.2 1.2-4.4-4-2.3 4-2.3-1.2-4.4 4.4 1.2z"/>',
  rombo:'<path d="M12 3l7.5 9-7.5 9-7.5-9z"/>',
  triangulo:'<path d="M12 4l9 15.5H3z"/>',
  hexagono:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/>',
  rectangulo:'<rect x="3" y="7" width="18" height="10" rx="1"/>',
  espejo:'<path d="M12 3v18" stroke-dasharray="2 2.2"/><path d="M9 7.5L4.5 12 9 16.5zM15 7.5l4.5 4.5-4.5 4.5z"/>',
  play:'<path d="M8 5l11 7-11 7z"/>',
  muro:'<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 9.7h18M3 14.3h18M9 5v4.7M15 5v4.7M12 9.7v4.6M8 14.3V19M16 14.3V19"/>',
  carpeta:'<path d="M3 6h6l2 2.2h10V19H3z"/>',
  ojo:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  lazo:'<path d="M12 12c-2.5-3.5-8-3.5-8 0s5.5 3.5 8 0 8-3.5 8 0-5.5 3.5-8 0z"/>',
  mas:'<path d="M12 5v14M5 12h14"/>',
  etiqueta:'<path d="M3.5 12V3.5H12l8.5 8.5-8.5 8.5z"/><circle cx="7.8" cy="7.8" r="1.3"/>',
  globo:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  ajustes:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  pantalla:'<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/>',
  guardar:'<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
  lista:'<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  balanza:'<path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7l-2.5 6a2.5 2.5 0 0 0 5 0zM19 7l-2.5 6a2.5 2.5 0 0 0 5 0z"/>',
  altavoz:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  tarjeta:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 14.5h4"/>',
  reloj:'<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4.2l2.6 1.6M9.5 2.8h5"/>',
  pausa:'<path d="M9 6v12M15 6v12"/>',
  abierto:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>'};
const M={'🔖':'marcapaginas','🖊':'lapiz','✏':'lapiz','🖼':'imagen','🎨':'paleta','📐':'compas','▦':'cuadricula','📄':'documento','⬇':'descargar','📲':'instalar',
  '📱':'movil','📖':'libro','↶':'deshacer','🛒':'carrito','✂':'tijeras','🔄':'actualizar','📋':'copiar','🖨':'imprimir','🔀':'mezclar',
  '✓':'hecho','★':'estrella','📏':'regla','✉':'correo','🔒':'candado','✕':'cerrar','↻':'repetir','↺':'reiniciar',
  '🧩':'puzle','🧪':'matraz','💡':'idea','🏛':'edificio','🕌':'edificio','🎲':'dado','🔧':'llave','🛠':'llave','🩹':'llave','⚠':'aviso',
  '📷':'camara','🎯':'diana','🔍':'lupa','🔗':'enlace','🧭':'brujula','🏠':'casa','🔆':'contraste','🌗':'contraste','◐':'contraste','⭐':'estrella','✨':'estrella',
  '🌸':'roseta','🔷':'rombo','◇':'rombo','🔺':'triangulo','△':'triangulo','⬡':'hexagono','▭':'rectangulo','◻':'rectangulo','🔲':'cuadricula','🪞':'espejo',
  '▶':'play','🧱':'muro','🗂':'carpeta','📂':'carpeta','👁':'ojo','🪢':'lazo','🧵':'lazo','✚':'mas','🏷':'etiqueta','🌍':'globo',
  '🗣':'globo','🔤':'globo','🔠':'globo','⚙':'ajustes','🖥':'pantalla','📚':'libro','📘':'libro','🖌':'lapiz','🖋':'lapiz','✒':'lapiz',
  '✍':'lapiz','🔁':'repetir','🌀':'repetir','📍':'lugar','📌':'lugar','✔':'hecho','✅':'hecho','✗':'cerrar','🧾':'documento','🪜':'pasos','🔢':'pasos','💾':'guardar','☰':'lista','🔓':'abierto',
  '📔':'libro','⚖':'balanza','🔊':'altavoz','💳':'tarjeta','⏱':'reloj','⏲':'reloj','⏸':'pausa','🎨':'paleta'};   // 6.3: los que aún salían como emoji
const RE=new RegExp('^(\\s*)('+Object.keys(M).join('|')+')\\uFE0F?\\s*','u');
window.icono=(n,cl='ic')=>`<svg class="${cl}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[n]}</svg>`;
const SEL='button,h2,h3,summary,a.btn,a.btn-enlace,label.btn,legend,li,.pal-est,[role=tab],p,label>span,.pincel-en,b'; // 6.3: también párrafos, el texto de las etiquetas-botón («📷 Añadir una foto»), el pincel de cada color y las negritas // 3.95: también los enlaces con forma de botón y las pestañas
function poner(el){const t=[...el.childNodes].find(n=>n.nodeType===3&&n.nodeValue.trim());if(!t)return;
  const m=t.nodeValue.match(RE);if(m&&/[✓✗✔✕✅]/.test(m[2])&&el.matches('p,b,label>span,.pincel-en'))return;/* 6.3: en un texto, ✓ y ✗ son parte de lo que se dice (acierto o fallo) */if(!m||t.previousSibling&&t.previousSibling.nodeType===1&&t.previousSibling.matches('svg.ic'))return;
  t.nodeValue=t.nodeValue.slice(m[0].length);const tmp=document.createElement('span');tmp.innerHTML=icono(M[m[2]],t.nodeValue.trim()?'ic':'ic solo');el.insertBefore(tmp.firstChild,t);}
function todo(){document.querySelectorAll(SEL).forEach(poner);}
let pend=false;
new MutationObserver(()=>{if(pend)return;pend=true;queueMicrotask(()=>{pend=false;todo();});}).observe(document.body,{childList:true,characterData:true,subtree:true});
todo();
})();
/* ===== 3.14 · Fotos de tu papel por etapas (se guardan solo en este dispositivo, en IndexedDB) =====
   FOTOS.guardar(file, { pag, id, nombre, etapa }) → Promise   (la foto se reduce a 1280 px de lado, JPEG)
   FOTOS.lista({ pag, id }) → Promise<[{ k, pag, id, nombre, etapa, t, blob }]>   (sin filtro: todas)
   FOTOS.borrar(k) → Promise
   FOTOS.tarjeta(o) → html de la tarjeta «Tu dibujo en fotos»; FOTOS.enlazar(o, el) le pone los botones */
const FOTOS = (function () {
  const BD = 'mosaicos-fotos', TABLA = 'fotos';
  let bd = null;
  const abrir = () => bd || (bd = new Promise((ok, mal) => {
    try { const r = indexedDB.open(BD, 1); r.onupgradeneeded = () => r.result.createObjectStore(TABLA, { keyPath: 'k' }); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); } catch (e) { mal(e); }
  }));
  const tx = (modo, f) => abrir().then(db => new Promise((ok, mal) => { const t = db.transaction(TABLA, modo), s = t.objectStore(TABLA), r = f(s); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => mal(t.error || new Error('Transacción cancelada')); }));
  function reducir(file) {
    return new Promise((ok, mal) => {
      const u = URL.createObjectURL(file), im = new Image();
      im.onload = () => { const k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => b ? ok(b) : mal(new Error('sin imagen')), 'image/jpeg', 0.82); };
      im.onerror = () => { URL.revokeObjectURL(u); mal(new Error('no es una imagen')); }; im.src = u;
    });
  }
  async function guardar(file, m) { const blob = await reducir(file), t = Date.now(); const reg = Object.assign({ k: m.pag + '|' + m.id + '|' + t, t, blob }, m); await tx('readwrite', s => s.put(reg)); return reg; }
  const lista = (f, estricta = false) => { const p = tx('readonly', s => s.getAll()).then(L => (L || []).filter(x => (!f || ((!f.pag || x.pag === f.pag) && (!f.id || x.id === f.id)))).sort((a, b) => a.t - b.t)); return estricta ? p : p.catch(() => []); };
  const borrar = k => tx('readwrite', s => s.delete(k));
  const sustituir = fotos => tx('readwrite', s => { s.clear(); fotos.forEach(x => s.put(x)); });
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ETQ = { proyecto: 'Empezar', trazar: 'Trazar', trazado: 'Trazar', teselar: 'Trazar', papel: 'Calcar', imprimir: 'Calcar', colorear: 'Pintar', obra: 'Terminar' };
  const fecha = t => new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  const V8 = () => document.documentElement.classList.contains('v8');   // 8.1 · con las pantallas sencillas son «pasos» y el tercero es «Pasar al papel»
  const tarjeta = o => `<section class="tarj fotos-tarj" id="fotos-tarj"><h2 style="margin-top:0">📷 Tu dibujo en fotos</h2>
    <p class="muted" style="margin-top:0">Haz una foto de tu papel al acabar cada ${V8() ? 'paso' : 'etapa'} y verás cómo avanza. Se guardan solo en este dispositivo; las ves también en «Mis dibujos».</p>
    <label class="fila foto-et-f" for="foto-et"><span>${V8() ? '¿De qué paso es la foto?' : '¿De qué etapa es la foto?'}</span> <select id="foto-et">${[['trazar', 'Trazar'], ['papel', V8() ? 'Pasar al papel' : 'Calcar'], ['colorear', 'Pintar'], ['obra', V8() ? 'Terminado' : 'Terminar']].map(([k, n]) => `<option value="${k}"${k === 'obra' ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    <label class="btn-foto"><input type="file" accept="image/*" id="foto-in"> <span>📷 Añadir una foto</span></label>
    <p class="muted" id="foto-msg" role="status" aria-live="polite" style="margin:6px 0 0"></p>
    <ul class="fotos" id="fotos-lista"></ul></section>`;
  async function pintar(o, ul, msg) {
    const L = await lista({ pag: o.pag, id: o.id });
    ul.querySelectorAll('img').forEach(i => URL.revokeObjectURL(i.src));
    ul.innerHTML = L.map(x => `<li><figure><img src="${URL.createObjectURL(x.blob)}" alt="Foto de ${esc(ETQ[x.etapa] || x.etapa)}, ${esc(fecha(x.t))}"><figcaption>${esc(ETQ[x.etapa] || x.etapa)} · ${esc(fecha(x.t))}</figcaption></figure><button data-k="${esc(x.k)}" aria-label="Borrar la foto de ${esc(ETQ[x.etapa] || x.etapa)}, ${esc(fecha(x.t))}">Borrar</button></li>`).join('');
    ul.hidden = !L.length; if (msg && !msg.textContent) msg.textContent = L.length ? `${L.length} ${L.length === 1 ? 'foto' : 'fotos'} de este dibujo.` : '';
  }
  function enlazar(o, raiz) {
    const inp = raiz.querySelector('#foto-in'), ul = raiz.querySelector('#fotos-lista'), msg = raiz.querySelector('#foto-msg'); if (!inp) return;
    if (typeof indexedDB === 'undefined') { raiz.querySelector('#fotos-tarj').hidden = true; return; }
    inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; msg.textContent = 'Guardando…';
      const se = raiz.querySelector('#foto-et'); try { await guardar(f, { pag: o.pag, id: o.id, nombre: o.nombre, etapa: se ? se.value : o.etapa }); msg.textContent = 'Foto guardada.'; } catch (e) { msg.textContent = 'No se ha podido guardar la foto.'; }
      inp.value = ''; pintar(o, ul, null); };
    ul.onclick = async e => { const b = e.target.closest('[data-k]'); if (!b || !confirm(tr('¿Borrar esta foto? No se puede deshacer.', 'Delete this photo? This cannot be undone.'))) return; try { await borrar(b.dataset.k); msg.textContent = tr('Foto borrada.', 'Photo deleted.'); pintar(o, ul, null); } catch (e) { msg.textContent = tr('No se ha podido borrar la foto.', 'The photo could not be deleted.'); } };
    pintar(o, ul, msg);
  }
  return { guardar, lista, borrar, sustituir, restaurar: reg => tx('readwrite', s => s.put(reg)), tarjeta, enlazar, ETQ, fecha };
})();
/* ===== Kit de dibujo · geometría con regla y compás (© 2026 Carlos Moreno Otto) =====
   Todo se calcula con regla y compás: cada punto es el corte de dos líneas o de una línea y una circunferencia,
   como en los libros y los packs que siguen las apps. Coordenadas matemáticas (y hacia arriba), circunferencia de partida de radio 1.
   Sirve en la página y en node (pruebas).                                                                        */
const GEO = (function () {
  const R = Math.PI / 180, EPS = 1e-9;
  const P = (x, y) => ({ x, y });
  const pol = (r, a) => P(r * Math.cos(a * R), r * Math.sin(a * R));
  const cp = a => pol(1, a);                       // punto de la circunferencia de partida
  const sub = (a, b) => P(a.x - b.x, a.y - b.y), add = (a, b) => P(a.x + b.x, a.y + b.y), mul = (a, k) => P(a.x * k, a.y * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y, crs = (a, b) => a.x * b.y - a.y * b.x;
  const len = a => Math.hypot(a.x, a.y), dist = (a, b) => len(sub(a, b));
  const rotP = (p, a) => { const c = Math.cos(a * R), s = Math.sin(a * R); return P(p.x * c - p.y * s, p.x * s + p.y * c); };
  const espP = (p, a) => { const c = Math.cos(2 * a * R), s = Math.sin(2 * a * R); return P(p.x * c + p.y * s, p.x * s - p.y * c); }; // espejo en la recta por el centro de ángulo a
  // Elementos: segmento {t:'l',a,b}, circunferencia {t:'c',c,r}, poligonal {t:'p',v:[…],z:cerrada}
  const seg = (a, b) => ({ t: 'l', a, b });
  const circ = (c, r) => ({ t: 'c', c, r });
  const poli = (v, z) => ({ t: 'p', v, z: !!z });
  const mapE = (e, f) => e.t === 'l' ? seg(f(e.a), f(e.b)) : e.t === 'c' ? circ(f(e.c), e.r) : poli(e.v.map(f), e.z);
  // Arco de circunferencia {t:'k', c, r, a1, a2}: de a1 a a2 (grados, en sentido contrario a las agujas del reloj)
  const arco = (c, r, a1, a2) => ({ t: 'k', c, r, a1, a2 });
  // Marca corta del compás: arco de centro c y radio r alrededor del punto q (±h grados)
  const marca = (c, r, q, h) => { const a = Math.atan2(q.y - c.y, q.x - c.x) / R; h = h || 14; return arco(c, r, a - h, a + h); };
  // Rótulo (una letra junto a un punto): {t:'x', p, s, d} con d = dirección hacia donde se aparta el texto
  const rotulo = (p, s, d) => ({ t: 'x', p, s, d: d === undefined ? Math.atan2(p.y, p.x) / R : d });
  const rotE = (e, a) => !e.t ? rotP(e, a) : e.t === 'x' ? rotulo(rotP(e.p, a), e.s, e.d + a) : e.t === 'k' ? arco(rotP(e.c, a), e.r, e.a1 + a, e.a2 + a) : mapE(e, p => rotP(p, a));
  const espE = (e, a) => mapE(e, p => espP(p, a));
  const giros = (els, n, paso, desde) => { const o = []; for (let k = desde || 0; k < n; k++) for (const e of [].concat(els)) o.push(rotE(e, k * paso)); return o; };
  // Recta por el punto p con dirección d (grados), a una distancia «off» del centro (normal = d+90)
  const recta = (d, off, L) => { L = L || 1.2; const n = pol(off, d + 90), u = pol(L, d); return seg(add(n, mul(u, -1)), add(n, u)); };
  // Corte de dos rectas (infinitas)
  function X(l1, l2) {
    const r = sub(l1.b, l1.a), s = sub(l2.b, l2.a), d = crs(r, s);
    if (Math.abs(d) < EPS) throw new Error('rectas paralelas');
    const t = crs(sub(l2.a, l1.a), s) / d; return add(l1.a, mul(r, t));
  }
  // Cortes de una recta con una circunferencia
  function XC(l, c) {
    const d = sub(l.b, l.a), f = sub(l.a, c.c), A = dot(d, d), B = 2 * dot(f, d), C = dot(f, f) - c.r * c.r, D = B * B - 4 * A * C;
    if (D < -EPS) return []; const q = Math.sqrt(Math.max(0, D));
    return [(-B - q) / (2 * A), (-B + q) / (2 * A)].map(t => add(l.a, mul(d, t)));
  }
  // Cortes de dos circunferencias
  function CC(c1, c2) {
    const d = dist(c1.c, c2.c), a = (c1.r * c1.r - c2.r * c2.r + d * d) / (2 * d), h = Math.sqrt(Math.max(0, c1.r * c1.r - a * a));
    const m = add(c1.c, mul(sub(c2.c, c1.c), a / d)), u = mul(P(-(c2.c.y - c1.c.y), c2.c.x - c1.c.x), h / d);
    return [add(m, u), sub(m, u)];
  }
  const cerca = (pts, q) => pts.reduce((m, p) => dist(p, q) < dist(m, q) ? p : m);
  // Desde p en la dirección u, el primer corte con alguno de los segmentos (t > 0)
  function rayo(p, u, segs) {
    let mejor = null;
    for (const s of segs) {
      const r = sub(s.b, s.a), d = crs(u, r); if (Math.abs(d) < EPS) continue;
      const w = sub(s.a, p), t = crs(w, r) / d, v = crs(w, u) / d;
      if (t > 1e-7 && v > -1e-9 && v < 1 + 1e-9 && (!mejor || t < mejor.t)) mejor = { t, q: add(p, mul(u, t)) };
    }
    return mejor && mejor.q;
  }
  // De todos los cruces entre los segmentos de A y los de B, el más cercano al punto aproximado q
  // (q solo sirve para elegir el cruce que señala el libro; el punto que se devuelve es exacto)
  function cruce(A, B, q) {
    let mejor = null;
    const enS = (s, p) => { const r = sub(s.b, s.a), t = dot(sub(p, s.a), r) / dot(r, r); return t > -1e-7 && t < 1 + 1e-7; };
    for (const a of A) for (const b of B) {
      let p; if (a.t === 'c' && b.t === 'c') { for (const x of CC(a, b)) if (!mejor || dist(x, q) < dist(mejor, q)) mejor = x; continue; }
      if (a.t === 'c' || b.t === 'c') { const c = a.t === 'c' ? a : b, l = a.t === 'c' ? b : a; for (const x of XC(l, c)) if (enS(l, x) && (!mejor || dist(x, q) < dist(mejor, q))) mejor = x; continue; }
      try { p = X(a, b); } catch (e) { continue; }
      if (enS(a, p) && enS(b, p) && (!mejor || dist(p, q) < dist(mejor, q))) mejor = p;
    }
    if (!mejor || dist(mejor, q) > 0.05) throw new Error('No encuentro el cruce cerca de ' + q.x.toFixed(3) + ',' + q.y.toFixed(3));
    return mejor;
  }
  // Diámetros de la división en n partes (con un poco de salida fuera de la circunferencia)
  const diametros = (n, a0) => { const o = []; for (let k = 0; k < n / 2; k++) { const a = a0 + k * 360 / n; o.push(seg(pol(1.1, a), pol(1.1, a + 180))); } return o; };
  const cadena = (pts, z) => { const o = []; for (let i = 0; i < pts.length - (z ? 0 : 1); i++) o.push(seg(pts[i], pts[(i + 1) % pts.length])); return o; };

  return { R, P, pol, cp, sub, add, mul, dot, crs, len, dist, rotP, espP, seg, circ, poli, rotE, espE, mapE, arco, marca, rotulo, giros, recta, X, XC, CC, cerca, rayo, cruce, diametros, cadena };
})();
if (typeof module !== 'undefined') module.exports = GEO;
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
