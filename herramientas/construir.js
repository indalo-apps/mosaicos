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
for(const [tplRel,destRel] of PAGINAS){
  const tplF=path.join(src,tplRel),base=path.dirname(tplF);
  const html=fs.readFileSync(tplF,'utf8').split('\n').map(l=>{const m=l.match(/^(?:\/\*|<!--)@incluir (\S+?)(?:\*\/|-->)$/);
    return m?fs.readFileSync(path.join(base,m[1]),'utf8').replace(/\n$/,''):l;}).join('\n');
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
