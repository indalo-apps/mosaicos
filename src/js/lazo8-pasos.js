// ---------- Los pasos del Lazo de 8 (5.0: aparte; los usan el Trazar de index.html y el del motor común) ----------
// Cuadrícula 5-7-5-7-5, estrellas, prolongar y remarcar (layers) y los nueve pasos (STEPS), con su inglés.
const LAZO8_PASOS=(function(){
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
 {h:'La cuadrícula',t:'Dibuja una cuadrícula de 29 × 29 cuadros. Remarca las divisiones alternando 5 y 7 cuadros: 5-7-5-7-5. Así quedan nueve cuadrados de 5 × 5, uno en cada cruce de las bandas estrechas.',c:'Con un cuadro de 0,65 cm, el módulo mide unos 19 cm y cabe en un A4. Usa un lápiz duro (2H) y trazo muy suave.'},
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
return {layers,STEPS};
})();
