// Las piezas y cintas de los patrones nuevos se calculan la primera vez que se abren
function datos(p){if(!p.D){p.prep=MOTOR.preparar(p);const mx=p.W*0.1,my=p.H*0.1;p.D=MOTOR.zona(p,p.prep,-mx,-my,4*p.W+mx,3*p.H+my);}return p.D;}
let PAT=PATS.lazo8,D=D_LAZO,st,CELDA=null;
function fresh(p=PAT){const pal=Object.values(p.paletas)[0];return{view:'2x2',cols:[...pal.cols],ribbon:pal.ribbon,outline:pal.outline,over:{},rw:p.rw,ow:p.ow,interlace:p.tipo!=='mosaico',wc:false,grid:false,construct:false,brush:'#1f5f5b',solo:false};}
// El coloreado de cada patrón se guarda en el móvil: así no se pierde al cerrar la app ni al actualizarse
const ST_KEY='laceria-estado-v1',ST2='laceria-estado-v2';
let ESTADO={pat:'lazo8',p:{}};
try{const e=JSON.parse(localStorage.getItem(ST2)||'null');if(e&&e.p&&typeof e.p==='object')ESTADO=e;}catch(e){}
if(!ESTADO.p.lazo8){try{const g=JSON.parse(localStorage.getItem(ST_KEY)||'null');if(g)ESTADO.p.lazo8=g;}catch(e){}}
function cargar(id){const p=PATS[id]||PATS.lazo8;PAT=p;D=datos(p);CELDA=null;ESTADO.pat=p.id;st=fresh(p);
  const g=ESTADO.p[p.id];if(g&&Array.isArray(g.cols)&&g.cols.length===p.nombres.length&&p.vistas[g.view])st=Object.assign(st,g);}
// 7.1.1: antes de guardar, los demás alicatados se toman de lo guardado (otra ventana puede haberlos cambiado)
function guardar(){try{const e=JSON.parse(localStorage.getItem(ST2)||'null');if(e&&e.p&&typeof e.p==='object')ESTADO.p=e.p;}catch(e){}ESTADO.p[PAT.id]=st;try{localStorage.setItem(ST2,JSON.stringify(ESTADO))}catch(e){}}
const $=id=>document.getElementById(id);
// 3.18: Teselar, Calcar y Pintar de Mosaicos se hacen en alicatados.html (motor común). Aquí quedan los datos del
// coloreado (para las miniaturas, «Mis dibujos» y los pasos de color de Trazar), la galería y Trazar.
// ---------- Galería de patrones ----------
// Miniaturas (v2.9): se guardan en el móvil la primera vez, para no recalcular cada alicatado al abrir la galería
const MINI={},VMINI=(document.querySelector('meta[name="app-version"]')||{}).content||'';
// 4.3.2 · Esquina del cuadrado que se enseña en las miniaturas (galería, «Seguir», recorrido y «Mis dibujos»). Si el módulo es más alto
// que ancho (los de red hexagonal: Estrellas de doce de los Arrayanes y Ruedas de doce zafates), el cuadrado va centrado en su altura;
// antes se cogía el de arriba y la estrella quedaba cortada en el borde de abajo.
// 4.3.3 · MINI_C: el punto que va en el centro del icono cuando el recorte normal deja la pieza principal cortada en un borde
// (Octógonos y estrellas de cuatro: un octógono; Estrellas de ocho y llaves: una estrella de ocho).
const MINI_C={octogonos:[36,36],mexuar:[36,36]};
function recorteMini(p,l){const c=MINI_C[p.id];if(c)return [c[0]-l/2,c[1]-l/2];const [x0,y0,,h]=p.vistas.mod;return [x0,y0+Math.max(0,(h-l)/2)];}
function miniatura(p){if(MINI[p.id])return MINI[p.id];const kk='mosaicos-mini-'+VMINI+'-'+p.id;
  try{const g=localStorage.getItem(kk);if(g)return MINI[p.id]=g;}catch(e){}
  const d=datos(p),pal=Object.values(p.paletas)[0],[,,w,h]=p.vistas.mod,l=Math.min(w,h)*(tiposPieza(p)<=3?2:1),[x0,y0]=recorteMini(p,l); // 3.10: si el módulo tiene pocas piezas (Octógonos), se ven 2 × 2 para que se reconozca el mosaico
  const sv=renderLazo(d,{x0,y0,w:l,h:l,cols:pal.cols,over:{},ribbon:pal.ribbon,outline:pal.outline,rw:p.rw,ow:p.ow,interlace:false}).replace('width="100%"','width="48" height="48" aria-hidden="true" focusable="false"');
  MINI[p.id]=sv;try{for(const k of Object.keys(localStorage))if(k.startsWith('mosaicos-mini-')&&!k.startsWith('mosaicos-mini-'+VMINI+'-'))localStorage.removeItem(k);if(sv.length<150000)localStorage.setItem(kk,sv);}catch(e){}
  return sv;}
