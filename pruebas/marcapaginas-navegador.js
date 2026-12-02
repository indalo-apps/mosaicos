// Prueba en el navegador del marcapáginas (v2.23) y del dibujo con rotulador (v2.24) para Cricut: en Exportar, la opción sale, enseña su vista previa y sus ajustes,
// oculta las repeticiones, descarga un SVG de 45 × 150 mm, avisa si las piezas salen demasiado pequeñas, pasa axe y no da errores.
// Uso: node pruebas/con-servidor.js pruebas/marcapaginas-navegador.js
const {chromium}=require('playwright'),fs=require('fs');
const AX=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8'),U='http://127.0.0.1:8765/',CAP=process.env.CAPTURAS;
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'});let mal=0,bien=0;
  const ok=(c,m)=>{if(c)bien++;else{mal++;console.log('  ✗ '+m);}};
  for(const [loc,tema] of [['es-ES','light'],['en-US','dark']]){
    const pg=await b.newPage({locale:loc,colorScheme:tema,viewport:{width:390,height:900},acceptDownloads:true});await pg.addInitScript(()=>{try{localStorage.setItem('mosaicos-etapas-viejas','1')}catch(e){}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
    await pg.goto(U+'#a/damas37/colorear');await pg.waitForTimeout(600);
    await pg.click('#exportar');await pg.waitForTimeout(200);
    await pg.click('[data-ex="modo"] [data-val="marca"]');await pg.waitForTimeout(600);
    ok(await pg.isVisible('#ex-g-marca')&&!(await pg.isVisible('#ex-g-rep'))&&!(await pg.isVisible('#ex-g-mm')),`${tema}: se ven los ajustes del marcapáginas y no las repeticiones ni el ancho del módulo`);
    ok(await pg.locator('#ex-vista svg path').count()===1,`${tema}: vista previa del marcapáginas`);
    const info=await pg.textContent('#ex-info');ok(/15 cm/.test(info)&&!/⚠️/.test(info),`${tema}: información del marcapáginas (${info})`);
    await pg.evaluate(AX);const v=await pg.evaluate(async()=>(await axe.run(document.querySelector('#dlg-exportar'),{runOnly:['wcag2a','wcag2aa','best-practice']})).violations.map(v=>v.id+'('+v.nodes.length+')'));
    ok(!v.length,`${tema}: axe sin avisos en Exportar › Marcapáginas (${v.join(', ')})`);
    if(CAP)await pg.locator('#dlg-exportar .hoja').screenshot({path:`${CAP}/marcapaginas-${tema}.png`});
    const [dl]=await Promise.all([pg.waitForEvent('download'),pg.click('#ex-bajar')]);const txt=fs.readFileSync(await dl.path(),'utf8');
    ok(dl.suggestedFilename()==='mosaicos-damas37-marcapaginas.svg',`${tema}: nombre del archivo (${dl.suggestedFilename()})`);
    ok(/width="45mm" height="150mm"/.test(txt)&&/fill-rule="evenodd"/.test(txt),`${tema}: el SVG descargado mide 45 × 150 mm`);
    await pg.click('[data-ex="mpc"] [data-val="2"]');await pg.waitForTimeout(400);
    ok(/2 mm/.test(await pg.textContent('#ex-info')),`${tema}: cambia el ancho de la cinta`);
    await pg.click('[data-ex="mpc"] [data-val="1.5"]');
    await pg.goto(U+'#a/jambas31/colorear');await pg.waitForTimeout(600);await pg.click('#exportar');await pg.waitForTimeout(200);
    await pg.click('[data-ex="mpa"] [data-val="1"]');await pg.waitForTimeout(600);
    ok(/⚠️/.test(await pg.textContent('#ex-info')),`${tema}: avisa cuando las piezas salen demasiado pequeñas`);
    await pg.click('[data-ex="mpa"] [data-val="0.5"]');await pg.waitForTimeout(600);
    ok(!/⚠️/.test(await pg.textContent('#ex-info')),`${tema}: con «Grande» ya no avisa`);
    // v2.24: dibujo con rotulador
    await pg.goto(U+'#a/damas37/colorear');await pg.waitForTimeout(600);await pg.click('#exportar');await pg.waitForTimeout(200);
    await pg.click('[data-ex="modo"] [data-val="rotulador"]');await pg.waitForTimeout(600);
    ok(await pg.isVisible('#ex-g-rot')&&await pg.isVisible('#ex-rot-cinta')&&!(await pg.isVisible('#ex-g-marca'))&&!(await pg.isVisible('#ex-g-rep')),`${tema}: se ven los ajustes del rotulador (y la nota de la cinta en un alicatado de cinta)`);
    ok(/9,3 × 13,6 cm|9.3 × 13.6 cm/.test(await pg.textContent('#ex-info'))&&/trazos|strokes/.test(await pg.textContent('#ex-info')),`${tema}: información del dibujo (${await pg.textContent('#ex-info')})`);
    await pg.evaluate(AX);const v2=await pg.evaluate(async()=>(await axe.run(document.querySelector('#dlg-exportar'),{runOnly:['wcag2a','wcag2aa','best-practice']})).violations.map(v=>v.id+'('+v.nodes.length+')'));
    ok(!v2.length,`${tema}: axe sin avisos en Exportar › Rotulador (${v2.join(', ')})`);
    if(CAP)await pg.locator('#dlg-exportar .hoja').screenshot({path:`${CAP}/rotulador-${tema}.png`});
    const [dl2]=await Promise.all([pg.waitForEvent('download'),pg.click('#ex-bajar')]);const t2=fs.readFileSync(await dl2.path(),'utf8');
    ok(dl2.suggestedFilename()==='mosaicos-damas37-rotulador-postal.svg'&&/width="93mm" height="136mm"/.test(t2)&&/fill="none"/.test(t2),`${tema}: el SVG del rotulador mide 9,3 × 13,6 cm (postal A6 con margen) y es solo línea (${dl2.suggestedFilename()})`);
    await pg.goto(U+'#a/taca/colorear');await pg.waitForTimeout(600);await pg.click('#exportar');await pg.waitForTimeout(400);
    ok(!(await pg.isVisible('#ex-rot-cinta')),`${tema}: en un mosaico no sale la nota de la cinta`);
    ok(!errs.length,`${tema}: sin errores de JavaScript (${errs.join(' | ')})`);
    await pg.close();}
  await b.close();console.log(`${mal?'✗':'✓'} marcapáginas en el navegador: ${bien} bien, ${mal} mal`);process.exit(mal?1:0);})();
