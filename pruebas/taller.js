// Prueba del taller (v2.17 en adelante): lo que acompaña mientras se dibuja en papel.
//  · Progreso: llegar al último paso marca «Trazado completo»; la casilla «Ya lo he dibujado en papel» se guarda,
//    y sale en la galería, en la portada del alicatado, en Inicio y en Mis dibujos
//  · Pantalla encendida: la casilla solo sale si el navegador puede, y se recuerda
//  · «Comprueba antes de seguir» (v2.18): cada comprobación escrita apunta a un paso que existe; sale en el paso y no en el objetivo
//  · «Entintar» (v2.18): todos los alicatados enseñan la tinta (gruesa) y el lápiz (a rayas), y cambiar de paso vuelve al trazado
//  · Tu papel en Trazar (3.18): sin papel elegido no hay medidas y se enlaza a «1 · Tu papel»; con papel, se resumen
//  · «Recorrido para empezar» (v2.18): sus paradas y sus construcciones existen, y marca la siguiente
// Uso: node pruebas/con-servidor.js pruebas/taller.js       (CAPTURAS=/tmp/capturas para guardar imágenes)
const {chromium}=require('playwright');
const U=(process.env.BASE_L || 'http://localhost:8765/') + 'index.html',CAP=process.env.CAPTURAS;
let mal=0,bien=0;const ok=(c,msg)=>{if(c)bien++;else{mal++;console.log('  ✗',msg);}};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'});
  for(const loc of ['es-ES','en-US']){const EN=loc==='en-US';
    const pg=await b.newPage({viewport:{width:390,height:844},locale:loc});pg.on('pageerror',e=>{mal++;console.log('  ✗ error de JavaScript:',e.message);});
    const ir=async h=>{await pg.goto(U+h);await pg.waitForTimeout(300);if(/#a\/[\w-]+\/trazado$/.test(h))await pg.waitForSelector('[data-step]',{timeout:6000}).catch(()=>{});}; // 5.0: los de TRAZAR_AQUI saltan a alicatados.html (mismos ids: data-step, stepok, tinta-on)
    // ---- Tu papel en Trazar (3.18): el papel se elige en «1 · Tu papel» (alicatados.html)
    await ir('#inicio');await pg.evaluate(()=>localStorage.removeItem('mosaicos-papel-trazar'));
    await ir('#a/arrayanes/trazado');await pg.evaluate(()=>document.querySelector('[data-step="1"]').click());await pg.waitForTimeout(150);
    const sinP=await pg.locator('#stepm, #med-paso').innerText();
    ok(sinP.includes(EN?'not chosen yet':'aún sin elegir')&&await pg.locator('#stepm a[href*="alicatados.html#e/arrayanes/proyecto"], #med-paso #mp-cambiar').count()===1,`${loc}: sin papel, Trazar no da medidas y enlaza a «1 · Tu papel»`);
    await pg.evaluate(()=>localStorage.setItem('mosaicos-papel-trazar',JSON.stringify({arrayanes:{k:0.5,p:'A4',o:'v',w:21,h:29.7,l:[6,6]}})));
    await ir('#inicio');await ir('#a/arrayanes/trazado');await pg.evaluate(()=>document.querySelector('[data-step="1"]').click());await pg.waitForTimeout(150);
    const conP=await pg.locator('#stepm, #med-paso').innerText();
    ok(conP.includes('A4')&&/\d/.test(conP)&&await pg.locator('#mp-cambiar').count()===1,`${loc}: con papel, Trazar resume «Tu papel» y da medidas (${conP.slice(0,80)})`);
    await pg.evaluate(()=>localStorage.removeItem('mosaicos-papel-trazar'));
    // ---- Progreso
    await ir('#alicatados');
    ok(await pg.locator('.pat-hecho').count()===0,`${loc}: sin haber hecho nada, la galería no marca ningún progreso`);
    // 5.0: Trazar se hace en alicatados.html; el progreso sigue en mosaicos-hecho-v1 y se ve en la galería de index.html
    const H=()=>pg.evaluate(()=>(JSON.parse(localStorage.getItem('mosaicos-hecho-v1')||'{}')||{}).toledanos||{});
    await ir('#a/toledanos/trazado');
    ok(await pg.locator('#fila-hecho').isHidden(),`${loc}: la casilla de «en papel» no sale hasta el último paso`);
    const N=await pg.evaluate(()=>LIBRO.PATS.toledanos.pasos.length);
    for(let i=0;i<N;i++){await pg.locator('#sig').click();await pg.waitForTimeout(120);}
    ok(await pg.locator('#fila-hecho').isVisible(),`${loc}: en el último paso sale «Lo he dibujado en papel»`);
    ok(!(await H()).t,`${loc}: llegar al último paso no marca Trazar sola (7.0)`);
    await pg.locator('#hecho-papel').check();await pg.waitForTimeout(150);
    ok((await H()).t,`${loc}: la casilla del último paso marca el trazado completo (7.0)`);
    await ir('#a/toledanos/imprimir');await pg.locator('#pie-hecho').check();await pg.waitForTimeout(150);   // 7.0: Calcar se marca en su etapa
    await ir('#inicio');await ir('#a/toledanos/trazado');
    ok(await pg.locator('[data-et="trazar"].hecha').count()===1&&await pg.locator('[data-et="papel"].hecha').count()===1,`${loc}: las etapas marcan Trazar y Calcar (en papel) como hechas`);
    await ir('#alicatados');
    const chips=await pg.locator('[data-pat="toledanos"] .pat-hecho').innerText().catch(()=>'');
    ok(chips.includes(EN?'All steps done':'Trazado completo')&&chips.includes(EN?'Drawn on paper':'Dibujado en papel'),`${loc}: la galería marca el progreso con texto («${chips}»)`);
    ok(await pg.locator('[data-pat="toledanos"] .pat-hecho svg').count()===2,`${loc}: cada marca lleva su icono`);
    ok(await pg.locator('.pat-hecho').count()===1,`${loc}: solo se marca el alicatado trabajado`);
    if(CAP)await pg.screenshot({path:`${CAP}/taller_${loc}_galeria.png`});
    await ir('#mis');ok(await pg.evaluate(en=>document.querySelector('#lista-mis').textContent.includes(en?'Transfer':'Calcar'),EN),/* 4.1: la etapa «En papel», con ✓ */`${loc}: Mis dibujos recoge lo dibujado en papel`);
    await ir('#inicio');ok((await pg.locator('#n-alcazar').innerText()).includes(EN?'1 on paper':'1 en papel'),`${loc}: Inicio cuenta los dibujados en papel`);
    await ir('#a/toledanos/trazado');await pg.evaluate(n=>document.querySelector(`[data-step="${n}"]`).click(),N);await pg.waitForTimeout(150);await pg.locator('#hecho-papel').uncheck();await pg.waitForTimeout(150);
    ok(!(await H()).t,`${loc}: la casilla se puede quitar`);
    // ---- Pantalla encendida (en index.html, en las construcciones de «Aprender a trazar»)
    await ir('#c/tri-lado');
    const puede=await pg.evaluate(()=>'wakeLock' in navigator);
    ok(await pg.locator('#vela-fila').isVisible()===puede,`${loc}: la casilla de la pantalla sale solo si el navegador puede`);
    if(puede){await pg.locator('#vela').uncheck();await pg.reload();await pg.waitForTimeout(300);
      ok(!(await pg.locator('#vela').isChecked()),`${loc}: se recuerda que no se quiere la pantalla encendida`);
      await pg.locator('#vela').check();}
    // ---- Comprueba antes de seguir
    const malas=await pg.evaluate(()=>{const M=[];for(const [T,met] of [[COMPROBAR,'pasos'],[COMPROBAR_B,'pasosB']])for(const id in T){const p=PATS[id];
        if(!p){M.push(id+': no existe');continue;}const PS=id==='lazo8'?Array(LAZO_PASOS).fill({}):p[met];
        for(const k in T[id]){const s=PS&&PS[k-1];if(!s)M.push(id+' paso '+k+': no existe');else if(s.tipo)M.push(id+' paso '+k+': es de tipo '+s.tipo+', no de construcción');
          if(T[id][k].length!==2||T[id][k].some(t=>!t||t.length<20))M.push(id+' paso '+k+': falta un idioma');}}
      for(const p of Object.values(PATS))for(const PS of [p.pasos,p.pasosB])if(PS)for(let i=1;i<=PS.length;i++){try{comprobaciones(p,i,PS,PS===p.pasosB,'1 cm');}catch(e){M.push(p.id+' paso '+i+': '+e.message);}}
      return M;});
    ok(!malas.length,`${loc}: comprobaciones mal puestas: ${malas.join('; ')}`);
    await ir('#a/taca/trazado');await pg.evaluate(()=>document.querySelector('[data-step="0"]').click());await pg.waitForTimeout(150);
    ok(await pg.locator('#stepok').isHidden(),`${loc}: en el objetivo no hay nada que comprobar`);
    await pg.evaluate(()=>document.querySelector('[data-step="1"]').click());await pg.waitForTimeout(200);
    ok((await pg.locator('#stepok').innerText()).includes(EN?'Check before you go on':'Comprueba antes de seguir'),`${loc}: el paso 1 de la taca trae su comprobación`);
    if(CAP)await pg.screenshot({path:`${CAP}/taller_${loc}_comprueba.png`,fullPage:true});
    for(const [id,paso,txt] of [['barca',8,EN?'equally wide':'mismo ancho'],['barca',9,EN?'alternating':'alternando'],['taca',6,'×'],['lazo8',8,EN?'alternating':'alternando']]){
      await ir(`#a/${id}/trazado`);await pg.evaluate(n=>document.querySelector(`[data-step="${n}"]`).click(),paso);await pg.waitForTimeout(200);
      ok((await pg.locator('#stepok').innerText().catch(()=>'')).includes(txt),`${loc}: ${id} paso ${paso} debería comprobar «${txt}»`);}
    await ir('#c/tri-lado');ok(await pg.locator('#stepok').isHidden()&&await pg.locator('#tinta-on').isHidden(),`${loc}: las construcciones de Aprender no llevan comprobación ni tinta`);
    // ---- Entintar
    const pats=await pg.evaluate(()=>Object.keys(PATS)); // 5.0: se trazan todos en alicatados.html (mismos ids; «Siguiente» es #sig)
    for(const id of pats){await ir(`#a/${id}/trazado`);await pg.evaluate(()=>document.querySelector('[data-step="1"]').click());await pg.locator('#tinta-on').click();await pg.waitForTimeout(150);
      const t=await pg.evaluate(()=>{const sv=document.querySelector('#tzsvg svg'),lz=sv&&sv.querySelector('.tinta-lapiz');
        return {lapiz:lz?lz.querySelectorAll('line,circle,path,polygon,polyline').length:0,tinta:sv?sv.querySelectorAll('.tinta-tinta line, path, polygon').length:0,panel:!document.getElementById('tinta-panel').hidden,ap:document.getElementById('tinta-on').getAttribute('aria-pressed')};});
      ok(t.lapiz>0&&t.tinta>0&&t.panel&&t.ap==='true',`${loc}: ${id} · Entintar debe enseñar lápiz (${t.lapiz}) y tinta (${t.tinta})`);
      if(CAP&&!EN&&['taca','barca','lazo8','felipe','toledanos','arrayanes','jambas31'].includes(id))await pg.locator('#tzsvg').screenshot({path:`${CAP}/tinta_${id}.png`});
      await pg.locator('#sig').click();await pg.waitForTimeout(120);
      ok(await pg.locator('#tinta-panel').isHidden()&&await pg.locator('#tinta-on').getAttribute('aria-pressed')==='false',`${loc}: ${id} · al cambiar de paso se vuelve al trazado`);}
    if(CAP){await ir('#a/barca/trazado');await pg.locator('#tinta-on').click();await pg.waitForTimeout(400);await pg.screenshot({path:`${CAP}/taller_${loc}_tinta.png`,fullPage:true});}
    // ---- Recorrido
    await pg.evaluate(()=>{localStorage.removeItem('mosaicos-hecho-v1');localStorage.removeItem('mosaicos-colecciones-v1');localStorage.removeItem('laceria-ultimo-v1');});await ir('#inicio');   /* 7.0: con un dibujo empezado, la portada cambia «Empieza aquí» por «Seguir» */
await pg.reload();await pg.waitForTimeout(300);
    ok(await pg.locator('#v-inicio a[href="#recorrido"]').isVisible(),`${loc}: Inicio lleva al recorrido`);
    await ir('#recorrido');
    const reco=await pg.evaluate(()=>({n:document.querySelectorAll('#lista-recorrido>li').length,sig:[...document.querySelectorAll('#lista-recorrido>li')].findIndex(l=>l.classList.contains('sig')),
      rotos:[...document.querySelectorAll('#lista-recorrido a')].map(a=>a.getAttribute('href')).filter(h=>{const m=h.match(/^#a\/([\w-]+)(?:\/|$)/),c=h.match(/^#c\/([\w-]+)$/);return !(m&&PATS[m[1]])&&!(c&&CONS.L.some(x=>x.id===c[1]));})}));
    ok(reco.n===7&&reco.sig===0&&!reco.rotos.length,`${loc}: el recorrido tiene 7 paradas, marca la primera como siguiente y no tiene enlaces rotos (${JSON.stringify(reco)})`);
    ok((await pg.locator('#lista-recorrido>li.sig').innerText()).includes(EN?'Next':'Siguiente'),`${loc}: la parada siguiente lo dice con texto`);
    if(CAP)await pg.screenshot({path:`${CAP}/taller_${loc}_recorrido.png`,fullPage:true});
    await pg.close();}
  await b.close();console.log(`${mal?'✗':'✓'} taller: ${bien} bien, ${mal} mal`);process.exit(mal?1:0);})();
