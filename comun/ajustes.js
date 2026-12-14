/* Mosaicos · comun/ajustes.js · © 2026 Carlos Moreno Otto. Se construye desde src/ (js/nov.js, patrones/ajustes.js): no se edita a mano. */
/* ===== Novedades de Mosaicos: lo pequeño (4.4) =====
   La versión vista se apunta en una sola clave (mosaicos-version), para las cuatro páginas (3.13).
   La lista de novedades va aparte (src/js/novedades.js → comun/novedades.js) y se baja solo cuando hace falta. */
const NOV=(function(){
  const CLAVE='mosaicos-version',VIEJAS=['laceria-version','estrellas-version','rosetas-version'];
  const verCmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0};
  const leer=k=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):null}catch(e){return null}};
  // Devuelve la última versión vista en cualquiera de las páginas (también las claves viejas) y apunta la actual.
  function vistaYApuntar(v){
    let vista=null;for(const k of [CLAVE,...VIEJAS]){const x=leer(k);if(x&&(!vista||verCmp(x,vista)>0))vista=x;}
    if(!vista||verCmp(v,vista)>0)try{localStorage.setItem(CLAVE,JSON.stringify(v))}catch(e){}
    return vista;
  }
  let prom=null;
  function cargar(){
    if(self.NOV_LISTAS)return Promise.resolve(self.NOV_LISTAS);
    if(prom)return prom;
    const ver=(document.querySelector('meta[name="app-version"]')||{}).content||'dev';
    prom=new Promise((ok,mal)=>{const s=document.createElement('script');s.src='comun/novedades.js?r='+encodeURIComponent(ver);
      s.onload=()=>self.NOV_LISTAS?ok(self.NOV_LISTAS):mal(new Error('sin novedades'));s.onerror=()=>{prom=null;mal(new Error('sin conexión'))};document.head.appendChild(s);});
    return prom;
  }
  // lista(): la lista si ya está cargada (si no, vacía); cargar() la trae
  return {lista:en=>self.NOV_LISTAS?(en?self.NOV_LISTAS.en:self.NOV_LISTAS.es):[],cargar,vistaYApuntar,verCmp};
})();
/* ===== Ajustes, novedades y actualización automática (Guía común de indalo-apps) ===== */
(function(){
  const q=s=>document.querySelector(s);
  const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
  const VERSION=(q('meta[name="app-version"]')||{}).content||'dev';
  // 3.35: un solo archivo para Estrellas, Rosetas y los alicatados; cada colección dice dónde guarda letra y tema (COLECCION.pref)
  const CLAVE_PREF=(window.COLECCION&&window.COLECCION.pref)||'rosetas-pref-v1';
  const verCmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0};
  const EN_WEB=/\.github\.io$/.test(location.hostname)||location.hostname==='localhost';
  // ---- Preferencias: letra y tema ----
  const PREF=Object.assign({letra:'normal',tema:'auto'},store.get(CLAVE_PREF,{}));
  PREF.idioma=(store.get('laceria-pref-v1',{})||{}).idioma||'auto';   // 3.15: el idioma es el mismo en toda la app
  function aplicarPref(){
    const r=document.documentElement;
    if(PREF.letra==='normal')r.removeAttribute('data-letra');else r.setAttribute('data-letra',PREF.letra);
    // Tamaño de texto del sistema (Dynamic Type en iPhone/iPad): 17 pt por defecto
    try{const t=document.createElement('span');t.style.font='-apple-system-body';if(t.style.font){t.style.position='absolute';t.style.visibility='hidden';document.body.appendChild(t);const fs=parseFloat(getComputedStyle(t).fontSize);t.remove();
      if(fs>0)r.style.setProperty('--esc-sis',Math.min(1.9,Math.max(1.2,fs/14.2)).toFixed(3));}}catch(e){}
    if(PREF.tema==='auto')r.removeAttribute('data-tema');else r.setAttribute('data-tema',PREF.tema);
    document.querySelectorAll('meta[name="theme-color"]').forEach((m,i)=>m.setAttribute('content',PREF.tema==='claro'?'#1f5f5b':PREF.tema==='oscuro'?'#13171d':(i?'#13171d':'#1f5f5b')));
    document.querySelectorAll('[data-op]').forEach(g=>g.querySelectorAll('button').forEach(b=>{const on=b.dataset.val===PREF[g.dataset.op];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}));
  }
  document.querySelectorAll('[data-op]').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const antes=PREF[g.dataset.op];PREF[g.dataset.op]=b.dataset.val;store.set(CLAVE_PREF,PREF);aplicarPref();
    if(g.dataset.op==='idioma'&&antes!==b.dataset.val){const L=store.get('laceria-pref-v1',{})||{};L.idioma=b.dataset.val;store.set('laceria-pref-v1',L);setTimeout(()=>location.reload(),150);}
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
  // 3.90 · Mi caja de pinturas (kit de dibujo, caja.js): la marca y las pinturas que tienes, para toda la app
  if(typeof CAJA!=='undefined'&&q('#aj-caja')){q('#aj-caja-t').textContent=tr('Mi caja de pinturas','My paint box');CAJA.montar(q('#aj-caja'))}
  q('#aj-instalar').onclick=()=>IK.abrirInstalar();
  q('#aj-buscar').onclick=()=>IK.buscar(q('#aj-buscar'),q('#aj-upd-msg'));
  q('#aj-novedades').onclick=()=>{cerrar('dlg-ajustes');verNovedades(null)};
  q('#aj-contacto').onclick=()=>{try{window.open('https://github.com/indalo-apps/mosaicos/issues','_blank','noopener')}catch(e){}};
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
  IK.init({nombre:'Mosaicos',clave:'laceria',version:VERSION,onNueva:v=>actualizar(v,true),esInicio:()=>!document.querySelector('.dlg:not([hidden])')&&!/^#e\//.test(location.hash)});
  if(EN_WEB&&'serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{}));
})();
