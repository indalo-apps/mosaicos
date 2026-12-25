/* ===== Ajustes, novedades y actualización automática (Guía común de indalo-apps) ===== */
(function(){
  const q=s=>document.querySelector(s);
  const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
  const VERSION=(q('meta[name="app-version"]')||{}).content||'dev';
  const verCmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0};
  const EN_WEB=/\.github\.io$/.test(location.hostname)||location.hostname==='localhost';
  // ---- Preferencias: letra y tema ----
  const PREF=Object.assign({letra:'normal',tema:'auto',idioma:'auto'},store.get('laceria-pref-v1',{}));
  function aplicarPref(){
    const r=document.documentElement;
    if(PREF.letra==='normal')r.removeAttribute('data-letra');else r.setAttribute('data-letra',PREF.letra);
    // Tamaño de texto del sistema (Dynamic Type en iPhone/iPad): 17 pt por defecto
    try{const t=document.createElement('span');t.style.font='-apple-system-body';if(t.style.font){t.style.position='absolute';t.style.visibility='hidden';document.body.appendChild(t);const fs=parseFloat(getComputedStyle(t).fontSize);t.remove();
      if(fs>0)r.style.setProperty('--esc-sis',Math.min(1.9,Math.max(1.2,fs/14.2)).toFixed(3));}}catch(e){}
    if(PREF.tema==='auto')r.removeAttribute('data-tema');else r.setAttribute('data-tema',PREF.tema);
    document.querySelectorAll('meta[name="theme-color"]').forEach((m,i)=>m.setAttribute('content',PREF.tema==='claro'?'#1f5f5b':PREF.tema==='oscuro'?'#15191a':(i?'#15191a':'#1f5f5b')));
    document.querySelectorAll('[data-op]').forEach(g=>g.querySelectorAll('button').forEach(b=>{const on=b.dataset.val===PREF[g.dataset.op];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}));
  }
  document.querySelectorAll('[data-op]').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const antes=PREF[g.dataset.op];PREF[g.dataset.op]=b.dataset.val;store.set('laceria-pref-v1',PREF);aplicarPref();
    // el idioma se aplica al cargar: se recarga la página (el coloreado y el trazado ya están guardados)
    if(g.dataset.op==='idioma'&&antes!==b.dataset.val)setTimeout(()=>location.reload(),150);}));
  aplicarPref();
  // 8.1 · «Pantallas de los patrones» (sencillas o completas), también aquí: en la 8.0 solo salía en los Ajustes de Estrellas, de Rosetas y de dentro de un patrón
  {const g=q('#dlg-ajustes .grupo');if(g&&!q('#v8-op')){const senc=(()=>{try{return (window.MOSAICOS_VISTA||localStorage.getItem('mosaicos-vista'))!=='completa'}catch(e){return true}})();
    g.insertAdjacentHTML('beforeend',`<p style="margin-top:10px" id="v8-op-l">${tr('Pantallas de los patrones','Pattern screens')}</p><div class="ops" id="v8-op" role="group" aria-labelledby="v8-op-l"><button type="button" data-vista="sencilla" class="${senc?'on':''}" aria-pressed="${senc}">${tr('Sencillas','Simple')}</button><button type="button" data-vista="completa" class="${senc?'':'on'}" aria-pressed="${!senc}">${tr('Completas','Full')}</button></div>
      <p class="muted" style="margin:6px 0 0">${tr('Sencillas: cuatro pasos y lo demás en «Más». Completas: todas las etapas y pestañas a la vista, como hasta la versión 7.3. No cambia nada de lo guardado.','Simple: four steps and the rest in “More”. Full: every stage and tab in view, as up to version 7.3. Nothing you saved changes.')}</p>`);
    q('#v8-op').onclick=e=>{const b=e.target.closest('[data-vista]');if(!b||(b.dataset.vista==='sencilla')===senc)return;
      try{if(b.dataset.vista==='completa')localStorage.setItem('mosaicos-vista','completa');else localStorage.removeItem('mosaicos-vista')}catch(x){}
      location.reload();};}}
  // ---- Ventanas ----
  let foco=null;
  window.abrirDlg=id=>abrir(id);window.cerrarDlg=id=>cerrar(id);
  function abrir(id){foco=document.activeElement;q('#'+id).hidden=false;q('#'+id+' .x').focus()}
  function cerrar(id){q('#'+id).hidden=true;if(foco&&foco.focus)try{foco.focus()}catch(e){}}
  q('#aj-ver').textContent=VERSION;q('#aj-ver2').textContent=VERSION;
  q('#btn-version').textContent=tr('Ajustes · Versión ','Settings · Version ')+VERSION+tr(' · Novedades',' · What’s new');
  q('#btn-ajustes').onclick=()=>abrir('dlg-ajustes');
  q('#btn-version').onclick=()=>abrir('dlg-ajustes');
  ['aj-x','aj-cerrar'].forEach(id=>q('#'+id).onclick=()=>cerrar('dlg-ajustes'));
  ['nov-x','nov-cerrar'].forEach(id=>q('#'+id).onclick=()=>cerrar('dlg-novedades'));
  // 3.90 · Mi caja de pinturas (kit de dibujo, caja.js): la marca y las pinturas que tienes, para toda la app
  if(typeof CAJA!=='undefined'&&q('#aj-caja')){q('#aj-caja-t').textContent=tr('Mi caja de pinturas','My paint box');CAJA.montar(q('#aj-caja'))}
  q('#aj-instalar').onclick=()=>IK.abrirInstalar();
  q('#aj-buscar').onclick=()=>IK.buscar(q('#aj-buscar'),q('#aj-upd-msg'));
  q('#aj-novedades').onclick=()=>{cerrar('dlg-ajustes');verNovedades(null)};
  // ---- Los libros, contacto y privacidad (v2.8) ----
  const LIBROS=[['El Real Alcázar de Sevilla con regla y compás','El trazado paso a paso de los alicatados','Editorial Almizate','2019','The Royal Alcázar of Seville with ruler and compass'],
    ['La Alhambra con regla y compás','El trazado paso a paso de alicatados y yeserías','Editorial Almizate y Patronato de la Alhambra y Generalife','2017','The Alhambra with ruler and compass']];
  q('#aj-fuentes-t').textContent=tr('Los libros','The books');
  q('#aj-fuentes').innerHTML=`<p>${tr('Los pasos, las medidas y los colores siguen estos dos libros de <b>Manuel Martínez Vela</b>:','The steps, measurements and colors follow these two books by <b>Manuel Martínez Vela</b>:')}</p><ul class="libros">`+
    LIBROS.map(l=>`<li><i>${l[0]}</i>${EN?` (“${l[4]}”)`:''}. ${l[1]}. ${l[2]}, ${l[3]}${tr(' (1.ª edición).',' (1st edition).')}</li>`).join('')+'</ul>'+
    `<p class="muted">${tr('Los dibujos y los textos de la app están rehechos a partir de las construcciones de los libros. Para conocer cada alicatado a fondo, con su historia y sus fotografías, consulta los libros.','The app’s drawings and texts are redrawn from the books’ constructions. To learn about each tile pattern in depth, with its history and photographs, see the books.')}</p>`+
    `<p>${tr('Las dinastías, las familias de patrones y las redes de «Explorar el ángulo» siguen a <b>Jay Bonner</b>: <i>Islamic Geometric Patterns: Their Historical Development and Traditional Methods of Construction</i>. Springer, 2017.','The dynasties, the pattern families and the grids in “Explore the angle” follow <b>Jay Bonner</b>: <i>Islamic Geometric Patterns: Their Historical Development and Traditional Methods of Construction</i>. Springer, 2017.')}</p>`;
  q('#aj-contacto').onclick=()=>{try{window.open('https://github.com/indalo-apps/mosaicos/issues','_blank','noopener')}catch(e){}};
  q('#priv-texto').innerHTML=tr(
    '<p>Mosaicos <b>no recoge ningún dato personal</b>. No hay cuentas, ni anuncios, ni compras, ni estadísticas de uso, ni rastreo.</p><p>Lo que coloreas y repasas, el paso del trazado y tus ajustes se guardan <b>solo en este dispositivo</b> (en el almacenamiento del navegador) y no se envían a nadie. Si borras los datos del navegador o desinstalas la app, se borran también.</p><p class="muted">La app, con sus tipos de letra, se descarga de GitHub Pages (GitHub, Inc.), que como cualquier servidor web recibe la dirección IP al abrirla. Después funciona sin conexión.</p>',
    '<p>Mosaicos <b>does not collect any personal data</b>. There are no accounts, ads, purchases, usage statistics or tracking.</p><p>What you color and trace, your drawing step and your settings are saved <b>only on this device</b> (in the browser’s storage) and are not sent to anyone. If you clear the browser’s data or uninstall the app, they are deleted too.</p><p class="muted">The app, fonts included, is downloaded from GitHub Pages (GitHub, Inc.), which like any web server receives your IP address when you open it. After that it works offline.</p>');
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
    // 4.4: la lista se baja al hacer falta; sin conexión, Ajustes › Ver novedades lo dice
    NOV.cargar().then(()=>verNovedadesYa(desde)).catch(()=>{if(!desde){q('#nov-titulo').textContent=tr('Novedades','What’s new');q('#nov-lista').innerHTML=`<p class="muted">${tr('Las novedades se ven con conexión a internet.','You need an internet connection to see what’s new.')}</p>`;abrir('dlg-novedades');}});
  }
  function verNovedadesYa(desde){
    const NOVEDADES=NOV.lista(EN);
    const todas=NOVEDADES.filter(([v])=>!desde||verCmp(v,desde)>0);if(!todas.length)return;
    const lista=todas.slice(0,4),mas=todas.length-lista.length;
    q('#nov-titulo').textContent=desde?tr('¡La app se ha actualizado!','The app has been updated!'):tr('Novedades','What’s new');
    q('#nov-lista').innerHTML=lista.map(([v,items])=>`<h4>${tr('Versión','Version')} ${v}</h4><ul>${items.map(t=>`<li>${t}</li>`).join('')}</ul>`).join('')
      +(mas>0?`<p class="muted">${tr(`…y ${mas} ${mas===1?'versión':'versiones'} más.`,`…and ${mas} more ${mas===1?'version':'versions'}.`)}</p>`:'');
    abrir('dlg-novedades');
  }
  // 3.13: una sola versión vista para las cuatro páginas (antes cada una apuntaba la suya y el aviso salía en cada página)
  (function(){const vista=NOV.vistaYApuntar(VERSION);if(vista&&verCmp(VERSION,vista)>0)setTimeout(()=>{if(/^#(a|c|e)\//.test(location.hash)){const b=q('#btn-version');if(b){b.textContent='● '+b.textContent;b.setAttribute('aria-label',tr('Hay novedades. ','There is news. ')+b.textContent.slice(2))}}else verNovedades(vista)},700)})();
  // ---- Actualización automática (3.10: la hace el kit, igual en las cuatro páginas) ----
  // Fuera de un dibujo se recarga sola; dentro de un dibujo avisa («Actualizar» o «Más tarde») y no corta nada a medias.
  const actualizar=IK.autoActualizar({version:VERSION,enDibujo:()=>/^#(a|c|e)\//.test(location.hash)});
  IK.init({nombre:'Mosaicos',clave:'laceria',version:VERSION,onNueva:v=>actualizar(v,true),esInicio:()=>!document.querySelector('.dlg:not([hidden])')&&/^#?(inicio)?$/.test(location.hash)});
  if(EN_WEB&&'serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{}));
})();
