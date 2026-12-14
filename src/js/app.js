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
function guardar(){ESTADO.p[PAT.id]=st;try{localStorage.setItem(ST2,JSON.stringify(ESTADO))}catch(e){}}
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
function pintarGaleria(col){contarGaleria();$('galeria').innerHTML=Object.values(PATS).filter(p=>!col||(p.coleccion||'alcazar')===col).sort((a,b)=>ordenLibro(a)-ordenLibro(b)).map(p=>`<button class="pat${p===PAT?' on':''}" data-pat="${p.id}" aria-pressed="${p===PAT}">${yaMini(p)?miniatura(p):`<span class="mini-hueco" data-mini="${p.id}"></span>`}<span><b>${p.nombre}</b><small>${p.lugar}</small>${datosPat(p)}${chipsHecho(p)}</span></button>`).join('');
  const huecos=[...$('galeria').querySelectorAll('[data-mini]')],sig=()=>{const h=huecos.shift();if(!h)return;if(h.isConnected){const t=document.createElement('span');t.innerHTML=miniatura(PATS[h.dataset.mini]);h.replaceWith(t.firstChild);}setTimeout(sig,0);};setTimeout(sig,30);}
// 3.42 · El subtítulo de la ficha, como en las demás etapas: lugar y ciudad (con enlace al mapa) · páginas del libro
function subFicha(P){const ciu=P.coleccion==='alhambra'?'Granada':tr('Sevilla','Seville'),pg=P.pags?`${tr('págs.','pp.')} ${tr(P.pags,String(P.pags).replace(' a ',' to '))}`:'',fe=P.coleccion==='alhambra'?`${tr('n.º','no.')} ${P.num}`+(pg?' · '+pg:''):pg; /* 3.44: en inglés, «Seville» y «pp. 29 to 31», como en las otras etapas */return `<a class="mapa-l" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(P.lugar+', '+ciu)}" target="_blank" rel="noopener">${P.lugar}, ${ciu}<span class="sr-only"> (${tr('ver en Google Maps','see on Google Maps')})</span></a>${fe?' · '+fe:''}`;}
function cabecera(){$('titulo').innerHTML=PAT.nombre+`<span class="sub">${subFicha(PAT)}</span>`;document.title=PAT.nombre+' · Lacería';$('intro').innerHTML=PAT.intro;$('pie').textContent=PAT.pie;
  document.querySelectorAll('[data-pat]').forEach(b=>{const on=b.dataset.pat===PAT.id;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});}
