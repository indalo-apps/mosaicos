// Prueba en el navegador: recorre todas las pantallas (Trazar de cada alicatado, construcciones, inicio, Saber más, lugares…; 3.18: Teselar, Calcar y Pintar ya son de alicatados.html)
// en español e inglés, claro y oscuro, móvil y ordenador; pasa axe (accesibilidad) y falla si hay errores de JavaScript.
// Necesita Playwright, Chrome y axe-core:  npm i playwright axe-core
// Uso: node pruebas/con-servidor.js pruebas/navegador.js       (CAPTURAS=/tmp/capturas para guardar imágenes)
const {chromium}=require('playwright'),fs=require('fs');
const AX=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const U=(process.env.BASE_L || 'http://localhost:8765/') + 'index.html',CAP=process.env.CAPTURAS;
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'});let fallos=0;
  const casos=[['es-ES','light',390],['en-US','dark',390],['es-ES','dark',1280],['es-ES','light',820]];
  for(const [loc,tema,ancho] of casos){
    const pg=await b.newPage({locale:loc,colorScheme:tema,viewport:{width:ancho,height:900}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
    await pg.goto(U+'#inicio');await pg.waitForTimeout(400);
    const {pats,cons}=await pg.evaluate(()=>({pats:Object.keys(PATS).filter(id=>!TRAZAR_AQUI.includes(id)),cons:CONS.L.map(c=>c.id)}));
    const rutas=['#inicio','#aprender','#alicatados','#alhambra','#mis','#recorrido','#familias','#lugares','#saber','#matematicas',...cons.slice(0,4).map(c=>'#c/'+c),
      ...pats.map(p=>`#a/${p}/trazado`)];
    const malas=new Map();
    for(const r of rutas){await pg.goto(U+r);await pg.waitForTimeout(r.startsWith('#a/')?250:150);
      if(CAP&&(r.endsWith('trazado')||!r.startsWith('#a/')))await pg.screenshot({path:`${CAP}/${loc}_${tema}_${ancho}_${r.replace(/\W/g,'_')}.png`});
      // v2.21: en GitHub el equipo es más lento y axe medía el contraste a mitad de un fundido de entrada (#aprender): se esperan las animaciones finitas
      await pg.evaluate(()=>Promise.race([Promise.all(document.getAnimations().filter(a=>{const t=a.effect&&a.effect.getComputedTiming();return t&&isFinite(t.endTime);}).map(a=>a.finished.catch(()=>{}))),new Promise(r=>setTimeout(r,3000))]));
      await pg.evaluate(AX);const v=await pg.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','best-practice']})).violations.map(v=>v.id+'('+v.nodes.length+')'));
      for(const x of v)malas.set(x,(malas.get(x)||[]).concat(r));}
    const ok=!malas.size&&!errs.length;if(!ok)fallos++;
    console.log(`${ok?'✓':'✗'} ${loc} ${tema} ${ancho}px · ${rutas.length} pantallas`+(malas.size?' · axe: '+[...malas].map(([k,r])=>k+' en '+r.slice(0,3).join(' ')).join('; '):'')+(errs.length?' · errores: '+[...new Set(errs)].join(' | '):''));
    await pg.close();}
  await b.close();process.exit(fallos?1:0);})();
