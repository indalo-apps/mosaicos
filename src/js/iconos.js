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
