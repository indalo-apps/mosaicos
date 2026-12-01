/* ===== Ajustes, novedades y actualización automática (Guía común de indalo-apps) ===== */
(function(){
  const q=s=>document.querySelector(s);
  const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
  const VERSION=(q('meta[name="app-version"]')||{}).content||'dev';
  const NOVEDADES=[
    ["3.11",["🖌️ Pintar: tandas de pintura. Color a color, de claro a oscuro, y en cada tanda ninguna pieza toca a otra; al tocar una tanda, el dibujo enseña solo sus piezas","🔢 Calcar: plantilla «Numerada para pintar», con las líneas en gris claro, el número del color en cada pieza y la leyenda (con los nombres de las pinturas si eliges una marca de acuarela)","🏛️ Alcázar y Alhambra: teselar con papel cebolla, pasar al papel de acuarela y consejos para pintar"]],
    ["3.10",["📐 Las etapas van en el orden del trabajo en papel: Tu papel, Trazar, Teselar, Calcar y Pintar. Primero eliges la hoja de acuarela y el tamaño de la pieza; al final se pinta","🧻 Teselar: cómo teselar en el papel calcando con papel cebolla, pieza a pieza desde el centro","✏️ Calcar: las medidas y las plantillas, y tres maneras de pasar el dibujo al papel de acuarela (grafito por detrás, papel de transferencia o a contraluz)","🖌️ Pintar (antes Colorear): consejos para pintar con acuarela. En el Alcázar y la Alhambra, Calcar va ya antes que Pintar"]],
    ["3.9",["🎨 Un solo aspecto en toda la app: la misma cabecera, las mismas etapas (siempre enteras a la vista) y las mismas tarjetas en el Alcázar, la Alhambra, Estrellas y Rosetas","🖼 Miniaturas rellenas en claro y oscuro en Estrellas y Rosetas, y con los colores de su zócalo en los alicatados: el patrón se reconoce por la claridad, no solo por el color","🏠 Portada: las cuatro colecciones en cuadrícula de 2 × 2 y el título más legible","✏️ Trazar en el móvil: los números de paso van en una sola fila que se desliza; el borde de la loseta sale siempre a rayas","🎨 Colorear: cada paleta se ve como una tira ancha con sus colores","📲 El aviso de instalar solo sale en la portada, no encima de un dibujo"]],
    ["3.8",["🪢 Alicatados nuevos: el entrelazado en Colorear y en la imagen (las cintas pasan por encima y por debajo, alternando)","∞ El lazo de 8 entra en los alicatados nuevos, con su módulo, sus simetrías y sus paletas","✒️ En papel › Mosaico repetido: SVG para rotulador (Cricut) en Estrellas, Rosetas y alicatados"]],
    ["3.7",["✔️ Estrellas y Rosetas: «Comprueba antes de seguir» en cada paso de Trazar, con lo que se puede mirar con la regla, el compás o girando el papel","💡 «¿Por qué se hace así?» en todos los pasos de Estrellas y en los que faltaban de Rosetas","▭ Teselar (Estrellas, Rosetas y alicatados): nueva forma de dos piezas, el rectángulo o el cuadrado en punta, según la red"]],
    ["3.6",["🏛️ Todos los alicatados del Alcázar y de la Alhambra tienen ya el Teselar, el Colorear y el En papel nuevos (enlace en Teselar): módulo mínimo, simetrías, mosaicos rápidos, plantilla del mosaico y los colores del zócalo, con la cinta y las juntas a su ancho","🖌️ Colorear › «Orden para pintar»: los colores de claro a oscuro, con la parte del dibujo que lleva cada uno. La imagen sale en grises si lo estás viendo en grises","📍 En papel, con la plantilla que llena la hoja: dónde va la pieza del centro y cuánto hay de una pieza a la siguiente","📖 Alicatados › Trazar: «Cómo leer el dibujo»"]],
    ["3.5",["◐ «Ver en claro y oscuro» en Colorear, en todas las colecciones: el dibujo en grises, para saber si las piezas se distinguen antes de pintar","🎨 Alicatados: «Consejo de color», que avisa si una pieza se confunde con la cinta o si dos colores tienen la misma claridad","📍 Estrellas y Rosetas › En papel: dónde pinchar el compás en cada pieza del mosaico, en cm desde los bordes; y un tamaño de partida que llena la hoja","📐 Alicatados de cuadrícula: en cada paso, cuánto mide el módulo. La pestaña «Imprimir» se llama ahora «En papel»","🔗 Estrellas y Rosetas › Trazar: enlaces a «Aprender a trazar» y al glosario","💡 «¿Por qué se hace así?» en cada paso (de prueba, en la Alcazaba de Málaga)"]],
    ["3.4",["◇ Teselar: más formas del módulo, solo las que admite cada alicatado. En red hexagonal: hexágono, triángulo, rombo de 60° y 120° y rectángulo de lados 1 : √3. En red cuadrada: cuadrado, rombo (el cuadrado girado 45°) y rectángulo de 2 × 1","📐 Cada forma dice cómo se repite, sale marcada en el mosaico y en «Imprimir» con sus medidas en cm"]],
    ["3.3",["🧪 Prueba del motor común con los alicatados: en el Zaguán («Cuadrados y cintas»), Teselar tiene un enlace al Teselar, Colorear y En papel nuevos, con módulo mínimo, simetrías, mosaicos rápidos, la plantilla del mosaico y los colores del zócalo","📐 El módulo mínimo dice «una parte» y no «un triángulo» cuando no es un triángulo"]],
    ["3.2",["🔁 «Seguir donde lo dejaste» en la portada también lleva a lo último que abriste en Estrellas o en Rosetas","🖼️ «Mis dibujos» junta lo de todas las colecciones: alicatados, construcciones, Estrellas y Rosetas"]],
    ["3.0",["🏛️ Una sola app con todas las colecciones: el Alcázar y la Alhambra, las Estrellas de Eric Broug y las Rosetas de Samira Mian"]],
  ];
  const verCmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0};
  const EN_WEB=/\.github\.io$/.test(location.hostname)||location.hostname==='localhost';
  // ---- Preferencias: letra y tema ----
  const PREF=Object.assign({letra:'normal',tema:'auto'},store.get('rosetas-pref-v1',{}));
  function aplicarPref(){
    const r=document.documentElement;
    if(PREF.letra==='normal')r.removeAttribute('data-letra');else r.setAttribute('data-letra',PREF.letra);
    // Tamaño de texto del sistema (Dynamic Type en iPhone/iPad): 17 pt por defecto
    try{const t=document.createElement('span');t.style.font='-apple-system-body';if(t.style.font){t.style.position='absolute';t.style.visibility='hidden';document.body.appendChild(t);const fs=parseFloat(getComputedStyle(t).fontSize);t.remove();
      if(fs>0)r.style.setProperty('--esc-sis',Math.min(1.9,Math.max(1.2,fs/14.2)).toFixed(3));}}catch(e){}
    if(PREF.tema==='auto')r.removeAttribute('data-tema');else r.setAttribute('data-tema',PREF.tema);
    document.querySelectorAll('meta[name="theme-color"]').forEach((m,i)=>m.setAttribute('content',PREF.tema==='claro'?'#24466e':PREF.tema==='oscuro'?'#13171d':(i?'#13171d':'#24466e')));
    document.querySelectorAll('[data-op]').forEach(g=>g.querySelectorAll('button').forEach(b=>{const on=b.dataset.val===PREF[g.dataset.op];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}));
  }
  document.querySelectorAll('[data-op]').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const antes=PREF[g.dataset.op];PREF[g.dataset.op]=b.dataset.val;store.set('rosetas-pref-v1',PREF);aplicarPref();
    void antes;}));
  aplicarPref();
  // ---- Ventanas ----
  let foco=null;
  window.abrirDlg=id=>abrir(id);window.cerrarDlg=id=>cerrar(id);
  function abrir(id){foco=document.activeElement;q('#'+id).hidden=false;q('#'+id+' .x').focus()}
  function cerrar(id){q('#'+id).hidden=true;if(foco&&foco.focus)try{foco.focus()}catch(e){}}
  q('#aj-ver').textContent=VERSION;q('#aj-ver2').textContent=VERSION;
  q('#btn-version').textContent='Ajustes · Versión '+VERSION+' · Novedades';
  q('#btn-ajustes').onclick=()=>abrir('dlg-ajustes');
  q('#btn-version').onclick=()=>abrir('dlg-ajustes');
  ['aj-x','aj-cerrar'].forEach(id=>q('#'+id).onclick=()=>cerrar('dlg-ajustes'));
  ['nov-x','nov-cerrar'].forEach(id=>q('#'+id).onclick=()=>cerrar('dlg-novedades'));
  q('#aj-instalar').onclick=()=>IK.abrirInstalar();
  q('#aj-buscar').onclick=()=>IK.buscar(q('#aj-buscar'),q('#aj-upd-msg'));
  q('#aj-novedades').onclick=()=>{cerrar('dlg-ajustes');verNovedades(null)};
  q('#aj-contacto').onclick=()=>{try{window.open('https://github.com/indalo-apps/rosetas/issues','_blank','noopener')}catch(e){}};
  q('#aj-privacidad').onclick=()=>{cerrar('dlg-ajustes');abrir('dlg-privacidad')};
  ['priv-x','priv-cerrar'].forEach(id=>q('#'+id).onclick=()=>{cerrar('dlg-privacidad');abrir('dlg-ajustes')});
  document.querySelectorAll('.dlg').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)cerrar(d.id)}));
  document.addEventListener('keydown',e=>{
    const d=[...document.querySelectorAll('.dlg')].find(x=>!x.hidden);if(!d)return;
    if(e.key==='Escape'){cerrar(d.id);return}
    if(e.key!=='Tab')return;const f=[...d.querySelectorAll('button:not([hidden]),input')].filter(x=>!x.closest('[hidden]'));const a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
  });
  // Arrastrar la ventana hacia abajo para cerrarla
  document.querySelectorAll('.hoja').forEach(h=>{let y0=null;
    h.addEventListener('touchstart',e=>{y0=h.scrollTop<=0?e.touches[0].clientY:null},{passive:true});
    h.addEventListener('touchmove',e=>{if(y0==null)return;const dy=e.touches[0].clientY-y0;if(dy>0)h.style.transform=`translateY(${dy}px)`},{passive:true});
    h.addEventListener('touchend',e=>{if(y0==null)return;const dy=e.changedTouches[0].clientY-y0;h.style.transform='';y0=null;if(dy>90)cerrar(h.parentNode.id)});
  });
  // ---- Novedades ----
  function verNovedades(desde){
    const todas=NOVEDADES.filter(([v])=>!desde||verCmp(v,desde)>0);if(!todas.length)return;
    const lista=todas.slice(0,4),mas=todas.length-lista.length;
    q('#nov-titulo').textContent=desde?tr('¡La app se ha actualizado!','The app has been updated!'):tr('Novedades','What’s new');
    q('#nov-lista').innerHTML=lista.map(([v,items])=>`<h4>${tr('Versión','Version')} ${v}</h4><ul>${items.map(t=>`<li>${t}</li>`).join('')}</ul>`).join('')
      +(mas>0?`<p class="muted">${tr(`…y ${mas} ${mas===1?'versión':'versiones'} más.`,`…and ${mas} more ${mas===1?'version':'versions'}.`)}</p>`:'');
    abrir('dlg-novedades');
  }
  (function(){const vista=store.get('rosetas-version',null);store.set('rosetas-version',VERSION);if(vista&&verCmp(VERSION,vista)>0)setTimeout(()=>verNovedades(vista),700)})();
  // ---- Actualización automática ----
  // No se recarga con una ventana abierta; el coloreado y el paso ya están guardados en el móvil
  let pulsando=false;
  addEventListener('pointerdown',()=>pulsando=true,true);addEventListener('pointerup',()=>pulsando=false,true);addEventListener('pointercancel',()=>pulsando=false,true);
  const seguroRecargar=()=>!document.querySelector('.dlg:not([hidden])')&&!document.getElementById('ik-sheet')&&!pulsando&&!(document.activeElement&&document.activeElement.type==='color');
  let pendiente=false;
  function actualizar(){
    if(!seguroRecargar()){pendiente=true;return}
    pendiente=false;q('#barra-act').hidden=false;
    setTimeout(()=>location.replace(location.pathname+'?u='+Date.now()+location.hash),900);
  }
  if(/[?&]u=\d/.test(location.search))history.replaceState(null,'',location.pathname+location.search.replace(/[?&]u=\d+/,'').replace(/^&/,'?')+location.hash);
  async function buscarVersion(){const v=await IK.versionPublicada();if(v&&verCmp(v,VERSION)>0)actualizar()}
  new MutationObserver(()=>{if(pendiente&&seguroRecargar())actualizar()}).observe(document.body,{subtree:true,attributes:true,childList:true,attributeFilter:['hidden']});
  addEventListener('pointerup',()=>setTimeout(()=>{if(pendiente&&seguroRecargar())actualizar()},300));
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')buscarVersion()});
  addEventListener('focus',buscarVersion);
  setInterval(buscarVersion,90*1000);
  setTimeout(buscarVersion,3000);
  IK.init({nombre:'Mosaicos',clave:'laceria',version:VERSION,onNueva:()=>actualizar(),esInicio:()=>!document.querySelector('.dlg:not([hidden])')&&!/^#e\//.test(location.hash)});
  if(EN_WEB&&'serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{}));
})();
