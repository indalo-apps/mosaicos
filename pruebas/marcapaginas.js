// Prueba del marcapáginas (v2.23) y del dibujo con rotulador (v2.24) para Cricut: sin navegador.
// Uso: node pruebas/marcapaginas.js
// Comprueba en cada alicatado que los huecos quedan dentro del marco y tienen tamaño para la cuchilla,
// que con «Grande» siempre sale un calado, y que el centrado deja el dibujo simétrico a izquierda y derecha.
const fs=require('fs'),path=require('path'),vm=require('vm');
const js=f=>fs.readFileSync(path.join(__dirname,'..','src','js',f),'utf8');
const ctx={console,Math};vm.createContext(ctx);
for(const f of ['lazo.js','lazo8-dibujo.js','motor.js','patrones.js'])vm.runInContext(js(f),ctx,{filename:f});
const app=js('app.js'),trozo=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b);if(i<0||j<0)throw new Error('No encuentro «'+a+'» en app.js');return app.slice(i,j);};
vm.runInContext(`const fx=n=>+(+n).toFixed(3);const escXml=t=>String(t);let EX={mpa:'1',mpc:'1.5',rp:'tarjeta',rpa:'1'},PAT,CELDA,st;
function celda(){return CELDA;}
${trozo('const area=P=>','// Láser: líneas rojas')}
${trozo('// ---------- Marcapáginas para Cricut','// ---------- Lámina para pintar')}
this.R=(id,rp,rpa)=>{PAT=PATRONES.P[id];CELDA=MOTOR.preparar(PAT).piezas.map(([k,P])=>P);st={rw:PAT.rw,ow:PAT.ow};EX.rp=rp;EX.rpa=rpa;MP_CACHE={};return {svg:svgRotulador(false),...trazosRotulador()};};
this.T=(id,mpa,mpc)=>{PAT=PATRONES.P[id];CELDA=MOTOR.preparar(PAT).piezas.map(([k,P])=>P);EX.mpa=mpa;EX.mpc=mpc;MP_CACHE={};
  return {svg:svgMarca(false),H:marcaCentrada(),MP,area};};`,ctx);
let fallos=0,oks=0;const ok=(c,m)=>{if(c)oks++;else{fallos++;console.log('  ✗ '+m);}};
const P=vm.runInContext('PATRONES.P',ctx);
// los que tienen simetría de espejo (zaguán, cubos y otros giran en un solo sentido y no la tienen)
const SIMETRICOS=['toledanos','cenador6','munecas17','alargadas','octogonos','zaguan2','felipe','barca','arrayanes','taca','reyes28','reyes29','damas36','damas37'];
for(const id of Object.keys(P)){
  for(const [mpa,mpc] of [['0.5','1.5'],['1','1.2'],['2','2']]){
    const {svg,H,MP,area}=ctx.T(id,mpa,mpc),e=1e-6;
    ok(/^<svg [^>]*width="45mm" height="150mm"/.test(svg)&&(svg.match(/<path /g)||[]).length===1,`${id} ${mpa}: el SVG mide 45 × 150 mm y es un solo trazado`);
    ok(H.every(Q=>Q.every(([x,y])=>x>=MP.marco-e&&x<=MP.W-MP.marco+e&&y>=MP.cab-e&&y<=MP.H-MP.marco+e)),`${id} ${mpa}: todos los huecos dentro del marco`);
    ok(H.every(Q=>Math.abs(area(Q))>=MP.minArea-e),`${id} ${mpa}: ningún hueco menor de ${MP.minArea} mm²`);
    if(mpa==='0.5')ok(H.length>=6,`${id}: con «Grande» sale el calado (${H.length} huecos)`);
    if(SIMETRICOS.includes(id)&&(mpa==='0.5'||mpa==='1')){ // centrado: simétrico a izquierda y derecha
      const c=Q=>[Q.reduce((s,p)=>s+p[0],0)/Q.length,Q.reduce((s,p)=>s+p[1],0)/Q.length],C=H.map(Q=>[...c(Q),Math.abs(area(Q))]);
      const enteros=H.filter(Q=>Q.every(([x,y])=>x>MP.marco+0.01&&x<MP.W-MP.marco-0.01&&y>MP.cab+0.01&&y<MP.H-MP.marco-0.01));
      const lejos=enteros.map(Q=>[...c(Q),Math.abs(area(Q))]);
      const bien=lejos.filter(([x,y,a])=>C.some(([u,v,b])=>Math.abs(u-(MP.W-x))<0.15&&Math.abs(v-y)<0.15&&Math.abs(a-b)<0.03*a+0.05)).length;
      if(lejos.length>=10)ok(bien>=0.9*lejos.length,`${id} ${mpa}: centrado simétrico (${bien} de ${lejos.length} huecos con su reflejo)`);}
  }
}
// Dibujo con rotulador: hay trazos, todos dentro del dibujo, ninguno repetido ni sobre el marco, y el SVG mide lo que dice
for(const id of Object.keys(P))for(const [rp,rpa] of [['postal','0.5'],['tarjeta','1'],['joy','1'],['largo','2']]){
  const {svg,Z,L}=ctx.R(id,rp,rpa),e=1e-6,k=p=>p.map(v=>v.toFixed(3)).join(',');
  ok(L.length>=4,`${id} ${rp} ${rpa}: hay trazos (${L.length})`);
  ok(L.every(s=>s.every(([x,y])=>x>=-e&&x<=Z.x1+e&&y>=-e&&y<=Z.y1+e)),`${id} ${rp} ${rpa}: todos los trazos dentro del dibujo`);
  ok(new Set(L.map(([a,b])=>[k(a),k(b)].sort().join(' '))).size===L.length,`${id} ${rp} ${rpa}: ningún trazo repetido`);
  ok(new RegExp(`width="${+Z.x1.toFixed(3)}mm" height="${+Z.y1.toFixed(3)}mm"`).test(svg)&&/fill="none"/.test(svg),`${id} ${rp} ${rpa}: el SVG mide ${Z.x1} × ${Z.y1} mm y es solo línea`);
}
// Las ruedas quedan en el centro: en estos tres, el hueco más cercano al centro del ancho es la estrella de la rueda
for(const [id,mpa] of [['felipe','0.5'],['damas37','1'],['reyes29','1']]){const {H,MP,area}=ctx.T(id,mpa,'1.5');
  const eje=H.filter(Q=>{const x=Q.reduce((s,p)=>s+p[0],0)/Q.length;return Math.abs(x-MP.W/2)<0.2;});
  const n=eje.filter(Q=>Q.length>=12).length;ok(n>=1,`${id}: hay una estrella (≥ 12 vértices) en el eje del marcapáginas`);}
console.log(`\n${oks} comprobaciones bien, ${fallos} mal`);process.exit(fallos?1:0);