const yaMini=p=>{if(MINI[p.id])return true;try{return !!localStorage.getItem('mosaicos-mini-'+VMINI+'-'+p.id);}catch(e){return false;}};
function contarGaleria(){}
// Galería (v2.8): en el orden del libro, y cada tarjeta con su página o número, los pasos, las piezas y la dificultad (con texto, no solo con color)
function nPasos(p){return p.pasos?p.pasos.length:(window.LAZO_PASOS||6);}
const tiposPieza=p=>p.nombres.length-(p.cintas?p.cintas.length:0); // v2.20: las cintas de color no cuentan como piezas
function dificultad(p){const n=nPasos(p)+p.nombres.length/2;return n<=7?0:n<=11?1:2;}
function datosPat(p){const d=dificultad(p),DIF=[tr('Fácil','Easy'),tr('Media','Medium'),tr('Difícil','Hard')];
  const ref=p.coleccion==='alhambra'?tr(`n.º ${p.num}`,`no. ${p.num}`)+(p.pags?tr(` · págs. ${String(p.pags).replace(/ a /,'–')}`,` · pp. ${String(p.pags).replace(/ (a|y) /,'–')}`):''):tr(`págs. ${String(p.pags).replace(/ a /,'–')}`,`pp. ${String(p.pags).replace(/ (a|y) /,'–')}`);
  const pt=`<span class="dif" aria-hidden="true">${'●'.repeat(d+1)}${'○'.repeat(2-d)}</span>`;
  return `<span class="pat-datos"><span>${pt}${DIF[d]}</span></span>`;}
const ordenLibro=p=>p.coleccion==='alhambra'?p.num:parseInt(p.pags)||0;
// 5.4 · Lista o cuadrícula, y orden del libro o de fácil a difícil (como en Estrellas y Rosetas); se recuerda en este dispositivo
const GAL={k:'mosaicos-galeria-v1',v:'lista',o:'libro'};try{Object.assign(GAL,JSON.parse(localStorage.getItem(GAL.k)||'{}'));}catch(e){}
function opsGaleria(){$('gal-vista').setAttribute('aria-label',tr('Ver la lista como','Show the list as'));$('gal-orden').setAttribute('aria-label',tr('Ordenar','Sort'));
  const T={lista:['☰ Lista','☰ List'],cuadricula:['▦ Cuadrícula','▦ Grid'],libro:['Orden del libro','Book order'],nivel:['De fácil a difícil','Easy to hard']};
  document.querySelectorAll('#gal-ops [data-gv],#gal-ops [data-go]').forEach(b=>{const k=b.dataset.gv||b.dataset.go;b.textContent=tr(...T[k]);b.setAttribute('aria-pressed',b.dataset.gv?GAL.v===k:GAL.o===k);});
  $('galeria').classList.toggle('cuadricula',GAL.v==='cuadricula');}
$('gal-ops').addEventListener('click',e=>{const b=e.target.closest('[data-gv],[data-go]');if(!b)return;if(b.dataset.gv)GAL.v=b.dataset.gv;else GAL.o=b.dataset.go;try{localStorage.setItem(GAL.k,JSON.stringify({v:GAL.v,o:GAL.o}));}catch(err){}
  pintarGaleria(GAL.col);const n=$('gal-ops').querySelector(`[data-gv="${b.dataset.gv}"],[data-go="${b.dataset.go}"]`);if(n)n.focus();});