function cambiarPatron(id){if(id===PAT.id)return;guardar();cargar(id);guardar();cabecera();if(window.trazadoCambio)window.trazadoCambio();}
$('galeria').addEventListener('click',e=>{const b=e.target.closest('[data-pat]');if(b)location.hash='#a/'+b.dataset.pat;});
cargar(new URLSearchParams(location.search).get('patron')||ESTADO.pat);cabecera(); // la galería se pinta al abrirla
// ---------- Trazado paso a paso ----------
(function(){
const V=[-2.5,-2.5,29,29];           // vista del libro: cuadrícula 0..29 (5-7-5-7-5)
const B=n=>n+2.5;                     // coordenada del libro (0..29)
const TS=[[[3.5,0],[2.5,1],'r'],[[2.5,1],[2.5,2.5],'a'],[[2.5,2.5],[11,2.5],'a'],[[11,2.5],[12,3.5],'r'],
  [[3.5,0],[12,8.5],'d'],[[9.5,9.5],[11,9.5],'a'],[[11,9.5],[12,8.5],'r'],[[8.5,0],[9.5,1],'r'],[[9.5,1],[9.5,9.5],'a']];
const G=[(u,v)=>[u,v],(u,v)=>[-u,v],(u,v)=>[u,-v],(u,v)=>[-u,-v],(u,v)=>[v,u],(u,v)=>[-v,u],(u,v)=>[v,-u],(u,v)=>[-v,-u]];
const x0=V[0],y0=V[1],x1=V[0]+V[2],y1=V[1]+V[3];
function clip(a,b){let t0=0,t1=1;const dx=b[0]-a[0],dy=b[1]-a[1];
  for(const [p,q] of [[-dx,a[0]-x0],[dx,x1-a[0]],[-dy,a[1]-y0],[dy,y1-a[1]]]){
    if(Math.abs(p)<1e-12){if(q<0)return null}else{const r=q/p;if(p<0)t0=Math.max(t0,r);else t1=Math.min(t1,r)}}
  if(t0>=t1-1e-9)return null;return[[a[0]+t0*dx,a[1]+t0*dy],[a[0]+t1*dx,a[1]+t1*dy]];}
const segs={a:[],d:[],r:[]},seen=new Set();
for(let i=-1;i<=2;i++)for(let j=-1;j<=2;j++)for(const g of G)for(const [a,b,k] of TS){
  let A=g(...a),C=g(...b);A=[A[0]+24*i,A[1]+24*j];C=[C[0]+24*i,C[1]+24*j];
  const c=clip(A,C);if(!c)continue;
  const key=[c[0],c[1]].map(p=>p.map(n=>n.toFixed(2)).join(',')).sort().join('|');
  if(seen.has(key))continue;seen.add(key);segs[k].push(c);}
const ctr=[12,12],dist=s=>Math.hypot((s[0][0]+s[1][0])/2-ctr[0],(s[0][1]+s[1][1])/2-ctr[1]);
for(const k in segs)segs[k].sort((p,q)=>dist(p)-dist(q));
const ln=(a,b,attr,i,n)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" pathLength="1" ${attr}${i!=null?` style="animation-delay:${(i/n*1.6).toFixed(2)}s"`:''}/>`;

function layers(step){
  const L=[];const cur=k=>k===step?' draw actual':(k<step?' previo':'');const dim=k=>(step>4&&k<4)?' dim':'';
  // 1 cuadrícula
  let g=`<g class="${step===1?'fade actual':'previo'}${step>=4?' dim':''}" fill="none">`;
  for(let i=0;i<=29;i++){g+=`<line x1="${i-2.5}" y1="-2.5" x2="${i-2.5}" y2="26.5" stroke="#9cbbd6" stroke-width="0.03"/><line x1="-2.5" y1="${i-2.5}" x2="26.5" y2="${i-2.5}" stroke="#9cbbd6" stroke-width="0.03"/>`;}
  for(const c of [0,5,12,17,24,29]){g+=`<line x1="${c-2.5}" y1="-2.5" x2="${c-2.5}" y2="26.5" stroke="#2b4f73" stroke-width="0.09"/><line x1="-2.5" y1="${c-2.5}" x2="26.5" y2="${c-2.5}" stroke="#2b4f73" stroke-width="0.09"/>`;}
  g+='</g>';
  if(step===1){ // cotas 5-7-5-7-5
    const m=[0,5,12,17,24,29];for(let i=0;i<5;i++)g+=`<text x="${(m[i]+m[i+1])/2-2.5}" y="-3" font-size="1.2" text-anchor="middle" fill="#2b4f73" font-family="'Alegreya Sans',sans-serif">${m[i+1]-m[i]}</text>`;
  }
  L.push(g);
  // 2 estrellas
  if(step>=2){let s=`<g class="${cur(2)}${step>=4?' dim':''}" fill="none" stroke="#b5444b" stroke-width="0.09">`,n=0;
    const C=[0,12,24];const tot=18;
    for(const cy of C)for(const cx of C){
      s+=`<polygon pathLength="1" points="${cx-2.5},${cy-2.5} ${cx+2.5},${cy-2.5} ${cx+2.5},${cy+2.5} ${cx-2.5},${cy+2.5}" style="animation-delay:${(n++/tot*1.4).toFixed(2)}s"/>`;
      s+=`<polygon pathLength="1" points="${cx},${cy-3.5} ${cx+3.5},${cy} ${cx},${cy+3.5} ${cx-3.5},${cy}" style="animation-delay:${(n++/tot*1.4).toFixed(2)}s"/>`;}
    L.push(s+'</g>');}
  // 3 prolongar diagonales
  if(step>=3){let s=`<g class="${step===3?'fade actual':'previo'}${step>=4?' dim':''}" stroke="#b5444b" stroke-width="0.06" stroke-dasharray="0.35 0.2" fill="none" clip-path="url(#tzclip)">`;
    for(let k=-2;k<=6;k++)for(const e of [-3.5,3.5]){const c=12*k+e;
      s+=`<line x1="-2.5" y1="${c+2.5}" x2="26.5" y2="${c-26.5}"/><line x1="-2.5" y1="${-2.5-c}" x2="26.5" y2="${26.5-c}"/>`;}
    L.push(s+'</g>');}
  // 4-6 remarcar
  const parts=[['a',4],['d',5],['r',6]];
  for(const [k,n] of parts){if(step<n)continue;
    let s=`<g class="${cur(n)}" stroke="#1b1b1b" stroke-width="0.17" stroke-linecap="round" fill="none">`;
    segs[k].forEach((q,i)=>s+=ln(q[0],q[1],'',step===n?i:null,segs[k].length));L.push(s+'</g>');}
  return L.join('');
}
const STEPS=[
 {h:'La cuadrícula',t:'Dibuja una cuadrícula de 29 × 29 cuadros. Remarca las divisiones alternando 5 y 7 cuadros: 5-7-5-7-5. Así quedan nueve cuadrados de 5 × 5, uno en cada cruce de las bandas estrechas.',c:'Con un cuadro de 6,5 mm, el módulo mide unos 19 cm y cabe en un A4. Usa un lápiz duro (2H) y trazo muy suave.'},
 {h:'Las estrellas de ocho puntas',t:'En cada cuadrado de 5 dibuja una estrella: el propio cuadrado y, encima, un rombo con el mismo centro, girado 45°, cuyas puntas sobresalen un cuadro por cada lado (3,5 cuadros desde el centro).',c:'Es la versión en cuadrícula de la estrella de dos cuadrados que en la página 133 se traza con compás.'},
 {h:'Prolongar los lados',t:'Prolonga los lados de las estrellas. Los lados del cuadrado coinciden con las líneas 5-7 que ya tienes. Los del rombo se convierten en diagonales que cruzan todo el módulo.',c:'Todas las líneas del dibujo final están en esta red: horizontales, verticales y diagonales a 45°.'},
 {h:'Remarcar: rectas',t:'Empieza a remarcar el lazo. Primero, los tramos horizontales y verticales: rodean las estrellas y forman el cuadrado alrededor de la estrella central.',c:'Remarca con un lápiz más blando (HB o 2B). Las líneas de construcción quedan atenuadas.'},
 {h:'Remarcar: diagonales largas',t:'Remarca las diagonales largas. Salen de las puntas de los rombos de las esquinas y atraviesan el módulo hasta las estrellas de los lados.',c:'Fíjate en que cada diagonal pasa justo por la punta de una estrella vecina.'},
 {h:'Remarcar: remates',t:'Añade los remates cortos a 45°. Unen las rectas con las diagonales y dibujan las puntas en V de las estrellas. Con esto el lazo forma cintas continuas y cerradas.',c:'Si una línea se queda suelta, falta algún remate: cada cinta tiene que seguir sin cortes.'},
 {h:'Dar ancho a la cinta',t:'Convierte cada línea en una cinta: dibuja una paralela a cada lado del trazo, a la misma distancia. Después borra la línea central y las de construcción.',c:'Una cinta de algo más de medio cuadro de ancho es la proporción del alicatado. Calcula el ancho con el recuadro de la página 134.'},
 {h:'Entrelazar',t:'En cada cruce, una cinta pasa por encima y la otra por debajo. Recorre cada cinta alternando: encima, debajo, encima… y borra los trozos de la que queda debajo.',c:'Si alternas bien en una cinta, las demás encajan solas.'},
 {h:'Los colores del original',t:'Ya puedes pintar. Las estrellas y los alfardones en negro y las piezas en V en verde reproducen el zócalo del patio.',c:'Prueba antes las combinaciones en «5 · Pintar».'}
];
window.LAZO_PASOS=STEPS.length;
if(EN&&PAT_EN.lazo8)STEPS.forEach((q,i)=>Object.assign(q,PAT_EN.lazo8.pasos[i]||{}));
let step=1;
// v2.0: el mismo reproductor sirve para las construcciones básicas (window.MODO.c) y empieza por el objetivo (paso 0)
window.MODO=window.MODO||{c:null};
const lt=x=>Array.isArray(x)?(EN?x[1]:x[0]):x;
const metB=()=>!MODO.c&&PAT.pasosB&&(()=>{try{return localStorage.getItem('laceria-metodo-'+PAT.id)==='B'}catch(e){return false}})();
const pasos=()=>MODO.c?MODO.c.pasos.map(q=>({h:lt(q.h),t:lt(q.t),c:''})):(PAT.id==='lazo8'?STEPS:(metB()?PAT.pasosB:PAT.pasos));
const clave=()=>MODO.c?'laceria-paso-c-'+MODO.c.id:(PAT.id==='lazo8'?'laceria-paso':'laceria-paso-'+PAT.id+(metB()?'-B':''));
function leerPaso(){step=0;try{const v=localStorage.getItem(clave());const s=+v;if(v!==null&&s>=0&&s<=pasos().length)step=s;}catch(e){}}
leerPaso();
const white={cols:Array(9).fill('#ffffff'),ribbon:'#ffffff',outline:'#222222',rw:0.62,ow:0.08};
// Paso actual en azul intenso y más grueso; lo ya trazado, en gris claro. Así se distinguen sin depender del color.
function marcarPaso(){const raiz=document.querySelector('#tzsvg .capas>.nuevo')||document.getElementById('tzsvg');
  const pinta=(sel,fn)=>raiz.querySelectorAll(sel).forEach(g=>[g,...g.querySelectorAll('*')].forEach(e=>{const st=e.getAttribute('stroke');if(!st||st==='none')return;const f=e.getAttribute('fill');if(f&&f!=='none'&&e.tagName!=='g')return;fn(e);}));
  pinta('.previo',e=>{e.setAttribute('stroke','#a7a196');});
  pinta('.actual',e=>{e.setAttribute('stroke','#1d4ed8');const w=parseFloat(e.getAttribute('stroke-width'));if(w)e.setAttribute('stroke-width',+(w*1.5).toFixed(3));});
  const hay=!!raiz.querySelector('.previo')&&!!raiz.querySelector('.actual');document.getElementById('leyenda-paso').hidden=!hay;}
// ---------- Medidas en papel en cada paso (v2.9): en cm, según el papel y los módulos elegidos en Teselar › En papel ----------
// [texto, texto en inglés, medida en unidades del libro]; 'rw' = ancho de la cinta
const MEDPASO={
  mexuar:{1:[['A (lado del cuadrado pequeño)','A (side of the small square)',1],['A√2 (su diagonal)','A√2 (its diagonal)',Math.SQRT2],['Lado del módulo','Side of the module',5*Math.SQRT2+2]],
    3:[['Puntas de la estrella, desde el centro (A + A√2)','Points of the star, from the center (A + A√2)',1+Math.SQRT2]]},
  damas36:{1:[['Radio de la circunferencia','Radius of the circle',Math.SQRT2],['Lado del cuadrado (el módulo)','Side of the square (the module)',2]],
    3:[['Distancia de las paralelas al centro','Distance of the parallels from the center',Math.SQRT1_2]],
    4:[['Distancia de cada recta al centro','Distance of each line from the center',3*Math.SQRT1_2-2],['Ancho de cada barra (A)','Width of each bar (A)',6*Math.SQRT1_2-4]],
    5:[['Distancia de las paralelas al centro','Distance of the parallels from the center',5*Math.SQRT1_2-3],['Y de las otras','And of the others',3-3*Math.SQRT1_2]],
    6:[['Radio AB','Radius AB',4*Math.SQRT2-5],['Radio de la circunferencia menor','Radius of the smaller circle',(3*Math.SQRT1_2-2)/Math.sin(Math.PI/8)]],
    11:[['A (ancho de las barras del paso 4)','A (width of the bars of step 4)',6*Math.SQRT1_2-4],['Ancho de la cinta (A/4)','Strap width (A/4)','rw']]},
  damas37:{1:[['Lado del cuadrado','Side of the square',2],['Radio de la circunferencia y de las semicircunferencias','Radius of the circle and of the semicircles',1]],
    2:[['Lado de los hexágonos','Side of the hexagons',1],['Distancia de sus lados al centro','Distance of their sides from the center',Math.sqrt(3)/2]],
    3:[['Distancia de los lados de los triángulos al centro','Distance of the sides of the triangles from the center',0.5]],
    4:[['Puntos de la estrella, desde el centro','Points of the star, from the center',1/Math.sqrt(3)],['Cada recta, desde el centro','Each line, from the center',Math.cos(5*Math.PI/12)/Math.sqrt(3)]],
    5:[['Radio de las circunferencias de las esquinas','Radius of the corner circles',Math.SQRT2*(1-Math.sqrt(3)/2)]],
    8:[['A (entre dos brazos paralelos)','A (between two parallel arms)',2*Math.cos(5*Math.PI/12)/Math.sqrt(3)],['Ancho de la cinta (A/4)','Strap width (A/4)','rw']]},
  jambas31:{1:[['Lado del cuadrado','Side of the square',2],['Radio de la circunferencia','Radius of the circle',1]],
    3:[['Distancia de las rectas al centro','Distance of the lines from the center',1-Math.SQRT1_2]],
    5:[['Radio AB','Radius AB',Math.hypot(0.5,Math.SQRT1_2-0.5)],['Radio CD','Radius CD',Math.SQRT1_2-Math.hypot(0.5,Math.SQRT1_2-0.5)],['Radio EF','Radius EF',Math.hypot(0.5,Math.SQRT1_2-0.5)-(1-Math.SQRT1_2)]],
    6:[['Centros de las ruedas, desde el centro','Centers of the wheels, from the center',Math.hypot(Math.SQRT1_2,1-Math.SQRT1_2)]],
    12:[['Lado de los cuadrados de la estrella (ancho del zafate)','Side of the squares of the star (zafate width)',2*(Math.SQRT1_2-Math.hypot(0.5,Math.SQRT1_2-0.5))*Math.cos(3*Math.PI/8)]]},
  reyes29:{1:[['Radio de la circunferencia','Radius of the circle',1]],
    2:[['Lado del hexágono','Side of the hexagon',1]],
    4:[['Lados de los triángulos, desde el centro','Sides of the triangles, from the center',Math.sqrt(3)/4]],
    6:[['Puntas de la estrella de doce, desde el centro','Points of the twelve-pointed star, from the center',Math.sqrt(3)/4/Math.SQRT1_2],['Cada recta, desde el centro (medio ancho del zafate)','Each line, from the center (half the zafate width)',Math.sqrt(3)/4/Math.SQRT1_2*Math.cos(5*Math.PI/12)]],
    7:[['Lados del hexágono girado, desde el centro','Sides of the turned hexagon, from the center',Math.sqrt(3)/2-Math.sqrt(3)/4/Math.SQRT1_2*Math.cos(5*Math.PI/12)]],
    8:[['Lado del nuevo hexágono','Side of the new hexagon',Math.sqrt(3)/2]]},
  reyes28:{1:[['Lado del cuadrado','Side of the square',2],['Radio de la circunferencia','Radius of the circle',1]],
    2:[['Radio de los arcos','Radius of the arcs',1],['Los arcos cortan las diagonales, desde el centro, a','The arcs cut the diagonals, from the center, at',Math.SQRT2-1]],
    3:[['Las prolongaciones llegan al lado del cuadrado, desde el eje, a','The extensions reach the side of the square, from the axis, at',2-Math.SQRT2]],
    4:[['Puntas de la estrella de ocho en los ejes, desde el centro','Points of the eight-pointed star on the axes, from the center',Math.SQRT2-1]]},
  taca:{1:[['Radio de la circunferencia','Radius of the circle',1],['Lado del cuadrado','Side of the square',2]],
    2:[['Distancia de las paralelas al centro','Distance of the parallels from the center',Math.SQRT1_2]],
    3:[['Vértices del octógono central, desde el centro','Vertices of the central octagon, from the center',Math.SQRT1_2/Math.cos(Math.PI/8)]],
    4:[['Vértices del nuevo octógono central, desde el centro','Vertices of the new central octagon, from the center',(1-Math.SQRT1_2)/Math.cos(Math.PI/8)],['Rectas del segundo octógono estrellado, desde el centro','Lines of the second star octagon, from the center',(1-Math.SQRT1_2)*Math.tan(Math.PI/8)]]},
  felipe:{1:[['Radio de la circunferencia','Radius of the circle',Math.SQRT2],['Lado de los cuadrados inscritos','Side of the inscribed squares',2]],
    2:[['Los ocho puntos de corte, desde el centro','The eight crossing points, from the center',1/Math.cos(Math.PI/8)]],
    3:[['Distancia de las ocho rectas al centro','Distance of the eight lines from the center','G.dB']],
    4:[['Radio de las circunferencias pequeñas','Radius of the small circles','G.rho']],
    5:[['Lado del cuadrado del marco','Side of the frame square','G.s2'],['Del centro a cada vértice del rombo','From the center to each vertex of the rhombus','G.q']],
    8:[['Ancho de la cinta','Strap width','rw']],9:[['Ancho de la cinta','Strap width','rw']]},
  barca:{1:[['Lado del cuadrado de 8 × 8','Side of the 8 × 8 square',8],['Lado de cada cuadro y radio de la circunferencia','Side of each square and radius of the circle',1]],
    2:[['Distancia de cada paralela al centro','Distance of each parallel from the center',Math.SQRT1_2]],
    3:[['Distancia de las paralelas al centro','Distance of the parallels from the center',Math.SQRT1_2]],
    4:[['Distancia de las paralelas al centro','Distance of the parallels from the center',1+Math.SQRT1_2]],
    5:[['Las paralelas cortan los ejes, desde el centro, a','The parallels cut the axes, from the center, at',1+Math.SQRT2]],
    6:[['Distancia de las paralelas al centro','Distance of the parallels from the center',1+3*Math.SQRT1_2]],
    8:[['A (entre las rectas del paso 4)','A (between the lines of step 4)',2+Math.SQRT2],['B = A/10','B = A/10',(2+Math.SQRT2)/10],['Ancho de la cinta (2B)','Strap width (2B)','rw']]},
  arrayanes:{1:[['Radio de la circunferencia (y de los arcos)','Radius of the circle (and of the arcs)',1]],
    2:[['Lado del hexágono','Side of the hexagon',1]],
    3:[['Radio de la circunferencia tangente','Radius of the tangent circle',Math.sqrt(3)/2]],
    8:[['Ancho de la cinta','Strap width','rw']]},
  zaguan2:{1:[['Lado del cuadrado de 8 × 8','Side of the 8 × 8 square',8],['Lado de cada cuadro','Side of each square',1],['Radio de las circunferencias (2 cuadros)','Radius of the circles (2 squares)',2]],
    4:[['Radio de los cuartos de circunferencia','Radius of the quarter circles',Math.SQRT2]]}};
function medPaso(){const el=document.getElementById('stepm');if(!el)return;
  if(MODO.c||!window.papelActual){el.hidden=true;return;}
  const P=window.papelActual();if(!P){el.hidden=true;return;}
  // 3.17: sin papel elegido no se dan medidas (las de antes no coincidían con las de «1 · Tu papel»)
  if(!P.ext){el.innerHTML=`<p class="mp-t">${icono('regla')}<b>${tr('Tu papel','Your paper')}</b> <span>· ${tr('aún sin elegir','not chosen yet')}</span></p><p>${tr('Elige el papel y el tamaño de la pieza y aquí verás cuánto mide cada cosa en centímetros y dónde va en la hoja.','Choose the paper and the size of the piece and you will see here how long each thing is in centimetres and where it goes on the sheet.')}</p><p><a class="mp-ir" href="alicatados.html#e/${PAT.id}/proyecto">${tr('Elegir el papel en «1 · Tu papel»','Choose the paper in «1 · Your paper»')}</a></p>`;el.hidden=false;return;}
  const kl=PAT.k||1,cmv=v=>window.cmPapel(v*kl*P.G.k);
  const val=v=>{if(v==='rw')return window.cmPapel(PAT.rw*P.G.k);if(typeof v==='string'&&v.startsWith('G.')){const G=PAT.G||{},n=v.slice(2);return cmv(n==='s2'?2*G.s:G[n]);}return cmv(v);};
  let L=(!metB()&&step>0&&MEDPASO[PAT.id]&&MEDPASO[PAT.id][step])?MEDPASO[PAT.id][step].map(([a,b,v])=>[tr(a,b),val(v)]):null;
  if(!L){L=step===0?P.med:P.med.slice(0,1);
    // 3.17: en el primer paso, dónde va la pieza del centro en la hoja (como en «Tu papel»)
    if(step===0&&P.ext){let X=null;try{X=(JSON.parse(localStorage.getItem('mosaicos-papel-trazar')||'{}'))[PAT.id];}catch(e){}if(X&&X.w&&X.h)L=[[(X.cx!=null?tr('La primera pieza de tu obra','The first piece of your artwork'):tr('La pieza del centro, en el centro de tu hoja','The middle piece, in the middle of your sheet')),tr(`${window.cmPapel(+(X.cx!=null?X.cx:X.w/2).toFixed(1)*10)} del borde izquierdo · ${window.cmPapel(+(X.cy!=null?X.cy:X.h/2).toFixed(1)*10)} del de arriba`,`${window.cmPapel(+(X.cx!=null?X.cx:X.w/2).toFixed(1)*10)} from the left edge · ${window.cmPapel(+(X.cy!=null?X.cy:X.h/2).toFixed(1)*10)} from the top`)]].concat(L);}
    // 3.5: en los pasos sin medidas propias (los de cuadrícula), también cuánto mide el módulo entero
    if(step>0&&P.R&&P.R.red){const a=Math.hypot(...P.R.red.A)*P.G.k,b=Math.hypot(...P.R.red.B)*P.G.k;L=L.concat([[tr('Cada módulo','Each module'),Math.abs(a-b)<0.05?tr(`${window.cmPapel(a)} de lado`,`${window.cmPapel(a)} per side`):`${window.cmPapel(a).replace(' cm','')} × ${window.cmPapel(b)}`]]);}}
  // 3.16: el papel se elige en «1 · Tu papel»; aquí solo se resume, con un enlace para cambiarlo allí
  // 3.27: si la pieza no es cuadrada, se dice dónde verla (los pasos siguen el recuadro del libro)
  let notaPieza='';if(step>0&&P.R&&P.R.red){const a=Math.hypot(...P.R.red.A),b=Math.hypot(...P.R.red.B);if(Math.abs(a-b)>1e-6*Math.max(a,b))notaPieza=`<p class="mp-nota">${tr('Los pasos siguen el recuadro del libro; la pieza que se repite (un rectángulo) la ves marcada en «3 · Teselar».','The steps follow the book’s frame; the repeating piece (a rectangle) is marked in «3 · Tessellate».')}</p>`;}
  el.innerHTML=`<p class="mp-t">${icono('regla')}<b>${tr('Tu papel','Your paper')}</b> <span>· ${P.desc}</span></p><ul>`+L.map(([t,v])=>`<li>${t}: <b>${v}</b></li>`).join('')+'</ul>'+notaPieza+`<p class="mp-mas"><button type="button" class="enlace" id="mp-cambiar">${tr('Cambiar en «1 · Tu papel»','Change it in «1 · Your paper»')}</button></p>`;
  el.hidden=false;
  document.getElementById('mp-cambiar').onclick=()=>{location.replace('alicatados.html#e/'+PAT.id+'/proyecto');};}
let vistaObj='mosaico'; // 3.54: en el objetivo, «Mosaico» (2 × 2) o «Módulo» (la pieza que se repite, grande)
function pintarVistaObj(){
  let g=document.getElementById('vista-obj');
  if(!g){const m=document.querySelector('#tab-trazado .stage');if(!m)return;g=document.createElement('div');g.className='vista-obj';g.id='vista-obj';g.setAttribute('role','group');g.setAttribute('aria-label',tr('Qué ver del objetivo','What to see of the goal'));
    g.innerHTML=`<button type="button" data-vo="mosaico">${tr('Mosaico','Tiling')}</button><button type="button" data-vo="modulo">${tr('Módulo','Module')}</button>`;
    g.addEventListener('click',e=>{const b=e.target.closest('[data-vo]');if(!b)return;vistaObj=b.dataset.vo;show();b.focus();});
    const d=document.getElementById('tzsvg');m.insertBefore(g,d?d.nextSibling:null);} // 4.2: al pie del dibujo, dentro de su marco y pequeño; el único bloque grande es «Empezar»
  g.hidden=!(step===0&&!MODO.c);
  g.querySelectorAll('[data-vo]').forEach(b=>{const on=b.dataset.vo===vistaObj;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});}
let tinta=false; // v2.18: «Entintar» enseña qué se repasa con tinta; cualquier cambio de paso vuelve al trazado
function show(){
  tinta=false;pintarTintaUI();
  const PS=pasos(),N=PS.length;if(step>N)step=N;if(step<0)step=0;
  try{localStorage.setItem(clave(),step)}catch(e){}
  if(!MODO.c&&step===N)HECHO.marca(PAT.id,'t');pintarHecho(!MODO.c&&step===N);
  const obj={h:tr('El objetivo','The goal'),t:MODO.c?tr('Esta es la figura que vas a construir. Pulsa «Empezar» para ver el primer paso.','This is the figure you are going to construct. Tap “Start” to see the first step.'):tr(`Este es el mosaico que vas a dibujar, con los colores ${PAT.coleccion==='alhambra'?'de la Alhambra':'del Alcázar'}. Pulsa «Empezar» para ver el primer paso.`,`This is the mosaic you are going to draw, in the ${PAT.coleccion==='alhambra'?'Alhambra':'Alcázar'} colors. Tap “Start” to see the first step.`),c:matchMedia('(pointer:coarse)').matches?tr('También puedes deslizar el dibujo para cambiar de paso.','You can also swipe the drawing to change step.'):''} // v2.15: con ratón no se desliza; ahí ya está el aviso de las flechas del teclado;
  if(step===0&&!MODO.c&&vistaObj==='modulo')obj.t=tr('Este es el módulo: la pieza mínima que se repite (su contorno va a rayas). Dibujando solo esta pieza y repitiéndola, sale todo el mosaico. Pulsa «Empezar» para ver el primer paso.','This is the module: the smallest piece that repeats (its outline is dashed). Draw only this piece and repeat it, and the whole tiling appears. Tap “Start” to see the first step.');
  const s=step===0?obj:PS[step-1];
  const etq=step===0?tr('Antes de empezar','Before you start'):tr(`Paso ${step} de ${N}`,`Step ${step} of ${N}`);
  document.getElementById('stepn').textContent=etq;
  document.getElementById('paso-chip').textContent=step===0?tr('La figura terminada','The finished figure'):etq+' · '+s.h;
  document.getElementById('steph').textContent=s.h;document.getElementById('stept').textContent=s.t;document.getElementById('stepc').textContent=s.c||'';try{medPaso();}catch(e){}try{pintarComprobar(PS);}catch(e){}
  let svg;
  if(step===0){
    if(MODO.c)svg=consSvg(MODO.c,0,true);
    else{const mod=vistaObj==='modulo',pal=Object.values(PAT.paletas)[0],[vx,vy,vw,vh]=PAT.vistas[mod?'mod':'2x2'];
      let lz=renderLazo(datos(PAT),{x0:vx,y0:vy,w:vw,h:vh,cols:pal.cols,over:{},ribbon:pal.ribbon,outline:pal.outline,rw:PAT.rw,ow:PAT.ow,interlace:PAT.tipo!=='mosaico'}).replace('<svg ','<svg style="pointer-events:none" ');
      // 3.54: «Módulo» enseña la pieza mínima que se repite, grande, con su contorno a rayas (el módulo va de 0,0 a W,H; la vista lleva un margen)
      if(mod){const i=lz.lastIndexOf('</svg>');lz=lz.slice(0,i)+`<rect x="0" y="0" width="${vw+2*vx}" height="${vh+2*vy}" fill="none" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4" vector-effect="non-scaling-stroke"/>`+lz.slice(i);}
      svg=`<div class="fade">${lz}</div>`;}}
  else if(MODO.c)svg=consSvg(MODO.c,step);
  else if(PAT.id!=='lazo8')svg=PATRONES.dibujarPaso(PAT,step,renderLazo,PS);
  else if(step<=6){svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3.5 -4.5 31 31.5" width="100%"><rect x="-2.5" y="-2.5" width="29" height="29" fill="#fffefa"/><defs><clipPath id="tzclip"><rect x="-2.5" y="-2.5" width="29" height="29"/></clipPath></defs>${layers(step)}</svg>`;}
  else{const o={x0:-2.5,y0:-2.5,w:29,h:29,...white,interlace:step>=8,frame:true};
    if(step===9){const p=PRESETS['Alcázar'];o.cols=p.cols;o.ribbon=p.ribbon;o.outline=p.outline;}
    svg=`<div class="fade">${renderLazo(D_LAZO,o).replace('<svg ','<svg style="pointer-events:none" ')}</div>`;}
  {const el=document.getElementById('tzsvg'),viejo=el.querySelector(':scope>.capas>.nuevo')||el;
   // si el dibujo nuevo entra con fundido, el anterior se queda debajo (quieto) hasta que termina
   if(/^<div class="fade">/.test(svg)&&step>0&&el.innerHTML){const v=(viejo===el?el.innerHTML:viejo.innerHTML).replace(/ class="([^"]*)"/g,(m,c)=>{const k=c.split(/\s+/).filter(x=>x&&x!=='draw'&&x!=='fade').join(' ');return k?` class="${k}"`:'';});
     el.innerHTML=`<div class="capas"><div class="viejo" aria-hidden="true">${v}</div><div class="nuevo">${svg}</div></div>`;
     clearTimeout(show.tv);show.tv=setTimeout(()=>{const x=el.querySelector('.capas>.viejo');if(x)x.remove();},1000);}
   else el.innerHTML=svg;}
  const foco=document.activeElement&&document.activeElement.id;
  document.getElementById('dots').innerHTML=`<button data-step="0" class="${step===0?'on':''}" title="${obj.h}" aria-label="${obj.h}"${step===0?' aria-current="step"':''}>★</button>`+PS.map((_,i)=>`<button data-step="${i+1}" class="${i+1===step?'on':''}" title="${PS[i].h}" aria-label="${tr('Paso','Step')} ${i+1}: ${PS[i].h}"${i+1===step?' aria-current="step"':''}>${i+1}</button>`).join('');
  {const ds=document.getElementById('dots'),on=ds.querySelector('.on');if(on&&ds.scrollWidth>ds.clientWidth)ds.scrollLeft=on.offsetLeft-ds.offsetLeft-(ds.clientWidth-on.offsetWidth)/2;} // 3.8: en el móvil los pasos van en una fila; el actual queda a la vista
  {const m=document.getElementById('metodo'),hay=!MODO.c&&!!PAT.pasosB;m.hidden=!hay;if(hay)m.querySelectorAll('[data-met]').forEach(b=>{const on=(b.dataset.met==='B')===!!metB();b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});}
  pintarVistaObj();marcarPaso();
  document.getElementById('tzsvg').setAttribute('aria-label',step===0?obj.h:tr(`Dibujo del paso ${step}: ${s.h}`,`Drawing for step ${step}: ${s.h}`));
  document.getElementById('prev').disabled=step===0;
  document.getElementById('next').textContent=step===0?tr('Empezar ›','Start ›'):tr('Siguiente ›','Next ›');
  const sigC=MODO.c?CONS.L[CONS.L.indexOf(MODO.c)+1]:null;
  document.getElementById('gocolor').textContent=MODO.c?(sigC?tr('Siguiente construcción ›','Next construction ›'):tr('Volver a la lista','Back to the list')):tr('Siguiente: teselar ›','Next: tessellate ›');
  const ult=step===N;document.getElementById('next').hidden=ult;document.getElementById('gocolor').hidden=!ult;
  if(ult&&foco==='next')document.getElementById('gocolor').focus();
  if(typeof pintarTrazos==='function')pintarTrazos();
}
// «Comprueba antes de seguir» (v2.18): lo que se puede mirar con la regla o el compás antes de pasar de paso
function pintarComprobar(PS){const el=document.getElementById('stepok');if(!el)return;
  if(MODO.c||step===0){el.hidden=true;return;}
  let ancho=null;try{const P=window.papelActual&&window.papelActual();if(P&&P.ext&&PAT.tipo==='cinta')ancho=window.cmPapel(PAT.rw*P.G.k);}catch(e){}
  const L=comprobaciones(PAT,step,PS,!!metB(),ancho);if(!L.length){el.hidden=true;return;}
  el.innerHTML=`<p class="ok-t">${icono('hecho')}<b>${tr('Comprueba antes de seguir','Check before you go on')}</b></p><ul>`+L.map(t=>`<li>${t}</li>`).join('')+'</ul>';el.hidden=false;}
// «Entintar» (v2.18)
function svgTinta(){
  if(PAT.id==='lazo8'){const o={x0:-2.5,y0:-2.5,w:29,h:29,...white,outline:'#111111',ow:0.11,interlace:true,frame:true};
    const g=PATRONES.lapiz(layers(3).replace(/ clip-path="[^"]*"/g,''),1);
    return renderLazo(D_LAZO,o).replace('<svg ','<svg style="pointer-events:none" ').replace(/<\/svg>\s*$/,`<defs><clipPath id="tzclip3"><rect x="-2.5" y="-2.5" width="29" height="29"/></clipPath></defs><g class="tinta-lapiz" stroke-dasharray="0.22 0.16" clip-path="url(#tzclip3)">${g}</g></svg>`);}
  return PATRONES.dibujarTinta(PAT,renderLazo,pasos());}
function pintarTintaUI(){const b=document.getElementById('tinta-on'),p=document.getElementById('tinta-panel');if(!b)return;
  b.hidden=!!MODO.c;b.setAttribute('aria-pressed',tinta);b.classList.toggle('on',tinta);p.hidden=!tinta;
  document.querySelector('#tab-trazado .tzside').classList.toggle('entintando',tinta);}
function verTinta(){tinta=true;pintarTintaUI();const cinta=PAT.tipo==='cinta';
  let ancho=null;try{const P=window.papelActual&&window.papelActual();if(P&&P.ext&&cinta)ancho=window.cmPapel(PAT.rw*P.G.k);}catch(e){}
  const el=document.getElementById('tzsvg');el.innerHTML=`<div class="fade">${svgTinta()}</div>`;
  el.setAttribute('aria-label',tr('Qué se repasa con tinta: el dibujo final, en trazo grueso; el lápiz de la construcción, fino y a rayas','What to ink: the final drawing in a thick line; the construction pencil, thin and dashed'));
  document.getElementById('paso-chip').textContent=tr('Entintar','Inking');document.getElementById('leyenda-paso').hidden=true;
  const m=(d,w)=>`<svg class="tinta-m" viewBox="0 0 34 10" width="34" height="10" aria-hidden="true" focusable="false"><line x1="2" y1="5" x2="32" y2="5" stroke="currentColor" stroke-width="${w}" stroke-linecap="round"${d?' stroke-dasharray="4 3"':''}/></svg>`;
  const L=[tr('Repasa con tinta solo las líneas gruesas y continuas: son el dibujo definitivo.','Go over only the thick, solid lines in ink: they are the final drawing.'),
    cinta?tr('En cada cruce, la cinta que pasa por debajo se corta a los dos lados de la que pasa por encima: levanta la pluma al llegar y sigue al otro lado.','At every crossing, the strap that goes under stops on both sides of the one that goes over: lift the pen when you reach it and carry on at the other side.')+(ancho?tr(` La cinta mide ${ancho} de ancho en tu papel.`,` The strap is ${ancho} wide on your paper.`):'')
      :tr('Repasa cada pieza entera, de vértice a vértice: todas quedan cerradas.','Go over each whole piece, from vertex to vertex: they all end up closed.'),
    tr('Deja secar la tinta y borra el lápiz: la cuadrícula, las circunferencias y las líneas prolongadas.','Let the ink dry and rub out the pencil: the grid, the circles and the extended lines.')];
  document.getElementById('tinta-panel').innerHTML=`<p class="mp-t"><b>🖋 ${tr('Entintar','Inking')}</b></p><p class="tinta-ley"><span>${m(false,3.2)}${tr('Con tinta','In ink')}</span><span>${m(true,1.2)}${tr('Lápiz: se borra','Pencil: rub it out')}</span></p><ol>`+L.map(t=>`<li>${t}</li>`).join('')+`</ol><div class="ops"><button type="button" id="tinta-off">${tr('Volver al paso','Back to the step')}</button></div>`;
  document.getElementById('tinta-off').onclick=()=>{show();document.getElementById('tinta-on').focus();};
  if(typeof pintarTrazos==='function')pintarTrazos();}
document.getElementById('tinta-on').onclick=()=>{if(tinta)show();else{verTinta();const p=document.getElementById('tinta-panel');if(matchMedia('(max-width:760px)').matches)p.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});}};
// ---------- Repasar a mano (v1.5): trazos guardados por patrón, en las coordenadas del dibujo ----------
const PR_KEY='laceria-practica-v1';let PR={},practicando=false,lapiz=false,actual=null;
try{PR=JSON.parse(localStorage.getItem(PR_KEY)||'{}')||{};}catch(e){PR={};}
const prK=()=>MODO.c?'c-'+MODO.c.id:PAT.id+(metB()?'-B':'');
const trazos=()=>PR[prK()]||(PR[prK()]=[]);
function prGuardar(){try{localStorage.setItem(PR_KEY,JSON.stringify(PR))}catch(e){}}
function prSvg(){return document.querySelector('#tzsvg .nuevo svg')||document.querySelector('#tzsvg svg');}
function prAncho(sv){const vb=sv.viewBox.baseVal;return Math.max(vb.width,vb.height)/170;}
const pathD=pts=>{let d='M'+pts[0]+' '+pts[1];for(let i=2;i<pts.length;i+=2)d+='L'+pts[i]+' '+pts[i+1];return pts.length===2?d+'l0.001 0':d;};
function pintarTrazos(){const sv=prSvg();if(!sv)return;let g=sv.querySelector('.trazos');if(g)g.remove();
  g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','trazos');g.setAttribute('fill','none');g.setAttribute('stroke','#1f5f5b');
  g.setAttribute('stroke-width',prAncho(sv).toFixed(3));g.setAttribute('stroke-linecap','round');g.setAttribute('stroke-linejoin','round');
  g.innerHTML=trazos().map(t=>`<path d="${pathD(t)}"/>`).join('');sv.appendChild(g);
  const hay=trazos().length>0;$pr('pr-undo').hidden=!practicando&&!hay;$pr('pr-clear').hidden=!practicando&&!hay;$pr('pr-undo').disabled=!hay;$pr('pr-clear').disabled=!hay;}
const $pr=id=>document.getElementById(id);
function punto(e,sv){const m=sv.getScreenCTM();if(!m)return null;const p=sv.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(m.inverse());return[+q.x.toFixed(2),+q.y.toFixed(2)];}
function prModo(on){practicando=on;$pr('tzsvg').classList.toggle('practicando',on);$pr('pr-on').setAttribute('aria-pressed',on);$pr('pr-on').classList.toggle('on',on);
  $pr('pr-on').textContent=on?tr('✓ Terminar de repasar','✓ Stop tracing'):tr('✏️ Repasar a mano','✏️ Trace by hand');$pr('pr-hint').hidden=!on;pintarTrazos();}
const tz=$pr('tzsvg');
tz.addEventListener('pointerdown',e=>{if(!practicando)return;if(e.pointerType==='pen')lapiz=true;if(lapiz&&e.pointerType==='touch')return;
  const sv=prSvg();if(!sv)return;const q=punto(e,sv);if(!q)return;e.preventDefault();try{tz.setPointerCapture(e.pointerId)}catch(err){}
  actual={id:e.pointerId,pts:[...q],el:document.createElementNS('http://www.w3.org/2000/svg','path')};
  let g=sv.querySelector('.trazos');if(!g){pintarTrazos();g=sv.querySelector('.trazos');}g.appendChild(actual.el);actual.el.setAttribute('d',pathD(actual.pts));});
tz.addEventListener('pointermove',e=>{if(!actual||e.pointerId!==actual.id)return;const sv=prSvg();if(!sv)return;
  const ev=e.getCoalescedEvents?e.getCoalescedEvents():[e];for(const c of (ev.length?ev:[e])){const q=punto(c,sv);if(!q)continue;const n=actual.pts.length;
    if(Math.hypot(q[0]-actual.pts[n-2],q[1]-actual.pts[n-1])<prAncho(sv)*0.35)continue;actual.pts.push(...q);}
  actual.el.setAttribute('d',pathD(actual.pts));});
function prFin(e){if(!actual||e.pointerId!==actual.id)return;const t=trazos();t.push(actual.pts);if(t.length>400)t.shift();actual=null;prGuardar();pintarTrazos();}
tz.addEventListener('pointerup',prFin);tz.addEventListener('pointercancel',prFin);
// Deslizar el dibujo a izquierda o derecha cambia de paso (no mientras se repasa)
let tx=null;
tz.addEventListener('touchstart',e=>{tx=(!practicando&&!tz.dataset.zoom&&e.touches.length===1)?[e.touches[0].clientX,e.touches[0].clientY]:null;},{passive:true});
tz.addEventListener('touchend',e=>{if(!tx)return;const t=e.changedTouches[0],dx=t.clientX-tx[0],dy=t.clientY-tx[1];tx=null;
  if(Math.abs(dx)<50||Math.abs(dy)>Math.abs(dx)*0.6)return;
  if(dx<0&&step<pasos().length){step++;show();window.verPaso&&verPaso();}else if(dx>0&&step>0){step--;show();window.verPaso&&verPaso();}},{passive:true});
let borrarArmado=0;
$pr('pr-on').onclick=()=>prModo(!practicando);
$pr('pr-undo').onclick=()=>{trazos().pop();prGuardar();pintarTrazos();};
$pr('pr-clear').onclick=()=>{const b=$pr('pr-clear');
  if(Date.now()-borrarArmado>4000){borrarArmado=Date.now();b.classList.add('peligro');b.textContent=tr('¿Borrar todo? Toca otra vez','Clear it all? Tap again');
    setTimeout(()=>{if(Date.now()-borrarArmado>=3900){b.classList.remove('peligro');b.textContent=tr('Borrar mi dibujo','Clear my drawing');}},4000);return;}
  borrarArmado=0;PR[prK()]=[];prGuardar();b.classList.remove('peligro');b.textContent=tr('Borrar mi dibujo','Clear my drawing');pintarTrazos();};
document.addEventListener('click',e=>{const t=e.target;
  if(t.dataset.step){step=+t.dataset.step;show();window.verPaso&&verPaso();}
  else if(t.id==='prev'&&step>0){step--;show();window.verPaso&&verPaso();}
  else if(t.id==='next'&&step<pasos().length){step++;show();window.verPaso&&verPaso();}
  else if(t.id==='replay'){show();}
  else if(t.closest&&t.closest('#gocolor')){
    if(MODO.c){const sig=CONS.L[CONS.L.indexOf(MODO.c)+1];location.hash=sig?'#c/'+sig.id:'#aprender';}
    else tab('teselar');}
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
// Método de trazado (compás o cuadrícula), para los alicatados que tienen los dos
document.getElementById('metodo').addEventListener('click',e=>{const b=e.target.closest('[data-met]');if(!b||!PAT.pasosB)return;
  try{localStorage.setItem('laceria-metodo-'+PAT.id,b.dataset.met)}catch(err){}leerPaso();show();b.focus();});
})();

