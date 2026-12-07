// ---------- Dibujos del glosario (3.47): términos de arquitectura y técnica que no salen en los alicatados de la app ----------
// Esquemas propios (no copias de fotos ni de láminas). Se distinguen por claridad y grosor, no por color:
// t = trazo, o = lo resaltado (oscuro), m = medio, c = claro, p = papel. Caja de 100 × 100.
const GLO_DIB=(function(){
const K={t:'#2b2a26',o:'#1f5f5b',m:'#bdb39c',c:'#e6dfcf',p:'#fffdf8'};
const f=n=>+n.toFixed(2),pts=P=>P.map(p=>p.map(f).join(',')).join(' ');
const pol=(P,fill,sw=1)=>`<polygon points="${pts(P)}" fill="${fill}" stroke="${K.t}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const rect=(x,y,w,h,fill,sw=1)=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" stroke="${sw?K.t:'none'}" stroke-width="${sw}"/>`;
// línea gruesa con borde: viga, listón o par (primero el borde oscuro, luego el relleno)
const viga=(x1,y1,x2,y2,w,fill)=>`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${K.t}" stroke-width="${f(w+2)}"/><line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${fill}" stroke-width="${f(w)}"/>`;
const estrella8=(cx,cy,r)=>{const P=[];for(let k=0;k<16;k++){const a=Math.PI*k/8-Math.PI/2,rr=k%2?r*0.54:r;P.push([cx+rr*Math.cos(a),cy+rr*Math.sin(a)]);}return P;};
const D={
 // Techo plano de madera: las vigas (oscuras) y, entre ellas, las viguetas más finas, visto desde abajo
 alfarje(){let s=rect(0,0,100,100,K.p,0)+rect(4,6,92,88,K.c,1.4);
  for(let x=11;x<=89;x+=7.8)s+=rect(x-1.7,6,3.4,88,K.m,0.7);
  for(const y of [12,37,62,87]){s+=rect(4,y-4.5,92,9,K.o,1.2);for(let x=9;x<88;x+=12)s+=pol([[x,y],[x+3,y-2.4],[x+6,y],[x+3,y+2.4]],K.c,0.5);}
  return s;},
 // Casetones hundidos: el bisel de arriba y de la izquierda en claro, el de abajo y la derecha en oscuro
 artesonado(){let s=rect(0,0,100,100,K.m,1.4);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){const x=7+i*30,y=7+j*30,a=26,b=6;
   s+=pol([[x,y],[x+a,y],[x+a-b,y+b],[x+b,y+b]],K.c,0.7)+pol([[x,y],[x+b,y+b],[x+b,y+a-b],[x,y+a]],K.c,0.7)
    +pol([[x+a,y],[x+a,y+a],[x+a-b,y+a-b],[x+a-b,y+b]],K.o,0.7)+pol([[x,y+a],[x+b,y+a-b],[x+a-b,y+a-b],[x+a,y+a]],K.o,0.7)
    +rect(x+b,y+b,a-2*b,a-2*b,K.p,0.7)+pol(estrella8(x+a/2,y+a/2,6),K.m,0.6);}
  return s;},
 // Armadura de par y nudillo: dos pares inclinados, el nudillo entre ellos y el tirante abajo, sobre los muros
 armadura(){const ya=68,yc=14,xi=10,xd=90,yn=38,xn=xi+(50-xi)*(ya-yn)/(ya-yc);
  let s=rect(0,0,100,100,K.p,0)+rect(4,ya+6,14,22,K.c,1)+rect(82,ya+6,14,22,K.c,1);
  s+=`<path d="M2 ${ya-3} L50 ${yc-8} L98 ${ya-3}" fill="none" stroke="${K.m}" stroke-width="3"/>`;
  s+=viga(4,ya+3,96,ya+3,5,K.o)+viga(xi,ya,50,yc,5,K.o)+viga(xd,ya,50,yc,5,K.o)+viga(xn,yn,100-xn,yn,4.5,K.o);
  return s+rect(47,yc-3,6,6,K.m,1);},
 // En planta: la sala (clara) y, a un lado, la alcoba (más oscura), cerrada por tres lados y abierta por un arco
 alhania(){let s=rect(0,0,100,100,K.p,0)+rect(24,14,74,72,K.t,0)+rect(2,28,24,44,K.t,0)
  +rect(29,19,64,62,K.c,0)+rect(7,33,24,34,K.m,0)+rect(54,81,16,5,K.p,0);
  s+=`<path d="M29 33 Q35 50 29 67" fill="none" stroke="${K.t}" stroke-width="1.6" stroke-dasharray="3 2"/>`;
  return s;},
 // Sala cuadrada con cúpula, en alzado
 qubba(){let s=rect(0,0,100,100,K.p,0)+`<line x1="4" y1="92" x2="96" y2="92" stroke="${K.t}" stroke-width="1.4"/>`;
  s+=rect(22,50,56,42,K.c,1.4)+rect(26,43,48,7,K.m,1.2)+`<path d="M26 43 A24 27 0 0 1 74 43 Z" fill="${K.o}" stroke="${K.t}" stroke-width="1.4"/>`;
  s+=`<line x1="50" y1="16" x2="50" y2="7" stroke="${K.t}" stroke-width="1.6"/><circle cx="50" cy="9" r="2.2" fill="${K.m}" stroke="${K.t}"/>`;
  s+=`<path d="M42 92 V74 Q42 64 50 61 Q58 64 58 74 V92 Z" fill="${K.t}"/>`;
  for(const x of [30,64])s+=`<path d="M${x} 66 V60 Q${x+3} 56 ${x+6} 60 V66 Z" fill="${K.t}"/>`;
  return s;},
 // Gran arco apuntado en un marco: dentro, la bóveda en sombra y el muro del fondo
 iwan(){let s=rect(0,0,100,100,K.p,0)+rect(10,12,80,80,K.c,1.4)+rect(16,18,68,74,'none',0.8);
  s+=`<path d="M28 92 V50 Q28 27 50 21 Q72 27 72 50 V92 Z" fill="${K.o}" stroke="${K.t}" stroke-width="1.4"/>`;
  s+=`<path d="M40 92 V62 Q40 50 50 47 Q60 50 60 62 V92 Z" fill="${K.m}" stroke="${K.t}" stroke-width="1"/>`;
  s+=`<path d="M28 50 L40 62 M72 50 L60 62 M50 21 L50 47" stroke="${K.c}" stroke-width="0.9" fill="none"/>`;
  return s+`<line x1="4" y1="92" x2="96" y2="92" stroke="${K.t}" stroke-width="1.4"/>`;},
 // Celdas escalonadas que cuelgan unas de otras, de arriba abajo, como estalactitas
 mocarabe(){let s=rect(0,0,100,100,K.p,0);const w=23,h=27,filas=[];
  for(let r=0;r<4;r++){const y=4+r*22,o=(r%2)*w/2;for(let x=-w+o;x<100;x+=w)filas.push([r,x,y]);}
  filas.reverse().forEach(([r,x,y])=>{const fo=r%2?K.m:K.c;
   s+=pol([[x,y],[x+w,y],[x+w,y+h*0.55],[x+w/2,y+h],[x,y+h*0.55]],fo,0.9);
   s+=`<path d="M${f(x+5)} ${f(y+h*0.55)} V${f(y+8)} Q${f(x+w/2)} ${f(y+1.5)} ${f(x+w-5)} ${f(y+8)} V${f(y+h*0.55)} Z" fill="${K.o}" stroke="${K.t}" stroke-width="0.6"/>`;});
  return `<g>${s}</g>`;},
 // Azulejo de arista: arriba, visto de frente; abajo, cortado: las aristas en relieve separan los esmaltes
 arista(){let s=rect(0,0,100,100,K.p,0)+rect(29,3,42,42,K.c,2.2);
  s+=pol([[29,3],[41,3],[29,15]],K.m,2.2)+pol([[71,3],[59,3],[71,15]],K.m,2.2)+pol([[29,45],[41,45],[29,33]],K.m,2.2)+pol([[71,45],[59,45],[71,33]],K.m,2.2);
  s+=pol(estrella8(50,24,15),K.o,2.2);
  s+=`<line x1="8" y1="54" x2="92" y2="54" stroke="${K.m}" stroke-width="0.8" stroke-dasharray="2 2"/>`;
  s+=rect(8,76,84,14,K.m,1.2);const xs=[8,26,46,54,74,89];const gl=[K.c,K.o,K.c,K.o,K.c];
  for(let i=0;i<xs.length-1;i++)s+=rect(xs[i]+3,70.5,xs[i+1]-xs[i]-3,5.5,gl[i],0.6);
  xs.forEach(x=>{s+=rect(x,66,3,10,K.t,0);});
  return s;},
 // Listones clavados sobre una tabla: dos cuadrados cruzados que forman una estrella de ocho
 ataujerado(){let s=rect(0,0,100,100,K.c,1.4);for(let y=9;y<100;y+=9)s+=`<path d="M3 ${y} Q30 ${y-2} 55 ${y+1} T97 ${y}" fill="none" stroke="${K.m}" stroke-width="0.8"/>`;
  const sq=(a)=>{const P=[];for(let k=0;k<4;k++){const b=a+Math.PI/2*k;P.push([50+33*Math.cos(b),50+33*Math.sin(b)]);}return P;};
  const lados=[];for(const a of [Math.PI/4,0]){const P=sq(a);P.forEach((p,i)=>lados.push([p,P[(i+1)%4]]));}
  lados.forEach(([a,b])=>{s+=viga(a[0],a[1],b[0],b[1],5.5,K.o);});
  lados.forEach(([a])=>{s+=`<circle cx="${f(a[0])}" cy="${f(a[1])}" r="1.5" fill="${K.p}" stroke="${K.t}" stroke-width="0.6"/>`;});
  return s+rect(4,4,92,92,'none',3.5);},
 // Red de rombos de lados curvos que se montan unos en otros; uno, más grueso
 sebka(){let s=rect(0,0,100,100,K.p,0);const a=25,b=19,c=0.38;
  const rombo=(x,y)=>{const V=[[x,y-b],[x+a,y],[x,y+b],[x-a,y]],C=[x,y];let d=`M${f(V[0][0])} ${f(V[0][1])}`;
   for(let i=0;i<4;i++){const p=V[i],q=V[(i+1)%4],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;d+=` Q${f(mx+(mx-C[0])*c)} ${f(my+(my-C[1])*c)} ${f(q[0])} ${f(q[1])}`;}return d+'Z';};
  for(let r=-1;r<7;r++)for(let k=-1;k<6;k++){const x=k*a+(r%2?a/2:0),y=r*b;s+=`<path d="${rombo(x,y)}" fill="none" stroke="${K.t}" stroke-width="1.5"/>`;}
  s+=`<path d="${rombo(50,38)}" fill="${K.m}" fill-opacity="0.55" stroke="${K.o}" stroke-width="4"/>`;
  return s;},
 // Panel de yeso: banda de letras arriba (trazos, sin texto real) y, debajo, estrellas y hojas
 yeseria(){let s=rect(0,0,100,100,K.c,0)+rect(3,3,94,94,'none',1.6)+rect(9,9,82,82,'none',1)+rect(9,9,82,17,K.m,1);
  [12,15,19,24,27,31,36,40,43,48,52,57,60,64,69,72,76,81,84,88].forEach((x,i)=>{const h=[5,11,4,9,12,5,10,4,11,6][i%10];s+=`<line x1="${x}" y1="23" x2="${x}" y2="${23-h}" stroke="${K.t}" stroke-width="1.5" stroke-linecap="round"/>`;});
  s+=`<line x1="11" y1="23" x2="89" y2="23" stroke="${K.t}" stroke-width="1.3"/>`;
  for(const [x,y] of [[30,44],[70,44],[30,74],[70,74],[50,59]])s+=pol(estrella8(x,y,11),K.o,1);
  for(const [x,y,g] of [[50,40,0],[50,78,0],[18,59,90],[82,59,90],[18,35,45],[82,35,-45],[18,84,-45],[82,84,45]])s+=`<ellipse cx="${x}" cy="${y}" rx="7" ry="3.2" transform="rotate(${g} ${x} ${y})" fill="${K.p}" stroke="${K.t}" stroke-width="0.9"/>`;
  return s;}
};
return n=>D[n]?`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" aria-hidden="true" focusable="false">${D[n]()}</svg>`:'';
})();