function pintarGaleria(col){GAL.col=col;opsGaleria();contarGaleria();$('galeria').innerHTML=Object.values(PATS).filter(p=>!col||(p.coleccion||'alcazar')===col).sort((a,b)=>(GAL.o==='nivel'?dificultad(a)-dificultad(b):0)||ordenLibro(a)-ordenLibro(b)).map(p=>`<button class="pat${p===PAT?' on':''}" data-pat="${p.id}" aria-pressed="${p===PAT}">${yaMini(p)?miniatura(p):`<span class="mini-hueco" data-mini="${p.id}"></span>`}<span><b>${p.nombre}</b><small>${p.lugar}</small>${datosPat(p)}${chipsHecho(p)}</span></button>`).join('');
  const huecos=[...$('galeria').querySelectorAll('[data-mini]')],sig=()=>{const h=huecos.shift();if(!h)return;if(h.isConnected){const t=document.createElement('span');t.innerHTML=miniatura(PATS[h.dataset.mini]);h.replaceWith(t.firstChild);}setTimeout(sig,0);};setTimeout(sig,30);}
// 3.42 · El subtítulo de la ficha, como en las demás etapas: lugar y ciudad (con enlace al mapa) · páginas del libro
function subFicha(P){const ciu=P.coleccion==='alhambra'?'Granada':tr('Sevilla','Seville'),pg=P.pags?`${tr('págs.','pp.')} ${tr(P.pags,String(P.pags).replace(' a ',' to '))}`:'',fe=P.coleccion==='alhambra'?`${tr('n.º','no.')} ${P.num}`+(pg?' · '+pg:''):pg; /* 3.44: en inglés, «Seville» y «pp. 29 to 31», como en las otras etapas */return `<a class="mapa-l" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(P.lugar+', '+ciu)}" target="_blank" rel="noopener">${P.lugar}, ${ciu}<span class="sr-only"> (${tr('ver en Google Maps','see on Google Maps')})</span></a>${fe?' · '+fe:''}`;}
function cabecera(){$('titulo').innerHTML=PAT.nombre+`<span class="sub">${subFicha(PAT)}</span>`;document.title=PAT.nombre+' · Mosaicos';$('intro').innerHTML=PAT.intro;$('pie').textContent=PAT.pie;
  document.querySelectorAll('[data-pat]').forEach(b=>{const on=b.dataset.pat===PAT.id;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});}
