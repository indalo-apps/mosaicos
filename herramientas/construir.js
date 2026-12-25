// Junta cada plantilla y las partes de src/ en un solo archivo por página (la app se publica así):
//   src/plantilla.html           → index.html      (Alcázar y Alhambra)
//   src/estrellas/plantilla.html → estrellas.html  (Eric Broug)
//   src/rosetas/plantilla.html   → rosetas.html    (Samira Mian)
//   src/alicatados/plantilla.html → alicatados.html (alicatados con el motor común: prueba con el Zaguán, 3.3)
// El kit de dibujo (src/dibujo) y el de instalar (src/js/kit.js, src/css/kit.css) son uno solo para todas.
// Uso: node herramientas/construir.js        → escribe las páginas
//      node herramientas/construir.js --ver  → solo comprueba que están al día (sale con error si no)
const fs=require('fs'),path=require('path');
const raiz=path.join(__dirname,'..'),src=path.join(raiz,'src');
const PAGINAS=[['plantilla.html','index.html'],['estrellas/plantilla.html','estrellas.html'],['rosetas/plantilla.html','rosetas.html'],['alicatados/plantilla.html','alicatados.html']];
let mal=0;
// 3.10: la geometría de los alicatados se calcula aquí (al publicar), no en el móvil
{const r=require('child_process').spawnSync(process.execPath,[path.join(__dirname,'precalcular.js'),...(process.argv.includes('--ver')?['--ver']:[])],{stdio:'inherit'});if(r.status)mal++;}
// 3.14: el índice de familias y lugares de la portada
{const r=require('child_process').spawnSync(process.execPath,[path.join(__dirname,'indice.js'),...(process.argv.includes('--ver')?['--ver']:[])],{stdio:'inherit'});if(r.status)mal++;}
// 3.42 · El código común de Estrellas, Rosetas y los alicatados va en archivos aparte (comun/), que el móvil descarga y guarda
// una sola vez para las tres páginas (antes iba copiado dentro de cada una: unos 700 KB repetidos tres veces).
// En la plantilla, la línea <!--@comun comun/x.js--> se cambia por su <script src> (o <link> si es .css) con ?r=versión,
// para que una versión nueva no use nunca un archivo común de la anterior.
const COMUN={
  'comun/cabeza.js':['patrones/idioma.js','js/kit.js','js/mapa-enlace.js','js/decimales.js'],
  'comun/inicio.js':['patrones/ingles.js','js/iconos.js','js/fotos.js','dibujo/geometria.js','patrones/cintas.js'],
  'comun/kit.js':['dibujo/acuarela.js','dibujo/caja.js','dibujo/pdf.js','dibujo/dibujo.js','dibujo/paletas.js','dibujo/vecinas.js','dibujo/colorear.js','patrones/caras-suelto.js','patrones/caras.js','patrones/modulos.js','patrones/obra-formas.js','patrones/recorte.js','patrones/familias.js','patrones/comparar.js','patrones/zip.js'],
  'comun/motor.js':['patrones/terminar.js','patrones/taller-trazar.js','patrones/motor/motor-1-base.js','patrones/motor/motor-2-trazar-teselar.js','patrones/motor/motor-2b-libro.js','patrones/motor/motor-2c-ayudas.js','patrones/motor/motor-3-pintar.js','patrones/motor/motor-4-papel.js','patrones/motor/motor-4c-cricut.js','patrones/motor/motor-6-orden.js','patrones/motor/motor-7-pulir.js','patrones/motor/motor-8-sencilla.js','patrones/motor/motor-5-obra.js'],   // 4.0: el motor, en cinco partes por etapas (antes, patrones/app.js)
  'comun/libro.js':['alicatados/js/libro-inicio.js','js/lazo8-dibujo.js','js/lazo.js','js/motor.js','js/patrones.js','js/lazo8.js','js/patrones-en.js','js/comprobar.js','js/medidas-libro.js','js/lazo8-pasos.js','alicatados/js/libro-fin.js'],   // 5.0: los pasos del libro para el Trazar de alicatados.html
  'comun/ajustes.js':['js/nov.js','patrones/ajustes.js','js/nube.js'],   // 4.6: nube.js, la sincronización (en las cuatro páginas)
  'comun/novedades.js':['js/novedades.js'],
  'comun/mapa.js':['js/mapa-tierra.js'],   // 5.3: el contorno del mapa de lugares (64 KB), aparte: index.html lo pide al abrir «Lugares»   // 4.4: la lista de novedades, aparte; la baja src/js/nov.js al hacer falta
  'comun/estilos.css':['dibujo/dibujo.css','css/kit.css','css/comun.css']
};
const versionDe=html=>(html.match(/<meta name="app-version" content="([^"]+)"/)||[])[1]||'0';
{ const dir=path.join(raiz,'comun'); if(!process.argv.includes('--ver'))fs.mkdirSync(dir,{recursive:true});
  for(const [dest,L] of Object.entries(COMUN)){
    const txt=`/* Mosaicos · ${dest} · © 2026 Carlos Moreno Otto. Se construye desde src/ (${L.join(', ')}): no se edita a mano. */\n`+L.map(f=>fs.readFileSync(path.join(src,f),'utf8').replace(/\n$/,'')).join('\n')+'\n';
    const df=path.join(raiz,dest);
    if(process.argv.includes('--ver')){const ok=fs.existsSync(df)&&fs.readFileSync(df,'utf8')===txt;if(!ok)mal++;console.log(ok?dest+' al día':dest+' NO está al día: ejecuta node herramientas/construir.js');}
    else{fs.writeFileSync(df,txt);console.log(dest+' construido:',(txt.length/1024).toFixed(0),'KB');}
  }
}
for(const [tplRel,destRel] of PAGINAS){
  const tplF=path.join(src,tplRel),base=path.dirname(tplF);
  const html0=fs.readFileSync(tplF,'utf8').split('\n').map(l=>{const m=l.match(/^(?:\/\*|<!--)@incluir (\S+?)(?:\*\/|-->)$/);
    return m?fs.readFileSync(path.join(base,m[1]),'utf8').replace(/\n$/,''):l;}).join('\n')
    .replace(/<!--@comun (\S+?)-->/g,(x,f)=>{if(!COMUN[f])throw new Error('No hay archivo común '+f);return f.endsWith('.css')?`<link rel="stylesheet" href="${f}?r=@V">`:`<script src="${f}?r=@V"></script>`;});
  const html=html0.replace(/\?r=@V/g,'?r='+versionDe(html0));
  const dest=path.join(raiz,destRel);
  if(process.argv.includes('--ver')){const ok=fs.existsSync(dest)&&fs.readFileSync(dest,'utf8')===html;if(!ok)mal++;console.log(ok?destRel+' al día':destRel+' NO está al día: ejecuta node herramientas/construir.js');}
  else{fs.writeFileSync(dest,html);console.log(destRel+' construido:',(html.length/1024).toFixed(0),'KB');}
}
// 3.35: el diccionario de inglés de Estrellas, Rosetas y los alicatados sale en un archivo aparte (en-textos.js), que las páginas
// solo piden con el idioma en inglés (antes iba entero, 270 KB, dentro de cada una de las tres)
{const dest=path.join(raiz,'en-textos.js'),txt='/* Mosaicos · diccionario de inglés (se construye desde src/patrones/ingles-textos.js) */\n'+fs.readFileSync(path.join(src,'patrones/ingles-textos.js'),'utf8');
  if(process.argv.includes('--ver')){const ok=fs.existsSync(dest)&&fs.readFileSync(dest,'utf8')===txt;if(!ok)mal++;console.log(ok?'en-textos.js al día':'en-textos.js NO está al día: ejecuta node herramientas/construir.js');}
  else{fs.writeFileSync(dest,txt);console.log('en-textos.js construido:',(txt.length/1024).toFixed(0),'KB');}}
process.exit(mal?1:0);
