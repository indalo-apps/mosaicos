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
    ["3.1",["⭐ Las losetas de Eric Broug ya tienen todo lo de Rosetas: en Teselar, el módulo mínimo y «Cómo se forma», las simetrías, girar el mosaico, mosaicos rápidos (1 × 1 a 4 × 4) y rosetas en rombo; en Colorear, el mosaico con las figuras enteras y las flechas a la pieza de al lado; en En papel, el tamaño de la pieza, la plantilla del mosaico, el módulo para calcar y las marcas para calcar","📐 Estrellas y Rosetas, con el mismo motor: medidas en cm sobre el dibujo en Trazar y enlace al mapa del lugar en todos los patrones","🎨 Los colores que ya tenías en las losetas pasan a las figuras enteras (cada figura toma el color que tenía)"]],
    ["3.0",["🏛️ Estrellas ya está dentro de Mosaicos: una sola app con todas las colecciones (Alcázar, Alhambra, Eric Broug y Samira Mian). Tus colores y tu progreso siguen aquí","‹ Mosaicos, arriba a la izquierda, vuelve a la portada con todas las colecciones","🎨 Colorear con el kit de dibujo de Rosetas: cuántos colores hacen falta, paletas que cumplen la regla del alicatado, «Completar la paleta», «Ver choques» y «Arreglar choques»"]],
    ["2.5",["🎨 Colorear, igual que en Rosetas (kit de dibujo común): las paletas van en tres grupos con su tira de colores (históricas, de Mosaicos y sencillas); el primer color va a las piezas más grandes y dos piezas que se tocan no llevan el mismo color. Volver a tocar la paleta sigue cambiando los colores de sitio","🛒 «Con qué pintar»: lista de la compra de acuarelas, para compartir o copiar, con casillas para ir marcando","🔍 Zoom en Trazar, Teselar y Colorear: con dos dedos, con Ctrl y la rueda o con los botones + y −; «Tamaño normal» lo deja como estaba"]],
    ["2.4",["🧩 Nivel 3 (difícil) del segundo libro, primera parte: Shah Jahan, Al Fahidi, Mustansiriya, Ben Yusuf, Itimad ud-Daula y el Alcázar de Sevilla","📐 «Cómo dividir la circunferencia» también en las losetas cuadradas (en ocho y en doce partes, dentro del cuadrado, como en el libro) y en Chella","📚 La lista del segundo libro, agrupada por niveles"]],
    ["2.3",["🧩 Nivel 2 (medio) del segundo libro: Herat, Chella, la Alhambra y Jarraqán","🌀 La Alhambra: el rotulador va con el compás (seis arcos) y al colorear salen las «pajaritas» nazaríes en tres colores","🌸 Chella es un rosetón suelto: se traza, se colorea y se pasa al papel, sin teselar"]],
    ["2.2",["🎨 Colorear las losetas: casilla «Colorear el mosaico en filas y columnas», con los botones de columnas y filas ahí mismo (de 1 a 10); al tocar una pieza se pinta en todas las losetas"]],
    ["2.1.1",["🔤 Los nombres con letras turcas o árabes (Eşrefoğlu, Beyşehir, ʿAbd al-Samad…) salen ya con la misma letra que el resto"]],
    ["2.1",["🔄 Colorear: vuelve a tocar la paleta (o el botón «Cambiar los colores de sitio») y los mismos colores se reparten de otra forma por las piezas, para ver cómo queda"]],
    ["2.0",["🧩 Losetas: nueva etapa «Teselar». Eliges cuántas losetas quieres (columnas × filas); la primera sale resaltada","🎨 Colorear el teselado: al tocar una pieza se pinta en todas las losetas, y la imagen sale con el teselado","📐 En papel: el radio se ajusta para que quepa el teselado en tu hoja, con dónde pinchar el compás en cada loseta; plantilla con la red de losetas","🗂️ Plantilla en hojas A4 para pegar, si el papel es mayor que A4 (1 cm de solape)","📄 En el objetivo de Trazar: «¿En qué papel vas a dibujar?» te da el radio con el que empezar","🔆 Trazar: casilla para mantener la pantalla encendida"]],
    ["1.9.1",["🩹 Rosetón de Kairuán: quitados ocho palitos sueltos que el rotulador marcaba dentro de los hexágonos"]],
    ["1.9",["📘 Segundo libro: «Islamic Geometric Patterns» de Eric Broug. En el inicio eliges el libro: «Estrellas» o «Patrones en loseta»","🧩 Los ocho patrones del nivel 1 (Córdoba, Kairuán, Ibn Tulun, Eşrefoğlu, Palermo, Ak Medrese, ʿAbd al-Samad y los Omeyas), en losetas cuadradas o hexagonales","🔁 «Ver el mosaico»: la loseta repetida, en el objetivo, al terminar y al colorear (se pinta en la del centro)"]],
    ["1.8",["🎨 Cuatro paletas más: Cobalto y turquesa, Alhambra, Terracota y arena, y Añil y oro, cada una con su consejo","💡 Nuevo consejo: fondo claro, un color dominante y un acento"]],
    ["1.7",["📍 El enlace al mapa pasa a ser el propio nombre del lugar, subrayado, debajo del título"]],
    ["1.6",["📍 Cada estrella tiene un enlace «Ver en Google Maps» al edificio de donde es"]],
    ["1.5",["🎨 Colorear: quedan solo las seis paletas históricas (Nazarí, Otomana, Persa, Marroquí, Manuscrito y Tierra), con los nombres de sus colores"]],
    ["1.4",["🕌 Seis paletas históricas nuevas: Nazarí (Alhambra), Otomana (İznik), Persa, Marroquí (zellige de Fez), Manuscrito y Yesería, con una nota de cuándo usar cada una","💡 Colorear: «Consejos para elegir los colores»"]],
    ["1.3",["🎨 Colorear: cada paleta muestra sus colores y, al tocarla, pinta toda la estrella (alternando claros y oscuros)","🖌️ Carta de acuarela: Van Gogh, Daniel Smith o Cotman (W&N); los colores pasan a sus pinturas, el pincel muestra la carta con nombre y referencia, y «Con qué pintar» dice qué pinturas usas","🎲 «Probar colores» pasa a llamarse «Otra combinación»"]],
    ["1.2",["📍 Trazar: un cuadrado relleno marca dónde empieza y dónde acaba cada tramo de rotulador","🧭 Más cruces marcados (parejas de Konya, dodecágono, estrellas y uves del sultán Hasán) y en cada polígono se dice de cuántos en cuántos se unen los puntos","📏 Fez, paso 12: cómo coger la abertura del compás para las circunferencias pequeñas"]],
    ["1.1",["📐 Paso 1: nuevo botón «Cómo dividir la circunferencia» en doce partes (con el radio) o en diez (con el lado del pentágono), paso a paso y con las letras de cada punto"]],
    ["1.0",["⭐ Siete estrellas islámicas paso a paso con regla y compás, del libro de Eric Broug: Bagdad, El Cairo (dos), Konya, Delhi, Damasco y Fez","✏️ Trazar: primero el objetivo; en cada paso, lo nuevo en azul y más grueso, con los cruces importantes y dónde pinchar el compás","🎨 Colorear: toca las piezas; las piezas iguales se pintan a la vez, con cuatro paletas con nombre y «Probar colores»","📐 En papel: medidas en centímetros para A5, A4, A3 o a medida y plantilla en PDF a tamaño real"]],
  ];
  const verCmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0};
  const EN_WEB=/\.github\.io$/.test(location.hostname)||location.hostname==='localhost';
  // ---- Preferencias: letra y tema ----
  const PREF=Object.assign({letra:'normal',tema:'auto'},store.get('estrellas-pref-v1',{}));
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
  document.querySelectorAll('[data-op]').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const antes=PREF[g.dataset.op];PREF[g.dataset.op]=b.dataset.val;store.set('estrellas-pref-v1',PREF);aplicarPref();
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
  q('#aj-contacto').onclick=()=>{try{window.open('https://github.com/indalo-apps/estrellas/issues','_blank','noopener')}catch(e){}};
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
  (function(){const vista=store.get('estrellas-version',null);store.set('estrellas-version',VERSION);if(vista&&verCmp(VERSION,vista)>0)setTimeout(()=>verNovedades(vista),700)})();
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