function cambiarPatron(id){if(id===PAT.id)return;guardar();cargar(id);guardar();cabecera();if(window.trazadoCambio)window.trazadoCambio();}
$('galeria').addEventListener('click',e=>{const b=e.target.closest('[data-pat]');if(b)location.hash='#a/'+b.dataset.pat;});
cargar(new URLSearchParams(location.search).get('patron')||ESTADO.pat);cabecera(); // la galería se pinta al abrirla
// ---------- Trazado paso a paso ----------
// 5.3 · Desde la 5.0 los 20 alicatados se trazan en alicatados.html (motor común): este reproductor solo sirve ya a las
// construcciones de «Aprender a trazar» (window.MODO.c). Se ha quitado lo que era solo de los alicatados: objetivo con el
// mosaico o el módulo, lazo de 8, método con compás o cuadrícula, medidas del papel, «Comprueba antes de seguir» y «Entintar».
(function(){
let step=1;
// v2.0: el reproductor empieza por el objetivo (paso 0)
window.MODO=window.MODO||{c:null};
const lt=x=>Array.isArray(x)?(EN?x[1]:x[0]):x;
const pasos=()=>MODO.c?MODO.c.pasos.map(q=>({h:lt(q.h),t:lt(q.t),c:''})):[];
const clave=()=>MODO.c?'laceria-paso-c-'+MODO.c.id:'laceria-paso-c';
function leerPaso(){step=0;try{const v=localStorage.getItem(clave());const s=+v;if(v!==null&&s>=0&&s<=pasos().length)step=s;}catch(e){}}
// Paso actual en azul intenso y más grueso; lo ya trazado, en gris claro. Así se distinguen sin depender del color.
function marcarPaso(){const raiz=document.querySelector('#tzsvg .capas>.nuevo')||document.getElementById('tzsvg');
  const pinta=(sel,fn)=>raiz.querySelectorAll(sel).forEach(g=>[g,...g.querySelectorAll('*')].forEach(e=>{const st=e.getAttribute('stroke');if(!st||st==='none')return;const f=e.getAttribute('fill');if(f&&f!=='none'&&e.tagName!=='g')return;fn(e);}));
  pinta('.previo',e=>{e.setAttribute('stroke','#a7a196');});
  pinta('.actual',e=>{e.setAttribute('stroke','#1d4ed8');const w=parseFloat(e.getAttribute('stroke-width'));if(w)e.setAttribute('stroke-width',+(w*1.5).toFixed(3));});
  const hay=!!raiz.querySelector('.previo')&&!!raiz.querySelector('.actual');document.getElementById('leyenda-paso').hidden=!hay;}
function show(){
  if(!MODO.c)return;
  const PS=pasos(),N=PS.length;if(step>N)step=N;if(step<0)step=0;
  try{localStorage.setItem(clave(),step)}catch(e){}
  pintarHecho(false);
  const obj={h:tr('El objetivo','The goal'),t:tr('Esta es la figura que vas a construir. Pulsa «Empezar» para ver el primer paso.','This is the figure you are going to construct. Tap “Start” to see the first step.')};
  const s=step===0?obj:PS[step-1];
  const etq=step===0?tr('Antes de empezar','Before you start'):tr(`Paso ${step} de ${N}`,`Step ${step} of ${N}`);
  document.getElementById('stepn').textContent=etq;
  document.getElementById('paso-chip').textContent=step===0?tr('La figura terminada','The finished figure'):etq+' · '+s.h;
  document.getElementById('steph').textContent=s.h;document.getElementById('stept').textContent=s.t;document.getElementById('stepc').textContent=s.c||'';
  const svg=step===0?consSvg(MODO.c,0,true):consSvg(MODO.c,step);
  {const el=document.getElementById('tzsvg'),viejo=el.querySelector(':scope>.capas>.nuevo')||el;
   // si el dibujo nuevo entra con fundido, el anterior se queda debajo (quieto) hasta que termina
   if(/^<div class="fade">/.test(svg)&&step>0&&el.innerHTML){const v=(viejo===el?el.innerHTML:viejo.innerHTML).replace(/ class="([^"]*)"/g,(m,c)=>{const k=c.split(/\s+/).filter(x=>x&&x!=='draw'&&x!=='fade').join(' ');return k?` class="${k}"`:'';});
     el.innerHTML=`<div class="capas"><div class="viejo" aria-hidden="true">${v}</div><div class="nuevo">${svg}</div></div>`;
     clearTimeout(show.tv);show.tv=setTimeout(()=>{const x=el.querySelector('.capas>.viejo');if(x)x.remove();},1000);}
   else el.innerHTML=svg;}
  const foco=document.activeElement&&document.activeElement.id;
  document.getElementById('dots').innerHTML=`<button data-step="0" class="${step===0?'on':''}" title="${obj.h}" aria-label="${obj.h}"${step===0?' aria-current="step"':''}>★</button>`+PS.map((_,i)=>`<button data-step="${i+1}" class="${i+1===step?'on':''}" title="${PS[i].h}" aria-label="${tr('Paso','Step')} ${i+1}: ${PS[i].h}"${i+1===step?' aria-current="step"':''}>${i+1}</button>`).join('');
  {const ds=document.getElementById('dots'),on=ds.querySelector('.on');if(on&&ds.scrollWidth>ds.clientWidth)ds.scrollLeft=on.offsetLeft-ds.offsetLeft-(ds.clientWidth-on.offsetWidth)/2;} // 3.8: en el móvil los pasos van en una fila; el actual queda a la vista
  marcarPaso();
  document.getElementById('tzsvg').setAttribute('aria-label',step===0?obj.h:tr(`Dibujo del paso ${step}: ${s.h}`,`Drawing for step ${step}: ${s.h}`));
  document.getElementById('prev').disabled=step===0;
  document.getElementById('next').textContent=step===0?tr('Empezar ›','Start ›'):tr('Siguiente ›','Next ›');
  const sigC=CONS.L[CONS.L.indexOf(MODO.c)+1];
  document.getElementById('gocolor').textContent=sigC?tr('Siguiente construcción ›','Next construction ›'):tr('Volver a la lista','Back to the list');
  const ult=step===N;document.getElementById('next').hidden=ult;document.getElementById('gocolor').hidden=!ult;
  if(ult&&foco==='next')document.getElementById('gocolor').focus();
}
const tz=document.getElementById('tzsvg');
// Deslizar el dibujo a izquierda o derecha cambia de paso 
let tx=null;
tz.addEventListener('touchstart',e=>{tx=(!tz.dataset.zoom&&e.touches.length===1)?[e.touches[0].clientX,e.touches[0].clientY]:null;},{passive:true});
tz.addEventListener('touchend',e=>{if(!tx)return;const t=e.changedTouches[0],dx=t.clientX-tx[0],dy=t.clientY-tx[1];tx=null;
  if(Math.abs(dx)<50||Math.abs(dy)>Math.abs(dx)*0.6)return;
  if(dx<0&&step<pasos().length){step++;show();window.verPaso&&verPaso();}else if(dx>0&&step>0){step--;show();window.verPaso&&verPaso();}},{passive:true});
document.addEventListener('click',e=>{const t=e.target;
  if(t.dataset.step){step=+t.dataset.step;show();window.verPaso&&verPaso();}
  else if(t.id==='prev'&&step>0){step--;show();window.verPaso&&verPaso();}
  else if(t.id==='next'&&step<pasos().length){step++;show();window.verPaso&&verPaso();}
  else if(t.id==='replay'){show();}
  else if(t.closest&&t.closest('#gocolor')){
    if(MODO.c){const sig=CONS.L[CONS.L.indexOf(MODO.c)+1];location.hash=sig?'#c/'+sig.id:'#aprender';}}
  else if(t.closest&&t.closest('[data-tab]')){tab(t.closest('[data-tab]').dataset.tab);}
});
document.querySelector('.tabs').addEventListener('keydown',e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;e.preventDefault();
  // 3.18: solo Trazar está en esta página; las flechas mueven el foco entre las etapas y Intro abre la elegida
  const B=[...document.querySelectorAll('.tabs [data-tab]')],i=Math.max(0,B.indexOf(document.activeElement)),n=B[(i+(e.key==='ArrowRight'?1:B.length-1))%B.length];n.focus();});
document.addEventListener('keydown',e=>{if(e.target.closest&&(e.target.closest('.tabs')||e.target.closest('#svg')||e.target.closest('input,textarea,select')))return;if(!document.getElementById('tab-trazado').classList.contains('show')||document.querySelector('.dlg:not([hidden])')||document.getElementById('ik-sheet'))return;
  if(e.key==='ArrowRight'&&step<pasos().length){step++;show();}else if(e.key==='ArrowLeft'&&step>0){step--;show();}});
function tab(n,sinHash){if(!MODO.c&&window.etapaNueva&&window.etapaNueva(PAT.id,n))return;document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('show',x.id==='tab-'+n));
  document.querySelectorAll('[data-tab]').forEach(b=>{const on=b.dataset.tab===n;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;});if(typeof marcarEtapas==='function')marcarEtapas();
  if(!sinHash&&!MODO.c){const h='#a/'+PAT.id+'/'+n;if(location.hash!==h)location.hash=h;}}
window.tabEtapa=tab;
window.trazadoCambio=()=>{leerPaso();show();};
})();

