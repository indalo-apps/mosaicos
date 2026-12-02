/* ===== v2.0: vistas (inicio, aprender, alicatados, mis dibujos, construcción y alicatado en 4 etapas) ===== */
(function(){
const $=id=>document.getElementById(id),lt=x=>Array.isArray(x)?(EN?x[1]:x[0]):x;
const ULT='laceria-ultimo-v1',store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
// 3.13: también los alicatados del motor común (alicatados.html)
const ICO_COL={'estrellas.html':'estrellas-icono.svg','rosetas.html':'rosetas-icono.svg','alicatados.html':'icon.svg'},NOM_COL={'estrellas.html':'Estrellas','rosetas.html':'Rosetas','alicatados.html':tr('Alicatados','Tile patterns')};
const ETAPAS=['trazado','teselar','colorear','imprimir'];
const pasoGuardado=c=>{try{const v=localStorage.getItem('laceria-paso-c-'+c.id);return v===null?null:+v;}catch(e){return null;}};
const mini=c=>consSvg(c,0,true).replace('width="100%"','aria-hidden="true" focusable="false"');
const VCORTO={'#aprender':['Aprender','Learn']}; // v2.15: el nombre corto cabe con la casa, el glosario y los ajustes en una línea
const VOLVER={'#inicio':['Inicio','Home'],'#aprender':['Aprender a trazar','Learn to draw'],'#alicatados':['Alcázar','Alcázar'],'#alhambra':['Alhambra','Alhambra']};
function cab(t,sub,volver,intro){$('titulo').innerHTML=t+(sub?`<span class="sub">${sub}</span>`:'');
  if(volver){const n=lt(VOLVER[volver]||VOLVER['#inicio']),corto=lt(VCORTO[volver]||n);$('volver-txt').textContent=corto;$('volver').setAttribute('aria-label',tr('Volver a ','Back to ')+n);}
  document.querySelector('.cab-top').classList.toggle('con-volver',!!volver);document.querySelector('.cab-top').classList.toggle('en-inicio',t==='Mosaicos'&&!volver);document.title=(t==='Mosaicos'?'':t.replace(/<[^>]+>/g,'')+' · ')+'Mosaicos';
  $('volver').hidden=!volver;$('casa').hidden=(t==='Mosaicos'&&!volver)||volver==='#inicio';if(volver)$('volver').href=volver;$('intro').hidden=!intro;$('intro').innerHTML=intro||'';$('ficha').hidden=true;plegarIntro(false);}
// v2.15: en el móvil, la presentación de cada alicatado sale plegada (dos líneas y «Seguir leyendo») para que se vean las etapas y el dibujo
function plegarIntro(si){const p=$('intro'),b=$('intro-mas');p.classList.toggle('plegado',!!si);b.hidden=true;b.setAttribute('aria-expanded','false');
  if(si)requestAnimationFrame(()=>{b.hidden=!(p.scrollHeight>p.clientHeight+2);b.textContent=tr('Seguir leyendo','Read more');});}
$('intro-mas').onclick=()=>{const p=$('intro'),b=$('intro-mas'),abrir=p.classList.contains('plegado');p.classList.toggle('plegado',!abrir);
  b.setAttribute('aria-expanded',abrir);b.textContent=abrir?tr('Leer menos','Read less'):tr('Seguir leyendo','Read more');};
// ---- Portada de cada alicatado (v2.7): el muro en color, el libro, el lugar, los pasos y las piezas
function ficha(p){const pal=Object.values(p.paletas)[0],w=2*p.W,h=w/3.2;
  const img=renderLazo(datos(p),{x0:p.W*0.25,y0:p.H*0.25,w,h,cols:pal.cols,over:{},ribbon:pal.ribbon,outline:pal.outline,rw:p.rw,ow:p.ow,interlace:p.tipo!=='mosaico'}).replace('width="100%"','width="100%" aria-hidden="true" focusable="false"').replace('xMidYMid meet','xMidYMid slice');
  const alh=p.coleccion==='alhambra',libro=alh?'<i>La Alhambra con regla y compás</i>':'<i>El Real Alcázar de Sevilla con regla y compás</i>';
  const ref=alh?tr(`alicatado n.º ${p.num}`,`tile pattern no. ${p.num}`)+(p.pags?tr(`, págs. ${p.pags}`,`, pp. ${String(p.pags).replace(/ (a|y) /,'–')}`):''):tr(`págs. ${p.pags}`,`pp. ${String(p.pags).replace(/ a /,'–')}`);
  const n=(p.pasos||[]).length,nB=(p.pasosB||[]).length,tipos=p.nombres.length;
  const pasos=p.id==='lazo8'?tr('Paso a paso','Step by step'):tr(`${n} pasos`,`${n} steps`)+(nB?tr(' · también con cuadrícula',' · also with a grid'):'');
  const fila=(ic,t,cl)=>`<li${cl?` class="${cl}"`:''}>${icono(ic)}<span>${t}</span></li>`;
  $('ficha').innerHTML=`<div class="ficha-img">${img}</div><ul class="ficha-datos">`+fila('libro',`${libro} · ${ref}`)+fila('lugar',`${p.lugar}`,'f-lugar')+fila('pasos',pasos)+fila('piezas',tr(`${tipos} tipos de pieza`,`${tipos} kinds of piece`))+(textosHecho(p).length?fila('hecho',textosHecho(p).join(' · '),'f-hecho'):'')+'</ul>';
  $('ficha').hidden=false;}
// Tono de cada monumento (v2.9): verde para el Alcázar y azul para la Alhambra, siempre acompañado de su nombre
const tono=col=>{if(col)document.documentElement.dataset.monu=col;else delete document.documentElement.dataset.monu;};
function mostrar(v){tono(null);['inicio','aprender','alicatados','mis','recorrido','familias','lugares','saber'].forEach(n=>$('v-'+n).hidden=n!==v);
  const ali=v==='a',con=v==='c';$('barra-etapas').hidden=!ali;
  if(!ali&&!con)document.querySelectorAll('.tab').forEach(x=>x.classList.remove('show'));
  document.querySelector('footer #pie').hidden=!ali;}
// ---- Inicio
function inicio(){mostrar('inicio');cab('Mosaicos',tr('Lacería con regla y compás','Strapwork with ruler and compass'),null,'');
  const u=store.get(ULT,null);let html='';
  if(u){const m=u.match(/^a\/([\w-]+)\/(\w+)$/),c=u.match(/^c\/([\w-]+)$/);
    if(m&&PATS[m[1]]){const p=PATS[m[1]],e={trazado:tr('Trazar','Draw'),teselar:tr('Teselar','Tessellate'),colorear:tr('Pintar','Paint'),imprimir:tr('Calcar','Transfer')}[m[2]]||'';
      html=`${miniatura(p).replace('width="48" height="48"','width="44" height="44"')}<span><small>${tr('Seguir donde lo dejaste','Continue where you left off')}</small><b>${p.nombre} · ${e}</b></span>`;}
    else if(c){const k=CONS.L.find(x=>x.id===c[1]);if(k)html=`${mini(k)}<span><small>${tr('Seguir donde lo dejaste','Continue where you left off')}</small><b>${lt(k.nombre)}</b></span>`;}}
  // 3.2: si lo último que se abrió es de Estrellas o de Rosetas (con su resumen), se sigue allí
  const R=resumenCol(),ICO=ICO_COL,ETQ={proyecto:tr('Tu papel','Your paper'),trazar:tr('Trazar','Draw'),teselar:tr('Teselar','Tessellate'),papel:tr('Calcar','Transfer'),colorear:tr('Pintar','Paint')};
  const otra=R.ultimo&&ICO[R.ultimo.pag]&&R.ultimo.t>(store.get(ULT+'-t',0)||0)?R.ultimo:null;
  if(otra)html=`<img src="${ICO[otra.pag]}" alt="" width="44" height="44" class="seguir-ic"><span><small>${tr('Seguir donde lo dejaste','Continue where you left off')} · ${otra.coleccion}</small><b>${otra.nombre} · ${ETQ[otra.etapa]||''}</b></span>`;
  $('seguir').hidden=!html;if(html){$('seguir').innerHTML=html;$('seguir').href=otra?otra.pag+otra.h:'#'+u;}
  $('ic-aprender').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#1f5f5b"/><circle cx="20" cy="20" r="13" fill="none" stroke="#e2a93b" stroke-width="1.6" stroke-dasharray="2.4 1.6"/><rect x="10.8" y="10.8" width="18.4" height="18.4" fill="none" stroke="#fbf4e2" stroke-width="2.2"/><rect x="10.8" y="10.8" width="18.4" height="18.4" fill="none" stroke="#fbf4e2" stroke-width="2.2" transform="rotate(45 20 20)"/><circle cx="20" cy="20" r="1.8" fill="#e2a93b"/></svg>`;
  $('ic-mis').innerHTML=`<svg viewBox="0 0 2 2" width="40" height="40"><rect width="1" height="1" fill="#1f5f5b"/><rect x="1" width="1" height="1" fill="#c98b2b"/><rect y="1" width="1" height="1" fill="#2f4fa3"/><rect x="1" y="1" width="1" height="1" fill="#161616"/></svg>`;
  const banda=(p,x0,y0,w,h)=>{const kk='mosaicos-banda-'+VMINI+'-'+[p.id,x0,y0,w,h].join('_');try{const g=localStorage.getItem(kk);if(g)return g;}catch(e){}
    const sv=banda0(p,x0,y0,w,h);try{for(const k of Object.keys(localStorage))if(k.startsWith('mosaicos-banda-')&&!k.startsWith('mosaicos-banda-'+VMINI+'-'))localStorage.removeItem(k);if(sv.length<200000)localStorage.setItem(kk,sv);}catch(e){}return sv;};
  const banda0=(p,x0,y0,w,h)=>{const pal=Object.values(p.paletas)[0];return renderLazo(datos(p),{x0,y0,w,h,cols:pal.cols,over:{},ribbon:pal.ribbon,outline:pal.outline,rw:p.rw,ow:p.ow,interlace:p.tipo!=='mosaico'}).replace('width="100%"','width="100%" aria-hidden="true" focusable="false"').replace('xMidYMid meet','xMidYMid slice');};
  if(!$('portada-img').firstChild)$('portada-img').innerHTML=banda(PATS.felipe,0,4,72,27);
  if(!$('im-alcazar').firstChild)$('im-alcazar').innerHTML=banda(PATS.zaguan2,0,2,24,9);
  if(!$('im-alhambra').firstChild&&PATS.barca)$('im-alhambra').innerHTML=banda(PATS.barca,0,0,24,9);
  const na=deCol('alcazar').length,nh=deCol('alhambra').length;
  const enPapel=col=>{const k=deCol(col).filter(p=>(HECHO.d[p.id]||{}).p).length;return k?tr(` · ${k} en papel`,` · ${k} on paper`):'';};
  $('n-alcazar').textContent=tr(`${na} alicatados`,`${na} tile patterns`)+enPapel('alcazar');
  $('n-alhambra').textContent=tr(`${nh} ${nh===1?'alicatado':'alicatados'}`,`${nh} tile ${nh===1?'pattern':'patterns'}`)+(enPapel('alhambra')||tr(' · se irán añadiendo más',' · more coming'));
  $('n-aprender').textContent=tr(`${CONS.L.length} construcciones`,`${CONS.L.length} constructions`);
  {const k=recoHechos(),N=RECORRIDO.length;$('n-recorrido').textContent=k?tr(`${k} de ${N} con el trazado completo`,`${k} of ${N} with all steps done`):tr(`${N} alicatados, del más fácil al más difícil`,`${N} tile patterns, from easiest to hardest`);
   $('ic-recorrido').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#1f5f5b"/><path d="M8 31h8v-7h8v-7h8v-7" fill="none" stroke="#fbf4e2" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="10" r="2.6" fill="#e2a93b"/></svg>`;}
  // 3.14: familias y mapa
  $('n-saber').textContent=tr('Teselaciones, girih, retos y fichas','Tilings, girih, quizzes, worksheets');
  $('ic-saber').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#c98b2b"/><path d="M20 7l11 6.5v13L20 33 9 26.5v-13z" fill="none" stroke="#fbf4e2" stroke-width="2.4"/><path d="M20 7v26M9 13.5l22 13M31 13.5l-22 13" stroke="#fbf4e2" stroke-width="1.4"/></svg>`;
  $('n-familias').textContent=tr('De 8, de 6 y 12, de 10…','Of 8, of 6 and 12, of 10…');$('n-lugares').textContent=tr(`${new Set(INDICE.filter(x=>x.ll).map(x=>x.ciudad)).size} ciudades`,`${new Set(INDICE.filter(x=>x.ll).map(x=>x.ciudad)).size} cities`);
  $('ic-familias').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#2f4fa3"/><path d="M20 6l3.5 8.5L32 11l-3.5 8.5L37 23l-8.5 3.5L32 35l-8.5-3.5L20 40l-3.5-8.5L8 35l3.5-8.5L3 23l8.5-3.5L8 11l8.5 3.5Z" transform="translate(20 20) scale(.62) translate(-20 -23)" fill="#fbf4e2"/></svg>`;
  $('ic-lugares').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#1f5f5b"/><path d="M20 8c-5 0-9 4-9 9 0 7 9 15 9 15s9-8 9-15c0-5-4-9-9-9z" fill="#fbf4e2"/><circle cx="20" cy="17" r="3.5" fill="#1f5f5b"/></svg>`;
  const n=misDibujos().length;$('n-mis').textContent=n?tr(`${n} ${n===1?'guardado':'guardados'}`,`${n} saved`):tr('Aún no hay ninguno','None yet');}
// ---- Aprender a trazar
function aprender(){mostrar('aprender');cab(tr('Aprender a trazar','Learn to draw'),tr('Construcciones básicas · págs. 164 a 175','Basic constructions · pp. 164–175'),'#inicio',tr('Las construcciones con regla y compás del libro: la base de todos los alicatados. Cada una empieza por la figura terminada.','The ruler-and-compass constructions from the book: the basis of every tile pattern. Each one starts with the finished figure.'));
  let html='';for(const [g,nom] of Object.entries(CONS.grupos)){const L=CONS.L.filter(c=>c.grupo===g);if(!L.length)continue;
    html+=`<h2 class="grupo-t">${lt(nom)}</h2><ul class="lista-c">`+L.map(c=>{const k=pasoGuardado(c),N=c.pasos.length;
      const est=k===N?`<small class="hecha">✓ ${tr('Hecha','Done')}</small>`:(k>0?`<small>${tr('Paso','Step')} ${k}/${N}</small>`:`<small>${tr('pág.','p.')} ${c.pags}</small>`);
      return `<li><a href="#c/${c.id}">${mini(c)}<span>${lt(c.nombre)}</span>${est}</a></li>`;}).join('')+'</ul>';}
  $('lista-cons').innerHTML=html;}
// ---- Construcción
function construccion(id){const c=CONS.L.find(x=>x.id===id);if(!c){location.hash='#aprender';return;}
  MODO.c=c;mostrar('c');cab(lt(c.nombre),tr('Aprender a trazar · pág. ','Learn to draw · p. ')+c.pags,'#aprender','');
  window.tabEtapa('trazado',true);window.trazadoCambio();store.set(ULT,'c/'+id);store.set(ULT+'-t',Date.now());}
// ---- Alicatados
const deCol=col=>Object.values(PATS).filter(p=>(p.coleccion||'alcazar')===col);
function alicatados(col){col=col||'alcazar';mostrar('alicatados');tono(col);const n=deCol(col).length;
  if(col==='alhambra')cab(tr('La Alhambra de Granada','The Alhambra of Granada'),tr(`${n} ${n===1?'alicatado':'alicatados'} por ahora`,`${n} tile ${n===1?'pattern':'patterns'} so far`),'#inicio',tr('Los alicatados de <i>La Alhambra con regla y compás</i>. Se irán añadiendo más.','The tile patterns from <i>La Alhambra con regla y compás</i> (“The Alhambra with ruler and compass”). More will be added.'));
  else cab(tr('Real Alcázar de Sevilla','Royal Alcázar of Seville'),tr(`${n} alicatados del libro`,`${n} tile patterns from the book`),'#inicio','');
  pintarGaleria(col);}
// ---- Alicatado en 4 etapas
// 3.15: Tu papel, Teselar, Calcar y Pintar de los alicatados son ya los del motor común (alicatados.html), como en Estrellas y Rosetas.
// Aquí queda Trazar (con los pasos del libro, comprobar, entintar y el taller). Las etapas viejas siguen para las pruebas
// (localStorage «mosaicos-etapas-viejas»), sin enlaces desde la app.
const ETAPA_NUEVA={proyecto:'proyecto',teselar:'teselar',imprimir:'papel',colorear:'colorear'};
const viejas=()=>{try{return localStorage.getItem('mosaicos-etapas-viejas')==='1';}catch(e){return false;}};
window.etapaNueva=(id,etapa)=>{if(viejas()||!ETAPA_NUEVA[etapa])return false;location.href='alicatados.html#e/'+id+'/'+ETAPA_NUEVA[etapa];return true;};
// 3.16: abrir un alicatado sin etapa lleva la primera vez a «1 · Tu papel» (el orden del trabajo en papel); después, a Trazar
const papelTrazar=id=>{try{return (JSON.parse(localStorage.getItem('mosaicos-papel-trazar')||'{}'))[id]||null;}catch(e){return null;}};
function entradaAlic(id){if(viejas()||papelTrazar(id))return 'trazado';const h=PATS[id]&&hechoDe(PATS[id]);return h&&(h.t||h.c||h.p)?'trazado':'proyecto';}
function alicatado(id,etapa){if(!PATS[id]){location.hash='#alicatados';return;}if(window.etapaNueva(id,etapa))return;if(!ETAPAS.includes(etapa))etapa='trazado';
  const antes=MODO.c;MODO.c=null;mostrar('a');tono(PATS[id].coleccion||'alcazar');
  if(PAT.id!==id)cambiarPatron(id);else if(antes||!$('dots').children.length)window.trazadoCambio();
  cab(PAT.nombre,`${PAT.lugar} · ${monu(PAT)}`,PAT.coleccion==='alhambra'?'#alhambra':'#alicatados',etapa==='trazado'?PAT.intro:''); // el texto largo, solo al empezar: en las demás etapas el dibujo queda más arriba
  document.querySelector('footer #pie').hidden=etapa!=='trazado';if(etapa==='trazado'){ficha(PAT);plegarIntro(matchMedia('(max-width:760px)').matches);}
  window.tabEtapa(etapa,true);if(etapa==='colorear')draw();store.set(ULT,'a/'+id+'/'+etapa);store.set(ULT+'-t',Date.now());}
// ---- Recorrido para empezar (v2.18): siete alicatados del más fácil al más difícil; cada uno enseña algo nuevo
// y dice qué construcciones de «Aprender a trazar» conviene practicar antes
const RECORRIDO=[
  ['toledanos',['La red de triángulos: con ella salen los hexágonos sin medir nada.','The triangle grid: it gives you the hexagons without measuring anything.'],['tri-lado','tri-hex']],
  ['octogonos',['La circunferencia inscrita en cada cuadro y el octógono regular.','The circle inscribed in each square, and the regular octagon.'],['oct-cuad']],
  ['munecas17',['Dividir un cuadrado en 3 × 3 y repetir una baldosa girándola.','Dividing a square into 3 × 3 and repeating a tile by turning it.'],['div-3','movimientos']],
  ['alargadas',['La estrella de ocho puntas con dos cuadrados, y prolongar sus lados.','The eight-pointed star made of two squares, and extending its sides.'],['cuad-oct-circ','estrellas']],
  ['taca',['Los octógonos estrellados, uno dentro de otro, y el módulo que se repite por simetría.','Star octagons, one inside another, and a module repeated by reflection.'],['oct-cuad','estrellas']],
  ['arrayanes',['Dividir la circunferencia en doce, el hexágono y la estrella de doce; la primera cinta.','Dividing the circle into twelve, the hexagon and the twelve-pointed star; your first strap.'],['tri-hex','estrellas']],
  ['felipe',['Una rueda completa: construcción larga, cinta con su ancho y cruces por encima y por debajo.','A complete wheel: a long construction, a strap with its width, and over-and-under crossings.'],['cuad-oct-circ','movimientos']]];
const recoHechos=()=>RECORRIDO.filter(([id])=>PATS[id]&&hechoDe(PATS[id]).t).length;
function recorrido(){mostrar('recorrido');cab(tr('Recorrido para empezar','A path to get started'),tr('Siete alicatados, del más fácil al más difícil','Seven tile patterns, from easiest to hardest'),'#inicio',tr('Si no sabes por dónde empezar, sigue este orden. Cada alicatado enseña algo que usarás en el siguiente.','If you do not know where to start, follow this order. Each tile pattern teaches something you will use in the next one.'));
  const L=RECORRIDO.filter(([id])=>PATS[id]);let sig=L.findIndex(([id])=>!hechoDe(PATS[id]).t);
  $('lista-recorrido').innerHTML=L.map(([id,que,cons],i)=>{const p=PATS[id],C=cons.map(c=>CONS.L.find(x=>x.id===c)).filter(Boolean);
    return `<li class="reco${i===sig?' sig':''}"><a class="reco-a" href="#a/${id}">${miniatura(p).replace('width="48" height="48"','width="104" height="104"')}<span class="reco-txt"><small>${i===sig?`<b class="reco-sig">${tr('Siguiente','Next')} · </b>`:''}${tr('Parada','Stop')} ${i+1} · ${monu(p)}</small><b>${p.nombre}</b><span class="reco-que">${lt(que)}</span>${datosPat(p)}${chipsHecho(p)}</span></a>`
      +(C.length?`<p class="reco-antes">${tr('Antes, practica en Aprender:','First, practice in Learn:')} `+C.map(c=>`<a href="#c/${c.id}">${lt(c.nombre)}</a>`).join('')+'</p>':'')+'</li>';}).join('');}
// ---- 3.14 · Por familias y mapa de lugares (todas las colecciones; datos de herramientas/indice.js)
const ICO_IDX=x=>x.h.startsWith('estrellas')?'estrellas-icono.svg':x.h.startsWith('rosetas')?'rosetas-icono.svg':null;
const COL_IDX=x=>x.col==='Estrellas'?tr('Estrellas','Stars'):x.col==='Rosetas'?tr('Rosetas','Rosettes'):x.col;
// 3.16: cada patrón con su miniatura (herramientas/miniaturas.js), no el mismo icono para todos
const imgIdx=(x,t)=>{const ic=ICO_IDX(x);if(ic)return `<img src="miniaturas/${x.h.startsWith('estrellas')?'estrellas':'rosetas'}-${x.id}.webp" alt="" width="${t}" height="${t}" class="mis-ic" loading="lazy" onerror="this.onerror=null;this.src='${ic}'">`;const p=PATS[x.id];return p?miniatura(p).replace('width="48" height="48"',`width="${t}" height="${t}"`):'';};
const itemIdx=x=>`<li><a href="${x.h}">${imgIdx(x,48)}<span>${esc0(x.nombre)} <span class="mis-col">· ${COL_IDX(x)}</span><small class="idx-l">${esc0(x.lugar||'')}${x.ciudad?' · '+esc0(x.ciudad):''}</small></span></a></li>`;
function familias(){mostrar('familias');const T=FAMILIAS.textos(EN);
  cab(tr('Por familias','By families'),tr('Las estrellas según sus puntas y su red','Stars by their points and their grid'),'#inicio',tr('Cada familia de estrellas va en su red: las de 8 en la cuadrada, las de 6 y 12 en la hexagonal, y las de 10 se las arreglan como pueden. Toca un patrón para abrirlo.','Each family of stars goes on its own grid: 8-pointed ones on the square grid, 6 and 12 on the hexagonal one, and 10-pointed ones manage as best they can. Tap a pattern to open it.'));
  $('lista-familias').innerHTML=['f8','f6','f10','otras'].map(k=>{const L=INDICE.filter(x=>x.fam===k);if(!L.length)return '';const [n,r]=T.nombres[k];
    return `<section class="fam" aria-labelledby="fam-${k}"><h2 id="fam-${k}">${n} <span class="mis-col">· ${r} · ${L.length}</span></h2><details class="fam-porque"><summary>${tr('¿Por qué en esta red?','Why this grid?')}</summary><p>${T.porque[k]}</p></details><ul class="lista-c">${L.map(itemIdx).join('')}</ul></section>`;}).join('');}
const ZONAS={todo:[tr('Todo','All'),-14,84,17,48],oeste:[tr('Al-Ándalus y Magreb','Al-Andalus and Maghreb'),-12,15,28,41],oriente:[tr('Oriente','East'),27,82,20,45]};
let zonaLug='todo',ciudadLug=null;
function lugares(){mostrar('lugares');
  cab(tr('Mapa de lugares','Map of places'),tr('De dónde sale cada patrón','Where each pattern comes from'),'#inicio','');
  const M=MAPA_TIERRA,X=lo=>(lo-M.lon0)*M.k,Y=la=>M.lat1-la,C={};
  INDICE.filter(x=>x.ll).forEach(x=>{(C[x.ciudad]=C[x.ciudad]||{n:x.ciudad,ll:x.ll,L:[]}).L.push(x);});
  const ciudades=Object.values(C).sort((a,b)=>a.ll[1]-b.ll[1]);
  const [,lo0,lo1,la0,la1]=ZONAS[zonaLug],vx=X(lo0),vy=Y(la1),vw=X(lo1)-vx,vh=Y(la0)-vy,u=vw/55;
  // Forma por colección (no por color): círculo = Estrellas, rombo = Rosetas, cuadrado = Alcázar y Alhambra
  const forma=(c,x0,y)=>{const t=['m','r','e'].filter(k=>c.L.some(z=>(z.col==='Estrellas'?'e':z.col==='Rosetas'?'r':'m')===k)),r=u*0.8;let o='';
    t.forEach((k,i)=>{const x=x0+(i-(t.length-1)/2)*r*2.3;
      if(k==='m')o+=`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" class="lug-m"/>`;
      if(k==='r')o+=`<path d="M${x} ${y-r*1.3}L${x+r*1.3} ${y}L${x} ${y+r*1.3}L${x-r*1.3} ${y}Z" class="lug-r"/>`;
      if(k==='e')o+=`<circle cx="${x}" cy="${y}" r="${r}" class="lug-e"/>`;});return o;};
  const pts=ciudades.filter(c=>c.ll[1]>=lo0&&c.ll[1]<=lo1&&c.ll[0]>=la0&&c.ll[0]<=la1).map(c=>{const x=X(c.ll[1]),y=Y(c.ll[0]),sel=c.n===ciudadLug;
    return `<g class="lug-p${sel?' sel':''}" data-c="${esc0(c.n)}"><circle cx="${x}" cy="${y}" r="${u*1.6}" class="lug-toque"/>${forma(c,x,y)}${zonaLug!=='todo'||sel?`<text x="${x+u*1.6}" y="${y-u*1.2}" class="lug-t" font-size="${u*1.25}">${esc0(c.n)}</text>`:''}</g>`;}).join('');
  $('lug-zona').innerHTML=Object.entries(ZONAS).map(([k,z])=>`<button data-z="${k}" aria-pressed="${k===zonaLug}">${z[0]}</button>`).join('');
  $('lug-mapa').innerHTML=`<svg viewBox="${vx.toFixed(2)} ${vy.toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}" class="lug-svg" aria-hidden="true"><rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" class="lug-mar"/><path d="${M.d}" class="lug-tierra"/>${pts}</svg>`;
  $('lug-lista').innerHTML=ciudades.map(c=>`<li><button data-c="${esc0(c.n)}" aria-pressed="${c.n===ciudadLug}" aria-expanded="${c.n===ciudadLug}"><b>${esc0(c.n)}</b> <span class="muted">· ${c.L.length} ${c.L.length===1?tr('patrón','pattern'):tr('patrones','patterns')}</span></button></li>`).join('');
  const cc=ciudadLug&&C[ciudadLug];
  $('lug-ficha').innerHTML=cc?`<section class="tarj lug-ficha"><h2 style="margin-top:0">${esc0(cc.n)}</h2><ul class="lista-c">${cc.L.map(itemIdx).join('')}</ul></section>`:'';
  $('lug-nota').innerHTML=tr('Círculo: Estrellas de Eric Broug · rombo: Rosetas de Samira Mian · cuadrado: Alcázar y Alhambra. Los puntos van en la ciudad (aproximada), no en el edificio. Mapa: Natural Earth.','Circle: Eric Broug’s Stars · diamond: Samira Mian’s Rosettes · square: Alcázar and Alhambra. Points mark the city (approximate), not the building. Map: Natural Earth.');
  const elegir=n=>{ciudadLug=ciudadLug===n?null:n;lugares();const b=$('lug-lista').querySelector(`[data-c="${CSS.escape(n)}"]`);if(b)b.focus({preventScroll:true});if(ciudadLug)$('lug-ficha').scrollIntoView({block:'nearest'});};
  $('lug-zona').onclick=e=>{const b=e.target.closest('[data-z]');if(!b)return;zonaLug=b.dataset.z;lugares();$('lug-zona').querySelector(`[data-z="${zonaLug}"]`).focus();};
  $('lug-mapa').onclick=e=>{const g=e.target.closest('[data-c]');if(g)elegir(g.dataset.c);};
  $('lug-lista').onclick=e=>{const b=e.target.closest('[data-c]');if(b)elegir(b.dataset.c);};}
// ---- 3.14 · Aprender más: teselaciones, girih, línea del tiempo, retos y fichas para clase
const TESEL=[['tri','3.3.3.3.3.3',tr('Triángulos','Triangles')],['cuad','4.4.4.4',tr('Cuadrados','Squares')],['hex','6.6.6',tr('Hexágonos','Hexagons')],['oct','4.8.8',tr('Octógonos y cuadrados','Octagons and squares')],['trihex','3.6.3.6',tr('Hexágonos y triángulos','Hexagons and triangles')]];
function girihSvg(){const R=Math.PI/180,f=v=>v.toFixed(3);
  // Las cinco piezas de lado 1 (ángulos múltiplos de 36°), con las líneas de lazo a 54° del lado (método de Hankin)
  const poli=(angs)=>{let x=0,y=0,a=0;const P=[[0,0]];angs.slice(0,-1).forEach(g=>{x+=Math.cos(a*R);y+=Math.sin(a*R);P.push([x,y]);a+=180-g;});return P;};
  const P={dec:poli(Array(10).fill(144)),pen:poli(Array(5).fill(108)),hex:poli([72,144,144,72,144,144]),paj:poli([72,72,216,72,72,216]),rom:poli([72,108,72,108])};
  const N=[['dec',tr('Decágono','Decagon')],['pen',tr('Pentágono','Pentagon')],['hex',tr('Hexágono alargado','Elongated hexagon')],['paj',tr('Pajarita','Bowtie')],['rom',tr('Rombo','Rhombus')]];
  return `<div class="girih">${N.map(([k,n])=>{const Q=P[k],xs=Q.map(p=>p[0]),ys=Q.map(p=>p[1]),x0=Math.min(...xs)-.15,y0=Math.min(...ys)-.15,w=Math.max(...xs)-x0+.15,h=Math.max(...ys)-y0+.15;
    const L=HANKIN.lineas(Q,54);return `<figure><svg viewBox="${f(x0)} ${f(-(y0+h))} ${f(w)} ${f(h)}" role="img" aria-label="${n}"><defs><clipPath id="gi-${k}"><path d="M${Q.map(p=>f(p[0])+' '+f(-p[1])).join('L')}Z"/></clipPath></defs><path d="M${Q.map(p=>f(p[0])+' '+f(-p[1])).join('L')}Z" class="gi-p"/><path clip-path="url(#gi-${k})" d="${L.map(([a,b])=>`M${f(a[0])} ${f(-a[1])}L${f(b[0])} ${f(-b[1])}`).join('')}" class="gi-l"/></svg><figcaption>${n}</figcaption></figure>`;}).join('')}</div>`;}
function lineaTiempo(){const L=INDICE.filter(x=>x.col==='Estrellas'&&x.fecha&&/\d{3,4}/.test(x.fecha)).map(x=>Object.assign({a:+x.fecha.match(/\d{3,4}/)[0]},x)).sort((a,b)=>a.a-b.a);
  const vistos=new Set();return `<ol class="tiempo">${L.filter(x=>{const k=x.lugar+x.ciudad;if(vistos.has(k))return false;vistos.add(k);return true;}).map(x=>`<li><b>${esc0(x.fecha)}</b><span>${esc0(x.lugar)} · ${esc0(x.ciudad)}</span><a href="${x.h}">${esc0(x.nombre)}</a></li>`).join('')}</ol>`;}
let RETO=null;
function nuevoReto(){const A=INDICE.filter(x=>x.ll),x=A[Math.floor(Math.random()*A.length)],tipo=Math.random()<.5?'ciudad':'fam';
  const T=FAMILIAS.textos(EN).nombres,ops=tipo==='ciudad'?[x.ciudad,...[...new Set(A.map(z=>z.ciudad))].filter(c=>c!==x.ciudad).sort(()=>Math.random()-.5).slice(0,3)]:['f8','f6','f10','otras'];
  RETO={x,tipo,ops:tipo==='ciudad'?ops.sort(()=>Math.random()-.5):ops,bien:tipo==='ciudad'?x.ciudad:x.fam,hecho:false};}
function pintarReto(){if(!RETO)nuevoReto();const T=FAMILIAS.textos(EN).nombres,r=RETO;
  $('reto').innerHTML=`<p class="reto-q">${r.tipo==='ciudad'?tr(`¿En qué ciudad está «${esc0(r.x.lugar)}», de donde sale «${esc0(r.x.nombre)}»?`,`In which city is “${esc0(r.x.lugar)}”, where “${esc0(r.x.nombre)}” comes from?`):tr(`¿De qué familia es «${esc0(r.x.nombre)}» (${esc0(r.x.col)})?`,`Which family does “${esc0(r.x.nombre)}” (${esc0(r.x.col)}) belong to?`)}</p>
    <div class="ops reto-ops">${r.ops.map(o=>`<button data-o="${esc0(o)}"${r.hecho?' disabled':''}${r.hecho&&o===r.bien?' class="reto-bien"':''}>${r.hecho&&o===r.bien?'✓ ':''}${r.tipo==='ciudad'?esc0(o):T[o][0]}</button>`).join('')}</div>
    <p id="reto-msg" role="status" aria-live="polite">${r.msg||''}</p>${r.hecho?`<div class="ops"><button id="reto-sig">${tr('Otra pregunta','Another question')}</button> <a class="btn-pill" href="${r.x.h}">${tr('Ver el patrón','See the pattern')}</a></div>`:''}`;
  $('reto').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{r.hecho=true;r.msg=b.dataset.o===r.bien?tr('¡Correcto!','Correct!'):tr('No es esa: la buena lleva ✓.','Not that one: the right answer has a ✓.');pintarReto();const s2=$('reto-sig');if(s2)s2.focus();});
  const sg=$('reto-sig');if(sg)sg.onclick=()=>{nuevoReto();pintarReto();const b=$('reto').querySelector('[data-o]');if(b)b.focus();};}
function fichaPDF(nivel){const doc=PDFS.pagina(21,29.7),t=(x,y,s,pt,g)=>doc.texto(x,y,s,pt||11,g==null?0.15:g);let y=2.2;
  const linea=(s,pt)=>{const max=pt>11?60:92;const pal=s.split(' ');let l='';for(const w of pal){if((l+' '+w).length>max){t(2,y,l.trim(),pt);y+=pt>11?0.75:0.55;l='';}l+=' '+w;}if(l.trim()){t(2,y,l.trim(),pt);y+=pt>11?0.75:0.55;}};
  linea(nivel==='primaria'?'Mosaicos · Ficha de Primaria: polígonos y estrellas':'Mosaicos · Ficha de ESO: ángulos, simetría y redes',14);y+=0.2;
  linea('Nombre: ______________________________    Fecha: ____________',11);y+=0.3;
  const A=nivel==='primaria'?['1. Con el compás abierto a 5 cm, traza una circunferencia. Sin cerrar el compás, pincha en un punto de la circunferencia y marca otro punto; sigue alrededor. ¿Cuántas marcas salen? Únelas: ¿qué polígono has dibujado?','2. Une las marcas saltando una sí y una no. ¿Qué figura sale? ¿Y si las unes todas con las de enfrente?','3. Colorea tu dibujo con dos colores de forma que dos piezas que se tocan por un lado no tengan el mismo color. ¿Lo has conseguido?','4. ¿Cuántos ejes de simetría tiene un hexágono regular? Dibújalos con regla.']
    :['1. Una estrella de 8 puntas tiene una punta cada ___ grados. ¿Por qué encaja en una cuadrícula y una de 10 no? (Pista: la red cuadrada se repite al girarla 90°).','2. En un vértice de un mosaico, los ángulos que se juntan suman 360°. Comprueba que en la red de octógonos y cuadrados (4.8.8) se cumple: 90° + 135° + 135° = ___.','3. La circunferencia se divide en 3, 4, 5, 6, 8 y 10 partes de forma exacta con compás y regla, pero no en 7 ni en 9. Busca quién lo demostró (Gauss y Wantzel) y explica con tus palabras qué significa.','4. Con regla y compás, construye un octógono regular dentro de un cuadrado de 8 cm. Prolonga sus lados hasta que se crucen: ¿qué estrella sale?','5. En un patrón de la app, busca un espejo y un centro de giro. ¿De qué orden es el giro (media vuelta, un tercio, un cuarto, un sexto)?'];
  A.forEach(s=>{linea(s,11);y+=0.35;});
  // Espacio para dibujar, con una circunferencia de partida
  const cy=Math.max(y+6,19);doc.circulo(10.5,cy,5,0.6,0.25,[1,1]);doc.linea(10.2,cy,10.8,cy,0.3,0.3);doc.linea(10.5,cy-0.3,10.5,cy+0.3,0.3,0.3);
  t(2,28.6,'Mosaicos · indalo-apps.github.io/mosaicos · Uso educativo gratuito.',8,0.4);
  return doc.blob();}
function saber(){mostrar('saber');
  cab(tr('Saber más','More to know'),tr('La geometría que hay debajo','The geometry underneath'),'#inicio','');
  $('saber-teselas').innerHTML=TESEL.map(([k,v,n])=>`<figure><div class="sab-svg">${HANKIN.svg(k,HANKIN.REDES[k].def,true)}</div><figcaption><b>${v}</b> · ${n}</figcaption></figure>`).join('');
  $('saber-girih').innerHTML=girihSvg();$('saber-tiempo').innerHTML=lineaTiempo();pintarReto();
  ['primaria','eso'].forEach(n=>{$('ficha-'+n).onclick=async()=>{const b=fichaPDF(n),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`mosaicos-ficha-${n}.pdf`;document.body.appendChild(a);a.click();a.remove();$('ficha-msg').textContent=tr('Ficha descargada.','Worksheet downloaded.');};});
  $('saber-hk').onclick=()=>HANKIN.abrir();$('saber-tu').onclick=()=>HANKIN.abrir('tu');}
// ---- Mis dibujos
// v2.15: abrir un alicatado guarda su estado (vista, paso…); «Coloreado» solo si los colores no son los de partida
const pintado=pintadoPat; // v2.17: la misma regla sirve para el progreso de la galería (progreso.js)
const esc0=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function resumenCol(){try{const r=JSON.parse(localStorage.getItem('mosaicos-colecciones-v1')||'{}');return r&&typeof r==='object'?r:{};}catch(e){return {};}}
function misDibujos(){const out=[];let E={};try{E=JSON.parse(localStorage.getItem('laceria-estado-v2')||'{}').p||{};}catch(e){}
  let PRr={};try{PRr=JSON.parse(localStorage.getItem('laceria-practica-v1')||'{}')||{};}catch(e){}
  for(const p of Object.values(PATS)){const col=pintado(p,E[p.id]),rep=(PRr[p.id]||[]).length>0,pap=!!(HECHO.d[p.id]||{}).p;if(col||rep||pap)out.push({p,col,rep,pap});}
  for(const c of CONS.L)if((PRr['c-'+c.id]||[]).length)out.push({c,rep:true});
  // 3.2: también los de Estrellas y Rosetas (su resumen lo guardan ellas)
  const R=resumenCol();for(const [pag,L] of Object.entries(R.dib||{}))if(ICO_COL[pag]&&Array.isArray(L))for(const x of L)out.push({otra:Object.assign({pag},x)});
  return out;}
// 3.14 · Fotos de cada dibujo en «Mis dibujos» (también los que solo tienen fotos)
async function fotosMis(){if(typeof FOTOS==='undefined')return;const F=await FOTOS.lista(),G={};F.forEach(x=>{(G[x.pag+'|'+x.id]=G[x.pag+'|'+x.id]||[]).push(x);});if(!Object.keys(G).length)return;
  let ul=$('lista-mis').querySelector('ul.lista-c');if(!ul){$('lista-mis').innerHTML='<ul class="lista-c"></ul>';ul=$('lista-mis').firstChild;}
  for(const [k,L] of Object.entries(G)){const [pag,id]=k.split('|'),h=(pag==='index.html'?'':pag)+'#',li=[...ul.children].find(x=>{const a=x.querySelector('a');const hr=a&&a.getAttribute('href')||'';return hr.startsWith(pag==='index.html'?'#a/'+id+'/':pag+'#e/'+id+'/');});
    const tira=`<div class="fotos-mis" role="group" aria-label="${tr('Fotos de','Photos of')} ${esc0(L[0].nombre)}">${L.map(x=>`<figure><img src="${URL.createObjectURL(x.blob)}" alt="${tr('Foto de','Photo of')} ${FOTOS.ETQ[x.etapa]||x.etapa}, ${FOTOS.fecha(x.t)}"><figcaption>${FOTOS.ETQ[x.etapa]||x.etapa}</figcaption></figure>`).join('')}</div>`;
    if(li)li.insertAdjacentHTML('beforeend',tira);else ul.insertAdjacentHTML('beforeend',`<li><a href="${pag==='index.html'?'#a/'+id+'/trazado':pag+'#e/'+id+'/colorear'}"><span>${esc0(L[0].nombre)}</span><small>${L.length} ${L.length===1?tr('foto','photo'):tr('fotos','photos')}</small></a>${tira}</li>`);}}
function mis(){mostrar('mis');setTimeout(fotosMis,0);cab(tr('Mis dibujos','My drawings'),tr('Guardados en este dispositivo','Saved on this device'),'#inicio','');const L=misDibujos();
  let E={};try{E=JSON.parse(localStorage.getItem('laceria-estado-v2')||'{}').p||{};}catch(e){}
  $('lista-mis').innerHTML=L.length?'<ul class="lista-c">'+L.map(x=>{
    if(x.c)return `<li><a href="#c/${x.c.id}">${mini(x.c)}<span>${lt(x.c.nombre)}</span><small>${tr('Repasado a mano','Traced by hand')}</small></a></li>`;
    if(x.otra){const o=x.otra,col=NOM_COL[o.pag];return `<li><a href="${o.pag}#e/${encodeURIComponent(o.id)}/${o.col?'colorear':'trazar'}"><img src="${ICO_COL[o.pag]}" alt="" width="48" height="48" class="mis-ic"><span>${esc0(o.nombre)} <span class="mis-col">· ${col}</span></span><small>${[o.col&&tr('Coloreado','Colored'),o.traz&&tr('Trazado','Drawn'),o.pap&&tr('Dibujado en papel','Drawn on paper')].filter(Boolean).join(' · ')}</small></a></li>`;}
    const g=E[x.p.id],d=datos(x.p),[a,b,w]=x.p.vistas.mod,pal=Object.values(x.p.paletas)[0];
    const sv=renderLazo(d,{x0:a,y0:b,w,h:w,cols:g&&g.cols||pal.cols,over:{},ribbon:g&&g.ribbon||pal.ribbon,outline:g&&g.outline||pal.outline,rw:g&&g.rw||x.p.rw,ow:x.p.ow,interlace:false}).replace('width="100%"','aria-hidden="true" focusable="false"');
    return `<li><a href="#a/${x.p.id}/${x.col?'colorear':'trazado'}">${sv}<span>${x.p.nombre}</span><small>${[x.col&&tr('Coloreado','Colored'),x.rep&&tr('Repasado a mano','Traced by hand'),x.pap&&tr('Dibujado en papel','Drawn on paper')].filter(Boolean).join(' · ')}</small></a></li>`;}).join('')+'</ul>'
    :`<div class="vacio">${icono('imagen','ic vacio-ic')}<p>${tr('Todavía no has coloreado ni repasado ningún dibujo. Empieza por un alicatado o por «Aprender a trazar».','You have not colored or traced anything yet. Start with a tile pattern or with “Learn to draw”.')}</p><p><a class="btn-pill vacio-a" href="#recorrido">${tr('Recorrido para empezar','A path to get started')}</a></p></div>`;}
// ---- Teselar
const TS={marcar:true,color:false};
// 3.4: marcas del rombo (cuadrado girado 45°, centrado en una esquina) o del rectángulo de 2 × 1 sobre una red de módulos mw × mh,
// recortadas al dibujo; se resalta la primera forma entera
function marcasForma(FO,x0,y0,w,h,mw,mh,c,r,sw){
  const id='tsclip'+Math.round(Math.random()*1e9);let q=`<defs><clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#${id})" fill="none" stroke="#e0a526" stroke-width="${sw}" stroke-dasharray="${sw*4} ${sw*3}">`;
  const rombo=(x,y)=>`${x+mw},${y} ${x},${y+mh} ${x-mw},${y} ${x},${y-mh}`;let hi='';
  if(FO==='rombo'){for(let i=0;i<=c;i++)for(let j=0;j<=r;j++)if((i+j)%2===0)q+=`<polygon points="${rombo(x0+i*mw,y0+j*mh)}"/>`;
    const [i,j]=c>=2&&r>=2?[1,1]:[0,0];hi=`<polygon points="${rombo(x0+i*mw,y0+j*mh)}" fill="#e0a526" fill-opacity="0.12" stroke="#e0a526" stroke-width="${sw*2.2}"${i?'':` clip-path="url(#${id})"`}/>`;}
  else{for(let i=2;i<c;i+=2)q+=`<line x1="${x0+i*mw}" y1="${y0}" x2="${x0+i*mw}" y2="${y0+h}"/>`;for(let j=1;j<r;j++)q+=`<line x1="${x0}" y1="${y0+j*mh}" x2="${x0+w}" y2="${y0+j*mh}"/>`;
    hi=`<rect x="${x0}" y="${y0}" width="${Math.min(2*mw,w)}" height="${mh}" fill="#e0a526" fill-opacity="0.12" stroke="#e0a526" stroke-width="${sw*2.2}"/>`;}
  return q+`<rect x="${x0}" y="${y0}" width="${w}" height="${h}"/></g>`+hi;}
const chipForma=(FO,c,r,cuad=true)=>FO==='rombo'?(cuad?tr(`${c} × ${r} módulos · rombos (cuadrado girado 45°), uno resaltado`,`${c} × ${r} modules · rhombuses (square turned 45°), one highlighted`):tr(`${c} × ${r} módulos · rombos, uno resaltado`,`${c} × ${r} modules · rhombuses, one highlighted`)):tr(`${c} × ${r} módulos · rectángulos de 2 × 1, el primero resaltado`,`${c} × ${r} modules · 2 × 1 rectangles, the first one highlighted`);
const modTxtForma=(FO,mw,mh)=>FO==='rombo'?k=>tr(`${cmPapel(Math.hypot(mw,mh)*k)} de lado (rombo; diagonales de ${cmPapel(2*mw*k).replace(' cm','')} y ${cmPapel(2*mh*k)})`,`${cmPapel(Math.hypot(mw,mh)*k)} per side (rhombus; diagonals ${cmPapel(2*mw*k).replace(' cm','')} and ${cmPapel(2*mh*k)})`):FO==='rect'?k=>tr(`${cmPapel(2*mw*k).replace(' cm','')} × ${cmPapel(mh*k)} (rectángulo de 2 × 1)`,`${cmPapel(2*mw*k).replace(' cm','')} × ${cmPapel(mh*k)} (2 × 1 rectangle)`):null;
// Construye el teselado: c × r módulos. Devuelve el SVG, el texto del chip, la caja y la red de traslación (para repetir el dibujo a mano)
function tsConstruir(c,r,marcar,conColor,fondo){
  const mos=PAT.tipo==='mosaico',blanco=Array(PAT.nombres.length).fill('#ffffff'),k=PAT.W/24;
  let o=mos?{cols:blanco,over:{},ribbon:'#4a4a4a',outline:'#4a4a4a',rw:0.1*k,ow:0,wc:false,grid:false,construct:false}:{cols:blanco,over:{},ribbon:'#ffffff',outline:'#3a3a3a',ow:0.07,wc:false,grid:false,construct:false};
  if(conColor)o={cols:st.cols,over:st.over,ribbon:st.ribbon,outline:st.outline,ow:st.ow,wc:false,grid:false,construct:false,rwc:st.rw};
  const RW=v=>conColor?st.rw:v;
  const M=PAT.modulo;
  const FO=FORMAS.elegida(PAT,TS.forma).id;
  if(M&&M.tipo==='hex'&&FO==='rect'){ // 3.4: rectángulo de lados 1 : √3 (dos hexágonos), con estrellas en las esquinas y en el centro
    const R=M.R,L=R*Math.sqrt(3),H3=3*R,O=[M.cx,M.cy],x0=O[0],y0=O[1],w=c*L,h=r*H3,caja=[[x0,y0],[x0+w,y0],[x0+w,y0+h],[x0,y0+h]];
    datos(PAT);const key='r'+c+'x'+r;PAT.Dts=PAT.Dts||{};if(!PAT.Dts[key])PAT.Dts[key]=MOTOR.zona(PAT,PAT.prep,x0-2,y0-2,x0+w+2,y0+h+2);
    let sv=renderLazo(PAT.Dts[key],Object.assign({},o,{x0:x0-0.3,y0:y0-0.3,w:w+0.6,h:h+0.6,rw:RW(PAT.rw),interlace:true,clip:fondo?null:caja}));
    if(marcar){const sw=w/250;let q=`<g fill="none" stroke="#e0a526" stroke-width="${sw}" stroke-dasharray="${sw*4} ${sw*3}">`;
      for(let i=1;i<c;i++)q+=`<line x1="${x0+i*L}" y1="${y0}" x2="${x0+i*L}" y2="${y0+h}"/>`;for(let j=1;j<r;j++)q+=`<line x1="${x0}" y1="${y0+j*H3}" x2="${x0+w}" y2="${y0+j*H3}"/>`;
      q+=`<rect x="${x0}" y="${y0}" width="${w}" height="${h}"/></g><rect x="${x0}" y="${y0}" width="${L}" height="${H3}" fill="#e0a526" fill-opacity="0.12" stroke="#e0a526" stroke-width="${sw*2.2}"/>`;sv=sv.replace(/<\/svg>$/,q+'</svg>');}
    return {sv,vb:[x0-0.3,y0-0.3,w+0.6,h+0.6],red:{O,A:[L,0],B:[0,H3],tam:L},modTxt:k=>tr(`${cmPapel(L*k).replace(' cm','')} × ${cmPapel(H3*k)} (rectángulo)`,`${cmPapel(L*k).replace(' cm','')} × ${cmPapel(H3*k)} (rectangle)`),chip:tr(`${c} × ${r} rectángulos · el primero, resaltado`,`${c} × ${r} rectangles · the first one highlighted`)};}
  if(M&&M.tipo==='hex'&&(FO==='tri'||FO==='rombo')){ // módulo mínimo del libro: triángulo entre tres estrellas; reflejado forma un rombo, que se repite (3.4: o el rombo solo)
    const tri=FO==='tri';
    const R=M.R,L=R*Math.sqrt(3),A=[L,0],B=[L/2,1.5*R],O=[M.cx,M.cy],pt=(i,j)=>[O[0]+i*A[0]+j*B[0],O[1]+i*A[1]+j*B[1]];
    const caja=[pt(0,0),pt(c,0),pt(c,r),pt(0,r)],xs=caja.map(p=>p[0]),ys=caja.map(p=>p[1]),x0=Math.min(...xs)-0.4,y0=Math.min(...ys)-0.4,w=Math.max(...xs)-x0+0.4,h=Math.max(...ys)-y0+0.4;
    datos(PAT);const key='t'+c+'x'+r;PAT.Dts=PAT.Dts||{};if(!PAT.Dts[key])PAT.Dts[key]=MOTOR.zona(PAT,PAT.prep,x0-2,y0-2,x0+w+2,y0+h+2);
    let sv=renderLazo(PAT.Dts[key],Object.assign({},o,{x0,y0,w,h,rw:RW(PAT.rw),interlace:true,clip:fondo?null:caja}));
    const P=a=>a.map(p=>p.map(v=>v.toFixed(3)).join(',')).join(' '),sw=w/250;
    if(marcar){let q=`<g fill="none" stroke="#e0a526" stroke-width="${sw}" stroke-dasharray="${sw*4} ${sw*3}">`;
      for(let i=0;i<c;i++)for(let j=0;j<r;j++)q+=`<polygon points="${P([pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)])}"/>`+(tri?`<line x1="${pt(i+1,j)[0]}" y1="${pt(i+1,j)[1]}" x2="${pt(i,j+1)[0]}" y2="${pt(i,j+1)[1]}"/>`:'');
      q+=tri?`</g><polygon points="${P([pt(0,0),pt(1,0),pt(0,1)])}" fill="#e0a526" fill-opacity="0.18" stroke="#e0a526" stroke-width="${sw*2.2}"/><polygon points="${P([pt(1,0),pt(1,1),pt(0,1)])}" fill="#2f4fa3" fill-opacity="0.12" stroke="#2f4fa3" stroke-width="${sw*1.8}"/>`:`</g><polygon points="${P([pt(0,0),pt(1,0),pt(1,1),pt(0,1)])}" fill="#e0a526" fill-opacity="0.12" stroke="#e0a526" stroke-width="${sw*2.2}"/>`;sv=sv.replace(/<\/svg>$/,q+'</svg>');}
    return {sv,vb:[x0,y0,w,h],red:{O,A,B,tam:L},modTxt:tri?null:k=>tr(`${cmPapel(L*k)} de lado (rombo de 60° y 120°)`,`${cmPapel(L*k)} per side (60°/120° rhombus)`),chip:tri?tr(`${c} × ${r} rombos · el triángulo y su reflejo, resaltados`,`${c} × ${r} rhombuses · the triangle and its reflection highlighted`):tr(`${c} × ${r} rombos · el primero, resaltado`,`${c} × ${r} rhombuses · the first one highlighted`)};}
  if(M&&M.tipo==='hex'){ // módulo hexagonal: filas desplazadas medio hexágono
    const R=M.R,a=R*Math.sqrt(3)/2,cen=[];for(let j=0;j<r;j++)for(let i=0;i<c;i++)cen.push([M.cx+i*2*a+(j%2)*a,M.cy+j*1.5*R]);
    const x0=M.cx-a-0.3,y0=M.cy-R-0.3,w=(2*c+(r>1?1:0))*a+0.6,h=(1.5*(r-1)+2)*R+0.6;
    datos(PAT);const key='h'+c+'x'+r;PAT.Dts=PAT.Dts||{};if(!PAT.Dts[key])PAT.Dts[key]=MOTOR.zona(PAT,PAT.prep,x0-2,y0-2,x0+w+2,y0+h+2);
    let sv=renderLazo(PAT.Dts[key],Object.assign({},o,{x0,y0,w,h,rw:RW(PAT.rw),interlace:true}));
    const hx=([x,y])=>Array.from({length:6},(_,i)=>{const t=(90+60*i)*Math.PI/180;return (x+R*Math.cos(t)).toFixed(3)+','+(y+R*Math.sin(t)).toFixed(3);}).join(' ');
    if(marcar){const sw=w/250;let q=`<g fill="none" stroke="#e0a526" stroke-width="${sw}" stroke-dasharray="${sw*4} ${sw*3}">`+cen.slice(1).map(p=>`<polygon points="${hx(p)}"/>`).join('')+'</g>';
      q+=`<polygon points="${hx(cen[0])}" fill="#e0a526" fill-opacity="0.12" stroke="#e0a526" stroke-width="${sw*2.2}"/>`;sv=sv.replace(/<\/svg>$/,q+'</svg>');}
    return {sv,vb:[x0,y0,w,h],red:{O:[M.cx,M.cy],A:[2*a,0],B:[a,1.5*R],tam:2*a},chip:tr(`${c} × ${r} módulos hexagonales · el primero, resaltado`,`${c} × ${r} hexagonal modules · the first one highlighted`)};}
  if(M){ // módulo mínimo distinto del bloque de color (o girado en el muro): se teselan módulos de lado m
    const m=M.m,w=c*m,h=r*m,g=(M.giro||0)*Math.PI/180,dx=c%2?0:m/2,dy=r%2?0:m/2;
    const P=[M.cx+dx*Math.cos(-g)-dy*Math.sin(-g),M.cy+dx*Math.sin(-g)+dy*Math.cos(-g)],x0=P[0]-w/2,y0=P[1]-h/2,R=Math.hypot(w,h)/2+2;
    datos(PAT);const key=[c,r].join('x');PAT.Dts=PAT.Dts||{};if(!PAT.Dts[key])PAT.Dts[key]=MOTOR.zona(PAT,PAT.prep,P[0]-R,P[1]-R,P[0]+R,P[1]+R);
    let sv=renderLazo(PAT.Dts[key],Object.assign({},o,{x0,y0,w,h,rw:mos?(conColor?st.rw:o.rw):RW(PAT.rw),interlace:!mos,giro:M.giro?[M.giro,P[0],P[1]]:null}));
    if(marcar&&FO!=='cuad')sv=sv.replace(/<\/svg>$/,marcasForma(FO,x0,y0,w,h,m,m,c,r,w/250)+'</svg>');
    else if(marcar){const sw=w/250;let q=`<g fill="none" stroke="#e0a526" stroke-width="${sw}" stroke-dasharray="${sw*4} ${sw*3}">`;
      for(let i=1;i<c;i++)q+=`<line x1="${x0+i*m}" y1="${y0}" x2="${x0+i*m}" y2="${y0+h}"/>`;for(let j=1;j<r;j++)q+=`<line x1="${x0}" y1="${y0+j*m}" x2="${x0+w}" y2="${y0+j*m}"/>`;
      q+=`</g><rect x="${x0}" y="${y0}" width="${m}" height="${m}" fill="#e0a526" fill-opacity="0.12" stroke="#e0a526" stroke-width="${sw*2.2}"/>`;sv=sv.replace(/<\/svg>$/,q+'</svg>');}
    return {sv,vb:[x0,y0,w,h],red:{O:[x0,y0],A:[m,0],B:[0,m],tam:m},modTxt:modTxtForma(FO,m,m),chip:(FO!=='cuad'?chipForma(FO,c,r):tr(`${c} × ${r} módulos · el primero, resaltado`,`${c} × ${r} modules · the first one highlighted`))+(M.nota?tr(...M.nota):M.giro?tr(' · derecho, como en el libro',' · upright, as in the book'):'')};}
  if(conColor)o.rw=st.rw;
  let sv=svgColor(c,r,'100%','100%',o).replace(/ width="100%" height="100%"/,' width="100%"');
  if(marcar&&FO!=='cuad')sv=sv.replace(/<\/svg>$/,marcasForma(FO,0,0,c*PAT.W,r*PAT.H,PAT.W,PAT.H,c,r,c*PAT.W/250)+'</svg>');
  else if(marcar){const W=PAT.W,H=PAT.H,w=c*W,h=r*H,sw=w/250;let g=`<g fill="none" stroke="#e0a526" stroke-width="${sw}" stroke-dasharray="${sw*4} ${sw*3}">`;
    for(let i=1;i<c;i++)g+=`<line x1="${i*W}" y1="0" x2="${i*W}" y2="${h}"/>`;for(let j=1;j<r;j++)g+=`<line x1="0" y1="${j*H}" x2="${w}" y2="${j*H}"/>`;
    g+=`</g><rect x="0" y="0" width="${W}" height="${H}" fill="#e0a526" fill-opacity="0.12" stroke="#e0a526" stroke-width="${sw*2.2}"/>`;sv=sv.replace(/<\/svg>$/,g+'</svg>');}
  return {sv,vb:[0,0,c*PAT.W,r*PAT.H],red:{O:[0,0],A:[PAT.W,0],B:[0,PAT.H],tam:PAT.W},modTxt:modTxtForma(FO,PAT.W,PAT.H),chip:FO!=='cuad'?chipForma(FO,c,r,PAT.W===PAT.H):tr(`${c} × ${r} módulos · el primero, resaltado`,`${c} × ${r} modules · the first one highlighted`)};}
// 3.10: lo fijo arriba es la cabecera (--alto-cab) y, en el ordenador, también las etapas: --alto-tabs es la suma (debajo se fija el dibujo)
window.altoFijo=()=>{const R=document.documentElement,c=document.getElementById('cab'),b=document.getElementById('barra-etapas');
  const cab=c?c.offsetHeight:0,tabs=b&&!b.hidden&&b.offsetParent!==null&&getComputedStyle(b).position==='sticky'?b.offsetHeight:0;
  R.style.setProperty('--alto-cab',cab+'px');R.style.setProperty('--alto-tabs',(cab+tabs)+'px');return cab+tabs;};
addEventListener('resize',altoFijo);addEventListener('hashchange',()=>setTimeout(altoFijo,50));setTimeout(altoFijo,300);altoFijo();
// ---- En papel (v2.8; v2.9 en cm, con la figura de partida, plantilla a tamaño real y medidas en Trazar)
// Figura de partida de cada alicatado, en unidades del libro: [texto, texto en inglés, medida]. La primera es la principal.
// FIG: cómo dibujarla en el papel sobre el primer módulo: circunferencias (r) y cuadrados (lado, giro respecto al módulo derecho), centrados en el módulo.
const BASE={damas36:[['Lado del cuadrado (el módulo)','Side of the square (the module)',2],['Radio de la circunferencia inicial','Radius of the starting circle',Math.SQRT2]],
  damas37:[['Lado del cuadrado','Side of the square',2],['Radio de la circunferencia inscrita','Radius of the inscribed circle',1]],
  lazo8:[['Lado de cada cuadro de la cuadrícula','Side of each grid square',1]],
  zaguan:[['Lado de cada cuadro (el ancho de la cinta)','Side of each square (the strap width)',1]],
  toledanos:[['Lado de cada triángulo de la red','Side of each triangle in the grid',1]],
  cenador6:[['Lado de cada triángulo de la red','Side of each triangle in the grid',1]],
  munecas17:[['Lado del cuadrado de 3 × 3','Side of the 3 × 3 square',3],['Lado de cada cuadro','Side of each square',1]],
  cubos:[['Lado de cada cuadro','Side of each square',1]],
  alargadas:[['Radio de las circunferencias (el lado de un cuadro)','Radius of the circles (the side of a square)',1]],
  alfardones:[['Lado de cada cuadro de la cuadrícula','Side of each grid square',1]],
  octogonos:[['Lado de cada cuadro','Side of each square',1],['Radio de la circunferencia inscrita','Radius of the inscribed circle',0.5]],
  zaguan2:[['Lado del cuadrado de 8 × 8','Side of the 8 × 8 square',8],['Lado de cada cuadro','Side of each square',1],['Radio de las circunferencias (2 cuadros)','Radius of the circles (2 squares)',2]],
  felipe:[['Radio de la circunferencia inicial','Radius of the starting circle',Math.SQRT2],['Lado del cuadrado inscrito','Side of the inscribed square',2]],
  barca:[['Lado del cuadrado de 8 × 8','Side of the 8 × 8 square',8],['Radio de la circunferencia (un cuadro)','Radius of the circle (one square)',1]],
  arrayanes:[['Radio de la circunferencia inicial','Radius of the starting circle',1]],
  jambas31:[['Lado del cuadrado inicial','Side of the starting square',2],['Radio de la circunferencia inscrita','Radius of the inscribed circle',1]],
  reyes29:[['Radio de la circunferencia (y lado del hexágono)','Radius of the circle (and side of the hexagon)',1]],
  reyes28:[['Lado del cuadrado de cada módulo','Side of the square of each module',2],['Radio de la circunferencia inscrita','Radius of the inscribed circle',1]],
  taca:[['Lado del cuadrado inicial','Side of the starting square',2],['Radio de la circunferencia inscrita','Radius of the inscribed circle',1]]};
const FIG={damas36:[{r:Math.SQRT2}],damas37:[{r:1}],felipe:[{r:Math.SQRT2}],arrayanes:[{r:1}],taca:[{lado:2,giro:45},{r:1}],reyes28:[{lado:2},{r:1}],reyes29:[{r:1}],jambas31:[{r:1}],barca:[{r:1}],zaguan2:[{r:2}]}; // si el cuadrado de partida es el propio módulo, ya va resaltado
const PAPEL={A5:[148,210],A4:[210,297],A3:[297,420]},PPK='laceria-papel-v1';
const PP=Object.assign({p:'A4',w:210,h:297,ori:null,m:15},store.get(PPK,{}));
// todas las medidas, en centímetros (internamente se guardan en milímetros)
const num=(v,d=1)=>(Math.round(v*10**d)/10**d).toLocaleString(EN?'en':'es',{minimumFractionDigits:0,maximumFractionDigits:d});
const cm=v=>{const c=v/10,q=Math.abs(c*20-Math.round(c*20))<1e-6&&Math.abs(c*10-Math.round(c*10))>1e-6;return num(c,q?2:1)+' cm';}; // 2,25 cm (la mitad de 4,5) se escribe entero, no «2,3»
// Papel y escala: dónde cabe el dibujo de columnas × filas (R = resultado de tsConstruir)
function calcPapel(R){const [vx,vy,vw,vh]=R.vb,m=Math.max(0,+PP.m||0),a=+PP.w||0,b=+PP.h||0;
  const esc=(W,H)=>Math.min((W-2*m)/vw,(H-2*m)/vh);
  const base=PP.p==='med'?[Math.min(a,b),Math.max(a,b)]:PAPEL[PP.p];
  const ori=PP.ori||(esc(base[1],base[0])>esc(base[0],base[1])?'h':'v');
  const [PW,PH]=ori==="h"?[base[1],base[0]]:base;let k=esc(PW,PH);
  if(!(PW>0&&PH>0)||!(k>0))return {ok:false,PW,PH,ori,m};
  // v2.13: la medida principal (la primera de «En papel», con la que se empieza a trazar) se redondea hacia abajo
  // a centímetros o medios centímetros; si es menor de 2 cm, a milímetros. Las demás salen de ella.
  const b0=(BASE[PAT.id]||[])[0];let paso=0;
  // Si las otras medidas son una parte exacta de la primera (cuadro de 1 en un cuadrado de 8), se procura que también salgan redondas, sin achicar más de un 20 %.
  if(b0){const v=b0[2]*(PAT.k||1)*k;paso=v>=20?5:1;let r=Math.floor(v/paso+1e-9)*paso;
    const mn=Math.min(...BASE[PAT.id].map(x=>x[2])),q=b0[2]/mn;
    if(q>1&&q<=16&&Math.abs(q-Math.round(q))<1e-9){const r2=Math.floor(v/(paso*q)+1e-9)*paso*q;if(r2>=0.8*v)r=r2;}
    if(r>0)k*=r/v;}
  const dw=vw*k,dh=vh*k;return {ok:true,PW,PH,ori,m,k,paso,vb:R.vb,dw,dh,x0:(PW-dw)/2,y0:(PH-dh)/2};}
// Centro del primer módulo, en coordenadas del dibujo del teselado (null si no hay figura de partida que dibujar)
function centroFig(R){const M=PAT.modulo;if(!FIG[PAT.id]||!M)return null;
  if(M.tipo==='hex')return FORMAS.elegida(PAT,TS.forma).id==='hex'?[M.cx,M.cy]:null;
  const f=M.fig||0.5;return [R.red.O[0]+M.m*f,R.red.O[1]+M.m*f];} // M.fig: dónde cae el cuadrado de partida dentro del módulo (n.º 28: el primer módulo de la baldosa)
// Centros de todos los módulos del dibujo (v2.14): donde se pincha el compás en cada uno, en coordenadas del dibujo
function centrosFig(R){const C=centroFig(R),M=PAT.modulo;if(!C)return [];const L=[];
  if(M.tipo==='hex'){const a=M.R*Math.sqrt(3)/2;for(let j=0;j<EX.r;j++)for(let i=0;i<EX.c;i++)L.push([M.cx+i*2*a+(j%2)*a,M.cy+j*1.5*M.R]);return L;}
  const {A,B}=R.red;for(let j=0;j<EX.r;j++)for(let i=0;i<EX.c;i++)L.push([C[0]+i*A[0]+j*B[0],C[1]+i*A[1]+j*B[1]]);return L;}
// Papel en SVG (mm): el dibujo a escala, márgenes, cotas en cm y la figura de partida
function svgPapel(R,G,{conCotas=true,conDibujo=true,gris=false,pagina=false}={}){
  const {PW,PH,x0,y0,dw,dh,k,m}=G,[vx,vy,vw,vh]=G.vb,kl=PAT.k||1,fs=Math.max(PW,PH)/22,sw=Math.max(PW,PH)/400;
  const X=x=>x0+(x-vx)*k,Y=y=>y0+(y-vy)*k;
  let dib='';if(conDibujo){dib=R.sv.replace(/<svg([^>]*?)\swidth="[^"]*"/,'<svg$1').replace('<svg ',`<svg x="${x0}" y="${y0}" width="${dw}" height="${dh}" `);if(gris)dib=`<g opacity="0.35">${dib}</g>`;}
  const flecha=`<marker id="pp-fl" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#1d4ed8"/></marker><marker id="pp-flr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#b5444b"/></marker>`;
  // v2.16: las medidas no se pisan. Cada texto tiene varios sitios posibles y se pone en el primero libre (cajas medidas con el tipo de letra)
  const raya=(x1,y1,x2,y2,col='#1d4ed8',mk='pp-fl')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${sw}" marker-start="url(#${mk})" marker-end="url(#${mk})"/>`;
  const ETQ=[],CR=[];let mc=null;try{mc=document.createElement('canvas').getContext('2d');mc.font=`${fs}px Inter,sans-serif`;}catch(e){}
  const ancho=t=>(mc?mc.measureText(t).width:t.length*fs*0.58)*1.08+fs*0.3;
  const caja=(t,{x,y,anc='middle',rot=0})=>{const w=ancho(t),a=fs*0.82,d=fs*0.3;
    if(rot)return [x-a,y-w/2,x+d,y+w/2];const l=anc==='start'?x:anc==='end'?x-w:x-w/2;return [l-fs*0.12,y-a,l+w-fs*0.12,y+d];};
  const OP=[0.5,0.3,0.7,0.15,0.85,0.05,0.95];
  const enH=(x1,x2,y,lados=['a','b'])=>{const L=[];for(const t of OP)for(const l of lados)L.push({x:x1+(x2-x1)*t,y:l==='a'?y-fs*0.38:y+fs*1.05});
    L.push({x:Math.min(x1,x2)-fs*0.35,y:y+fs*0.35,anc:'end'},{x:Math.max(x1,x2)+fs*0.35,y:y+fs*0.35,anc:'start'});return L;};
  const enV=(x,y1,y2,lados=['i','d'])=>{const L=[];for(const t of OP){const y=y1+(y2-y1)*t;for(const l of lados)L.push({x:l==='i'?x-fs*0.38:x+fs*1.05,y,rot:1});
    L.push({x:x+fs*0.45,y:y+fs*0.35,anc:'start'},{x:x-fs*0.45,y:y+fs*0.35,anc:'end'});}return L;};
  const etq=(t,col,cands,pr=2)=>ETQ.push({t,col,cands,pr});
  // sitios más alejados, con una rayita que lleva a la figura (cuando la figura es pequeña y cerca no cabe el texto)
  const lejos=(x,arriba,abajo,ax,ay)=>{const L=[];for(let n=1;n<=5;n++)for(const y of [abajo+fs*(1.05+1.25*n),arriba-fs*(0.38+1.25*n)])for(const dx of [0,-1.6,1.6,-3.2,3.2])L.push({x:x+dx*fs,y,ld:[ax,ay],pen:fs*fs*(0.6+0.25*n+Math.abs(dx)*0.1)});return L;};
  const LN=[],tramo=(x1,y1,x2,y2)=>LN.push([Math.min(x1,x2)-sw,Math.min(y1,y2)-sw,Math.max(x1,x2)+sw,Math.max(y1,y2)+sw]); // rayas que conviene no tapar
  let s=`<rect x="0" y="0" width="${PW}" height="${PH}" fill="#fff" stroke="#8a8172" stroke-width="${sw*1.5}"/>`+
    `<rect x="${m}" y="${m}" width="${PW-2*m}" height="${PH-2*m}" fill="none" stroke="#8a8172" stroke-width="${sw}" stroke-dasharray="${sw*6} ${sw*4}"/>`+dib+
    `<rect x="${x0}" y="${y0}" width="${dw}" height="${dh}" fill="none" stroke="#1d4ed8" stroke-width="${sw}"/>`;
  if(conCotas){
    if(y0>fs*1.6){const yl=y0-fs*0.6;s+=raya(x0,yl,x0+dw,yl);tramo(x0,yl,x0+dw,yl);etq(cm(dw),'#1d4ed8',enH(x0,x0+dw,yl,['a']));}
    if(x0>fs*1.6){const xl=x0-fs*0.6;s+=raya(xl,y0,xl,y0+dh);tramo(xl,y0,xl,y0+dh);etq(cm(dh),'#1d4ed8',enV(xl,y0+dh,y0,['i']));}
    if(PH-y0-dh>sw*4){s+=raya(PW/2,y0+dh,PW/2,PH);tramo(PW/2,y0+dh,PW/2,PH);etq(cm(PH-y0-dh),'#1d4ed8',enV(PW/2,y0+dh,PH,[]).concat(enV(PW/2,y0+dh,PH)));}
    if(PW-x0-dw>sw*4){const yl=y0+dh*0.82;s+=raya(x0+dw,yl,PW,yl);tramo(x0+dw,yl,PW,yl);etq(cm(PW-x0-dw),'#1d4ed8',enH(x0+dw,PW,yl));}}  // v2.13: también el margen lateral
  // figura de partida sobre el primer módulo, con su medida
  const C=centroFig(R);
  if(C){const cx=X(C[0]),cy=Y(C[1]),RO='#b5444b';let f='';
    for(const q of FIG[PAT.id]){
      if(q.r){const r=q.r*kl*k;f+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${RO}" stroke-width="${sw*1.6}"/><line x1="${cx}" y1="${cy}" x2="${cx+r}" y2="${cy}" stroke="${RO}" stroke-width="${sw*1.2}"/><circle cx="${cx}" cy="${cy}" r="${sw*2.5}" fill="${RO}"/>`;
        etq('R '+cm(r),RO,enH(cx,cx+r,cy).concat([{x:cx,y:cy-r-fs*0.3},{x:cx,y:cy+r+fs*1.0},{x:cx+r*0.75,y:cy-r*0.75-fs*0.2,anc:'start'},{x:cx+r*0.75,y:cy+r*0.75+fs*0.9,anc:'start'}],lejos(cx+r/2,cy-r,cy+r,cx+r/2,cy)),0);}
      else{const l=q.lado*kl*k;f+=`<rect x="${cx-l/2}" y="${cy-l/2}" width="${l}" height="${l}" fill="none" stroke="${RO}" stroke-width="${sw*1.6}" stroke-dasharray="${sw*5} ${sw*2.5}" transform="rotate(${q.giro} ${cx} ${cy})"/>`;
        if(!q.giro){const sinPunta=L=>L.filter(c=>!c.anc);etq(cm(l),RO,sinPunta(enH(cx-l/2,cx+l/2,cy-l/2,['a'])).concat(sinPunta(enH(cx-l/2,cx+l/2,cy+l/2,['b'])),sinPunta(enV(cx-l/2,cy+l/2,cy-l/2,['i'])),sinPunta(enV(cx+l/2,cy+l/2,cy-l/2,['d'])),lejos(cx,cy-l/2,cy+l/2,cx-l/2,cy-l/2)),0);}}}
    // v2.13: dónde pinchar el compás, medido desde el borde izquierdo y el de arriba del papel
    if(conCotas){const RO2='#b5444b',d=`stroke="${RO2}" stroke-width="${sw}" stroke-dasharray="${sw*3} ${sw*2}"`;
      f+=`<line x1="0" y1="${cy}" x2="${cx}" y2="${cy}" ${d} marker-start="url(#pp-flr)"/><line x1="${cx}" y1="0" x2="${cx}" y2="${cy}" ${d} marker-start="url(#pp-flr)"/>`+
        centrosFig(R).map(([u,v])=>{const px=X(u),py=Y(v);CR.push([px-fs*0.5,py-fs*0.5,px+fs*0.5,py+fs*0.5]);return `<line x1="${px-fs*0.5}" y1="${py}" x2="${px+fs*0.5}" y2="${py}" stroke="${RO2}" stroke-width="${sw*1.4}"/><line x1="${px}" y1="${py-fs*0.5}" x2="${px}" y2="${py+fs*0.5}" stroke="${RO2}" stroke-width="${sw*1.4}"/><circle cx="${px}" cy="${py}" r="${sw*2}" fill="${RO2}"/>`;}).join('');
      tramo(0,cy,cx,cy);tramo(cx,0,cx,cy);etq(cm(cx),RO2,enH(0,cx,cy,['b','a']).concat(lejos(cx/2,cy,cy,cx/2,cy)),1);etq(cm(cy),RO2,enV(cx,0,cy).concat(lejos(cx,cy/2,cy/2,cx,cy/2)),1);}
    s+=f;}
  // colocar los textos: primero el sitio sin choques; si no hay, el que menos pisa (dentro del papel o de la vista)
  {const pie=pagina?Math.max(3,m*0.35)+Math.min(3.2,Math.max(2.2,m*0.28))*2.6:0,LIM=pagina?[0,0,PW,PH-pie]:[-fs,-fs,PW+fs,PH+fs],P=[];
    const sol=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
    const fuera=b=>{const w=b[2]-b[0],h=b[3]-b[1];return w*h-sol(b,LIM);};
    ETQ.sort((a,b)=>a.pr-b.pr); // primero lo de la figura, luego dónde pinchar y al final las cotas del papel, que tienen más sitios donde ir
    for(const e of ETQ){let mejor=null,mp=Infinity;
      for(const c of e.cands){const b=caja(e.t,c),p=(c.pen||0)+fuera(b)*1000+P.reduce((z,q)=>z+sol(b,q),0)*1000+CR.reduce((z,q)=>z+sol(b,q),0)+LN.reduce((z,q)=>z+sol(b,q),0)*2;
        if(p<mp-1e-6){mp=p;mejor=c;if(p===0)break;}}
      if(!mejor)continue;const bx=caja(e.t,mejor);P.push(bx);const {x,y,anc='middle',rot,ld}=mejor;
      if(ld){const px=Math.max(bx[0],Math.min(ld[0],bx[2])),py=Math.max(bx[1],Math.min(ld[1],bx[3]));s+=`<line x1="${px}" y1="${py}" x2="${ld[0]}" y2="${ld[1]}" stroke="${e.col}" stroke-width="${sw*0.9}"/><circle cx="${ld[0]}" cy="${ld[1]}" r="${sw*1.6}" fill="${e.col}"/>`;}
      s+=`<text x="${x}" y="${y}" font-size="${fs}" text-anchor="${anc}" fill="${e.col}" font-family="Inter,sans-serif" paint-order="stroke" stroke="#fff" stroke-width="${fs/4}"${rot?` transform="rotate(-90 ${x} ${y})"`:''}>${e.t}</text>`;}}
  if(pagina){ // plantilla para imprimir: pie con las medidas y una raya de 5 cm para comprobar la escala
    const t=Math.min(3.2,Math.max(2.2,m*0.28)),yb=PH-Math.max(3,m*0.35),med=medidasPapel(G).map(([a,b])=>a+': '+b).join(' · ');
    const linea=(x,y,str,anc='start',col='#555')=>`<text x="${x}" y="${y}" font-size="${t}" text-anchor="${anc}" fill="${col}" font-family="Inter,sans-serif">${str}</text>`;
    s+=linea(Math.max(3,m*0.35),yb,`${PAT.nombre} · ${med}`)+linea(Math.max(3,m*0.35),yb-t*1.35,tr('Imprime a tamaño real (100 %, sin ajustar a la página). La raya mide 5 cm: compruébala con la regla.','Print at actual size (100 %, no fit to page). The bar is 5 cm long: check it with a ruler.'),'start','#777');
    const xr=PW-Math.max(3,m*0.35)-50;s+=`<line x1="${xr}" y1="${yb-t*0.3}" x2="${xr+50}" y2="${yb-t*0.3}" stroke="#000" stroke-width="0.5"/><line x1="${xr}" y1="${yb-t*0.9}" x2="${xr}" y2="${yb+t*0.3}" stroke="#000" stroke-width="0.35"/><line x1="${xr+50}" y1="${yb-t*0.9}" x2="${xr+50}" y2="${yb+t*0.3}" stroke="#000" stroke-width="0.35"/>`+linea(xr+25,yb-t*0.6,'5 cm','middle','#000');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW} ${PH}" width="${PW}mm" height="${PH}mm"><defs>${flecha}</defs>${s}</svg>`;}
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-fs} ${-fs} ${PW+2*fs} ${PH+2*fs}" width="100%" aria-hidden="true" focusable="false"><defs>${flecha}</defs>${s}</svg>`;}
// Plantilla en PDF a tamaño real (1:1): el papel con márgenes, la red de módulos, la figura de partida y, si se quiere, el dibujo en gris
async function plantillaPdf(){const R=tsConstruir(EX.c,EX.r,true,false),G=calcPapel(R);if(!G.ok)return;
  const svg=svgPapel(R,G,{conCotas:true,conDibujo:true,gris:!!PP.gris,pagina:true}).replace(/<svg([^>]*?) width="[^"]*mm" height="[^"]*mm"/,'<svg$1');
  const dpi=Math.min(300,8000/(Math.max(G.PW,G.PH)/25.4)),px=dpi/25.4,W=Math.round(G.PW*px),H=Math.round(G.PH*px);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,W,H);
  const s2=PP.dib===false?svgPapel(R,G,{conCotas:true,conDibujo:false,pagina:true}).replace(/<svg([^>]*?) width="[^"]*mm" height="[^"]*mm"/,'<svg$1'):svg;
  const img=await cargarImg(s2.replace('<svg ',`<svg width="${W}" height="${H}" `));cx.drawImage(img,0,0,W,H);
  const jpg=await new Promise((ok,mal)=>cv.toBlob(b=>b?ok(b):mal(new Error('jpg')),'image/jpeg',0.92));
  const bytes=new Uint8Array(await jpg.arrayBuffer());cv.width=cv.height=1;
  return pdfJpeg(bytes,W,H,G.PW*72/25.4,G.PH*72/25.4);}
// v2.19: la misma plantilla, troceada en hojas A4 para pegar (papeles mayores que la impresora).
// Cada hoja lleva 1 cm de margen sin imprimir y se monta 1 cm sobre la siguiente; se elige la orientación del A4 que gasta menos hojas.
const HOJA={m:10,sol:10};
function hojasA4(G){if(!G||!G.ok)return null;if(Math.min(G.PW,G.PH)<=210.5&&Math.max(G.PW,G.PH)<=297.5)return null;let mejor=null;
  for(const [hw,hh] of [[210,297],[297,210]]){const uw=hw-2*HOJA.m,uh=hh-2*HOJA.m,c=Math.max(1,Math.ceil((G.PW-HOJA.sol)/(uw-HOJA.sol))),f=Math.max(1,Math.ceil((G.PH-HOJA.sol)/(uh-HOJA.sol)));
    if(!mejor||c*f<mejor.c*mejor.f)mejor={hw,hh,uw,uh,c,f};}
  return mejor.c*mejor.f>1?mejor:null;}
window.hojasA4Actual=()=>{const R=tsConstruir(EX.c,EX.r,true,false);return hojasA4(calcPapel(R));};window.plantillaHojas=()=>plantillaHojas();
function pdfPaginas(P){ // un PDF con una imagen JPEG por página
  const enc=new TextEncoder(),partes=[],off=[];let pos=0;const n=P.length;
  const add=b=>{const u=typeof b==='string'?enc.encode(b):b;partes.push(u);pos+=u.length;};
  const obj=(k,cuerpo,flujo)=>{off[k]=pos;add(`${k} 0 obj\n${cuerpo}\n`);if(flujo){add('stream\n');add(flujo);add('\nendstream\n');}add('endobj\n');};
  add('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,`<< /Type /Pages /Kids [${P.map((_,i)=>`${4+3*i} 0 R`).join(' ')}] /Count ${n} >>`);
  obj(3,'<< /Creator (Mosaicos - indalo-apps) /Producer (Mosaicos) >>');
  P.forEach((p,i)=>{const a=4+3*i,cont=`q ${p.wpt.toFixed(2)} 0 0 ${p.hpt.toFixed(2)} 0 0 cm /Im0 Do Q`;
    obj(a,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${p.wpt.toFixed(2)} ${p.hpt.toFixed(2)}] /Resources << /XObject << /Im0 ${a+1} 0 R >> >> /Contents ${a+2} 0 R >>`);
    obj(a+1,`<< /Type /XObject /Subtype /Image /Width ${p.wpx} /Height ${p.hpx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>`,p.jpg);
    obj(a+2,`<< /Length ${cont.length} >>`,enc.encode(cont));});
  const tot=4+3*n,xref=pos;let x=`xref\n0 ${tot}\n0000000000 65535 f \n`;for(let k=1;k<tot;k++)x+=String(off[k]).padStart(10,'0')+' 00000 n \n';
  add(x+`trailer\n<< /Size ${tot} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(partes,{type:'application/pdf'});}
async function plantillaHojas(){const R=tsConstruir(EX.c,EX.r,true,false),G=calcPapel(R),H=hojasA4(G);if(!H)return null;
  const svg=svgPapel(R,G,{conCotas:true,conDibujo:PP.dib!==false,gris:!!PP.gris,pagina:true}).replace(/<svg([^>]*?) width="[^"]*mm" height="[^"]*mm"/,'<svg$1');
  const dpi=Math.min(200,9000/(Math.max(G.PW,G.PH)/25.4)),px=dpi/25.4,W=Math.round(G.PW*px),Hh=Math.round(G.PH*px);
  const img=await cargarImg(svg.replace('<svg ',`<svg width="${W}" height="${Hh}" `));
  const hp=200/25.4,pw=Math.round(H.hw*hp),ph=Math.round(H.hh*hp),pasoX=H.uw-HOJA.sol,pasoY=H.uh-HOJA.sol,P=[];
  const cv=document.createElement('canvas');cv.width=pw;cv.height=ph;const cx=cv.getContext('2d');
  for(let j=0;j<H.f;j++)for(let i=0;i<H.c;i++){cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#fff';cx.fillRect(0,0,pw,ph);
    const X=i*pasoX,Y=j*pasoY,w=Math.min(H.uw,G.PW-X),h=Math.min(H.uh,G.PH-Y); // trozo del papel grande, en mm
    cx.drawImage(img,X*px,Y*px,w*px,h*px,HOJA.m*hp,HOJA.m*hp,w*hp,h*hp);
    cx.scale(hp,hp);cx.strokeStyle='#000';cx.fillStyle='#000';cx.lineWidth=0.25;
    cx.strokeRect(HOJA.m,HOJA.m,w,h); // hasta dónde llega el trozo de esta hoja
    cx.setLineDash([2,1.5]);cx.lineWidth=0.3; // raya de solape: el borde de la hoja siguiente se pega aquí
    if(i<H.c-1&&w>pasoX){cx.beginPath();cx.moveTo(HOJA.m+pasoX,HOJA.m);cx.lineTo(HOJA.m+pasoX,HOJA.m+h);cx.stroke();}
    if(j<H.f-1&&h>pasoY){cx.beginPath();cx.moveTo(HOJA.m,HOJA.m+pasoY);cx.lineTo(HOJA.m+w,HOJA.m+pasoY);cx.stroke();}
    cx.setLineDash([]);cx.font='3.2px Inter, Arial, sans-serif';cx.textBaseline='middle';
    cx.fillText(tr(`Mosaicos · ${PAT.nombre} · fila ${j+1} de ${H.f}, columna ${i+1} de ${H.c} · imprimir al 100 %`,`Mosaicos · ${PAT.nombre} · row ${j+1} of ${H.f}, column ${i+1} of ${H.c} · print at 100%`),HOJA.m,HOJA.m/2+1);
    cx.fillText(tr('Recorta por el recuadro; la raya de puntos es donde se monta la hoja siguiente','Cut along the frame; the dashed line is where the next sheet overlaps'),HOJA.m,H.hh-HOJA.m/2);
    const jpg=await new Promise((ok,mal)=>cv.toBlob(b=>b?ok(b):mal(new Error('jpg')),'image/jpeg',0.9));
    P.push({jpg:new Uint8Array(await jpg.arrayBuffer()),wpx:pw,hpx:ph,wpt:H.hw*72/25.4,hpt:H.hh*72/25.4});}
  cv.width=cv.height=1;return pdfPaginas(P);}
// Medidas de la figura de partida para el papel elegido (para «En papel» y para Trazar)
function medidasPapel(G){const kl=PAT.k||1;return (BASE[PAT.id]||[]).map(([t,te,v])=>[tr(t,te),cm(v*kl*G.k)]);}
let PAC=null;
// 3.16: si en «Tu papel» (alicatados.html) ya se eligió papel y tamaño, Trazar usa esa escala (k: cm por unidad del alicatado)
const descTuPapel=X=>(X.p==='medida'?tr(`papel de ${num(X.w)} × ${num(X.h)} cm`,`${num(X.w)} × ${num(X.h)} cm paper`):`${X.p} ${X.o==='h'?tr('horizontal','landscape'):tr('vertical','portrait')}`)+' · '+(Math.abs(X.l[0]-X.l[1])<0.01?tr(`pieza de ${num(X.l[0],1)} cm de lado`,`${num(X.l[0],1)} cm tile`):tr(`pieza de ${num(X.l[0],1)} × ${num(X.l[1],1)} cm`,`${num(X.l[0],1)} × ${num(X.l[1],1)} cm tile`));
window.papelActual=()=>{const X=viejas()?null:papelTrazar(PAT.id);if(X&&X.k>0){const key=JSON.stringify([PAT.id,EX.c,EX.r,TS.forma,X]);if(PAC&&PAC.key===key)return PAC.v;const R=tsConstruir(EX.c,EX.r,false,false),G={ok:true,k:X.k*10};PAC={key,v:null};return PAC.v={R,G,med:medidasPapel(G),desc:descTuPapel(X),ext:true};}
  const key=JSON.stringify([PAT.id,EX.c,EX.r,TS.forma,PP]);if(PAC&&PAC.key===key)return PAC.v;const R=tsConstruir(EX.c,EX.r,false,false),G=calcPapel(R);PAC={key,v:null};return PAC.v=G.ok?{R,G,med:medidasPapel(G),desc:`${PP.p==='med'?tr('papel a medida','custom paper'):PP.p} ${G.ori==='h'?tr('horizontal','landscape'):tr('vertical','portrait')} · ${EX.c} × ${EX.r} ${tr('módulos','modules')}`}:null;};
window.cmPapel=cm;
// v2.20: «¿En qué papel vas a dibujar?» en el objetivo de Trazar, para saber la medida de partida antes del primer paso
window.papelRapido=function(el){
  const pres=(on)=>`class="${on?'on':''}" aria-pressed="${on}"`;
  el.innerHTML=`<p class="mp-t">${icono('regla')}<b id="mpr-tit">${tr('¿En qué papel vas a dibujar?','What paper will you draw on?')}</b></p>
  <p class="mp-ayuda">${tr('Elige el papel y cuántos módulos quieres: la app te da el radio o el lado con el que empezar para que el dibujo quepa en la hoja.','Choose the paper and how many modules you want: the app gives you the radius or side to start with so the drawing fits on the sheet.')}</p>
  <div class="ops" id="mpr-papel" role="group" aria-labelledby="mpr-tit">${['A5','A4','A3'].map(x=>`<button type="button" data-mpp="${x}">${x}</button>`).join('')}<button type="button" data-mpp="med">${tr('A medida','Custom')}</button></div>
  <div class="pp-campos" id="mpr-medidas" hidden><label>${tr('Ancho (cm)','Width (cm)')} <input type="number" id="mpr-w" min="5" max="300" step="0.1" inputmode="decimal"></label><label>${tr('Alto (cm)','Height (cm)')} <input type="number" id="mpr-h" min="5" max="300" step="0.1" inputmode="decimal"></label></div>
  <div class="ops" id="mpr-ori" role="group" aria-label="${tr('Orientación','Orientation')}" style="margin-top:8px"><button type="button" data-mpo="v">${tr('Vertical','Portrait')}</button><button type="button" data-mpo="h">${tr('Horizontal','Landscape')}</button></div>
  <div class="ex-rep" style="margin-top:8px">
    <div><span id="mpr-cl">${tr('Columnas','Columns')}</span><div class="paso"><button type="button" data-mpm="c" data-d="-1" aria-label="${tr('Una columna menos','One column fewer')}">−</button><output id="mpr-c" aria-labelledby="mpr-cl" aria-live="polite"></output><button type="button" data-mpm="c" data-d="1" aria-label="${tr('Una columna más','One more column')}">+</button></div></div>
    <div><span id="mpr-rl">${tr('Filas','Rows')}</span><div class="paso"><button type="button" data-mpm="r" data-d="-1" aria-label="${tr('Una fila menos','One row fewer')}">−</button><output id="mpr-r" aria-labelledby="mpr-rl" aria-live="polite"></output><button type="button" data-mpm="r" data-d="1" aria-label="${tr('Una fila más','One more row')}">+</button></div></div>
  </div>
  <div id="mpr-res" aria-live="polite"></div>
  <p class="mp-mas"><button type="button" class="enlace" id="mpr-mas">${tr('Margen, plantilla en PDF y dónde pinchar el compás','Margin, PDF template and where to put the compass')}</button></p>`;
  const q=s=>el.querySelector(s),gp=()=>store.set(PPK,PP);
  const pintar=()=>{q('#mpr-c').textContent=EX.c;q('#mpr-r').textContent=EX.r;
    el.querySelectorAll('[data-mpp]').forEach(b=>{const on=b.dataset.mpp===PP.p;b.className=on?'on':'';b.setAttribute('aria-pressed',on);});
    q('#mpr-medidas').hidden=PP.p!=='med';
    if(PP.p==='med'){if(document.activeElement!==q('#mpr-w'))q('#mpr-w').value=num(PP.w/10).replace(',','.');if(document.activeElement!==q('#mpr-h'))q('#mpr-h').value=num(PP.h/10).replace(',','.');}
    const P=window.papelActual(),ori=P?P.G.ori:PP.ori;
    el.querySelectorAll('[data-mpo]').forEach(b=>{const on=b.dataset.mpo===ori;b.className=on?'on':'';b.setAttribute('aria-pressed',on);});
    q('#mpr-res').innerHTML=P?`<ul>${P.med.map(([t,v],i)=>`<li${i?'':' class="mp-main"'}>${t}: <b>${v}</b></li>`).join('')}</ul><p class="mp-nota">${tr(`Con ${cm(PP.m)} de margen, el dibujo mide ${num(P.G.dw/10)} × ${cm(P.G.dh)}.`,`With a ${cm(PP.m)} margin, the drawing is ${num(P.G.dw/10)} × ${cm(P.G.dh)}.`)}</p>`
      :`<p class="mp-nota"><b>${tr('No cabe.','It does not fit.')}</b> ${tr('Prueba un papel más grande o un margen menor.','Try a larger sheet or a smaller margin.')}</p>`;};
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.mpp){PP.p=b.dataset.mpp;if(PP.p==='med'&&!PP.wSet){const [x,y]=PAPEL.A4;PP.w=x;PP.h=y;PP.wSet=1;}gp();}
    else if(b.dataset.mpo){PP.ori=b.dataset.mpo;gp();}
    else if(b.dataset.mpm){const k=b.dataset.mpm;EX[k]=Math.max(1,Math.min(10,EX[k]+ +b.dataset.d));exGuardar();}
    else if(b.id==='mpr-mas'){location.hash='#a/'+PAT.id+'/imprimir';setTimeout(()=>{const d=$('ts-papel');if(d)d.scrollIntoView({block:'start',behavior:'smooth'});},350);return;}
    else return;
    pintar();};
  for(const [id,k] of [['#mpr-w','w'],['#mpr-h','h']])q(id).addEventListener('input',e=>{const v=parseFloat(String(e.target.value).replace(',','.'));if(!(v>=5))return;PP[k]=v*10;gp();pintar();});
  pintar();};
function pintarPapel(R){if(!$('tab-imprimir').classList.contains('show'))return;
  $('pp-c').textContent=EX.c;$('pp-r').textContent=EX.r;
  document.querySelectorAll('#pp-papel [data-pp]').forEach(b=>{const on=b.dataset.pp===PP.p;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
  $('pp-medidas').hidden=PP.p!=='med';
  if(PP.p==='med'){if(document.activeElement!==$('pp-w'))$('pp-w').value=num(PP.w/10).replace(',','.');if(document.activeElement!==$('pp-h'))$('pp-h').value=num(PP.h/10).replace(',','.');}
  if(document.activeElement!==$('pp-m'))$('pp-m').value=num(PP.m/10).replace(',','.');
  const G=calcPapel(R);
  document.querySelectorAll('#pp-ori [data-ori]').forEach(b=>{const on=b.dataset.ori===G.ori;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
  $('pp-pdf').disabled=!G.ok;
  {const H=hojasA4(G),b=$('pp-hojas');b.hidden=!H;$('pp-hojas-nota').hidden=!H;if(H){b.textContent=tr(`🧩 En ${H.c*H.f} hojas A4 para pegar`,`🧩 On ${H.c*H.f} A4 sheets to join`);
    $('pp-hojas-nota').textContent=tr(`Si tu impresora solo llega a A4: ${H.f} ${H.f===1?'fila':'filas'} de ${H.c} ${H.c===1?'hoja':'hojas'} en ${H.hw>H.hh?'horizontal':'vertical'}, que se montan 1 cm una sobre otra. Cada hoja dice su fila y su columna.`,`If your printer only takes A4: ${H.f} ${H.f===1?'row':'rows'} of ${H.c} ${H.c===1?'sheet':'sheets'} in ${H.hw>H.hh?'landscape':'portrait'}, overlapping each other by 1 cm. Each sheet states its row and column.`);}}
  if(!G.ok){$('pp-vista').innerHTML='';$('pp-res').innerHTML=`<dt>${tr('No cabe','It does not fit')}</dt><dd>${tr('Con ese margen no queda sitio para el dibujo. Prueba un margen menor o un papel más grande.','With that margin there is no room for the drawing. Try a smaller margin or a larger sheet.')}</dd>`;return;}
  const {PW,PH,dw,dh,x0,y0,k}=G,M=PAT.modulo;
  $('pp-vista').innerHTML=svgPapel(R,G);
  $('pp-vista').setAttribute('aria-label',tr(`Papel de ${num(PW/10)} × ${cm(PH)} con el dibujo de ${num(dw/10)} × ${cm(dh)} en el centro`,`A ${num(PW/10)} × ${cm(PH)} sheet with the ${num(dw/10)} × ${cm(dh)} drawing in the middle`));
  const hex=M&&M.tipo==='hex'&&FORMAS.elegida(PAT,TS.forma).id==='hex',tam=R.red.tam*k;
  const base=medidasPapel(G).map(([t,v],i)=>`<dt${i?'':' class="pp-main"'}>${t}</dt><dd${i?'':' class="pp-main"'}>${v}</dd>`).join('');
  const CS=centrosFig(R).map(([u,v])=>[x0+(u-G.vb[0])*k,y0+(v-G.vb[1])*k]);let centro='';
  if(CS.length){const filas=[];for(const [x,y] of CS){let f=filas.find(q=>Math.abs(q.y-y)<0.05);if(!f)filas.push(f={y,xs:[]});f.xs.push(x);}
    filas.sort((a,b)=>a.y-b.y);const lis=filas.map(f=>`<li>${tr(`A ${cm(f.y)} del borde de arriba:`,`${cm(f.y)} from the top edge:`)} <b>${f.xs.sort((a,b)=>a-b).map(x=>cm(x).replace(' cm','')).join(' · ')} cm</b> ${tr('del borde izquierdo','from the left edge')}</li>`).join('');
    centro=`<dt>${tr(CS.length>1?'Dónde pinchar el compás (las cruces rojas, una por módulo)':'Dónde pinchar el compás (la cruz roja)',CS.length>1?'Where to put the compass point (the red crosses, one per module)':'Where to put the compass point (the red cross)')}</dt><dd><ul class="pp-centros">${lis}</ul>${CS.length>1?`<span class="pp-nota">${tr('Mide las dos distancias desde las esquinas del papel; con la plantilla en PDF las cruces ya salen marcadas.','Measure both distances from the corners of the sheet; the PDF template already marks the crosses.')}</span>`:''}</dd>`;}
  const modTxt=R.modTxt?R.modTxt(k):hex?tr(`${cm(M.R*k)} de lado (hexágono)`,`${cm(M.R*k)} per side (hexagon)`):tr(`${cm(tam)} de lado`,`${cm(tam)} per side`);
  $('pp-res').innerHTML=base+centro+`<dt>${tr('Cada módulo','Each module')}</dt><dd>${modTxt}</dd>`+
    `<dt>${tr('Dibujo entero','Whole drawing')}</dt><dd>${num(dw/10)} × ${cm(dh)} · ${EX.c} × ${EX.r} ${tr('módulos','modules')}</dd>`+
    `<dt>${tr('Márgenes','Margins')}</dt><dd>${tr('izquierda y derecha','left and right')} ${cm(x0)} · ${tr('arriba y abajo','top and bottom')} ${cm(y0)}</dd>`+
    `<dt>${tr('Papel','Paper')}</dt><dd>${PP.p==='med'?tr('a medida','custom'):PP.p} · ${G.ori==='h'?tr('horizontal','landscape'):tr('vertical','portrait')} · ${num(PW/10)} × ${cm(PH)}</dd>`+
    (G.paso?`<dd class="pp-nota">${G.paso===5?tr('La primera medida va en centímetros o medios centímetros, para trazarla con la regla; las demás salen de ella.','The first measurement is in whole or half centimeters, so you can set it with the ruler; the others follow from it.'):tr('La primera medida va en milímetros exactos (es menor de 2 cm); las demás salen de ella.','The first measurement is in whole millimeters (it is under 2 cm); the others follow from it.')}</dd>`:'');}
window.svgPapelActual=(opc)=>{const R=tsConstruir(EX.c,EX.r,TS.marcar,false),G=calcPapel(R);return G.ok?{svg:svgPapel(R,G,opc),G}:null;};
{const gp=()=>store.set(PPK,PP);
  $('pp-papel').addEventListener('click',e=>{const b=e.target.closest('[data-pp]');if(!b)return;PP.p=b.dataset.pp;if(PP.p==='med'&&!PP.wSet){const [x,y]=PAPEL.A4;PP.w=x;PP.h=y;PP.wSet=1;}gp();window.pintarImprimir();});
  $('pp-ori').addEventListener('click',e=>{const b=e.target.closest('[data-ori]');if(!b)return;PP.ori=b.dataset.ori;gp();window.pintarImprimir();});
  $('pp-dib').checked=PP.dib!==false;$('pp-gris').checked=PP.gris!==false;PP.gris=PP.gris!==false;
  $('pp-dib').onchange=e=>{PP.dib=e.target.checked;gp();};$('pp-gris').onchange=e=>{PP.gris=e.target.checked;gp();};
  $('pp-hojas').onclick=async()=>{const b=$('pp-hojas');b.disabled=true;$('pp-msg').textContent=tr('Preparando las hojas…','Preparing the sheets…');
    try{const blob=await plantillaHojas();$('pp-msg').textContent=blob?await entregar(blob,`mosaicos-plantilla-${PAT.id}-hojas-A4.pdf`):'';}
    catch(e){console.error(e);$('pp-msg').textContent=tr('No se ha podido crear el PDF.','The PDF could not be created.');}
    b.disabled=false;};
  $('pp-pdf').onclick=async()=>{const b=$('pp-pdf');b.disabled=true;$('pp-msg').textContent=tr('Preparando la plantilla…','Preparing the template…');
    try{const blob=await plantillaPdf();$('pp-msg').textContent=blob?await entregar(blob,`mosaicos-plantilla-${PAT.id}-${PP.p==='med'?'medida':PP.p}.pdf`):'';}
    catch(e){console.error(e);$('pp-msg').textContent=tr('No se ha podido crear el PDF.','The PDF could not be created.');}
    b.disabled=false;};
  // los campos van en centímetros
  for(const [id,k] of [['pp-w','w'],['pp-h','h'],['pp-m','m']])$(id).addEventListener('input',e=>{const v=parseFloat(String(e.target.value).replace(',','.'));if(!(v>=0))return;PP[k]=v*10;gp();window.pintarImprimir();});
  $('ts-papel').querySelector('.ex-rep').addEventListener('click',e=>{const b=e.target.closest('[data-pps]');if(!b)return;const k=b.dataset.pps;EX[k]=Math.max(1,Math.min(10,EX[k]+ +b.dataset.d));exGuardar();window.pintarImprimir();});}
window.pintarTeselar=function(){$('ts-c').textContent=EX.c;$('ts-r').textContent=EX.r;
  // 3.4: las formas que admite este alicatado (formas.js); la elegida se recuerda mientras valga
  const FS=FORMAS.de(PAT),FE=FORMAS.elegida(PAT,TS.forma);
  $('ts-forma').innerHTML=FS.map(f=>`<button type="button" data-forma="${f.id}" class="${f.id===FE.id?'on':''}" aria-pressed="${f.id===FE.id}">${tr(...f.n)}</button>`).join('');
  $('ts-como').textContent=tr(...FE.como);
  const R=tsConstruir(EX.c,EX.r,TS.marcar,TS.color);TS.red=R.red;TS.vb=R.vb;
  $('tssvg').innerHTML=R.sv;
  // v2.15: en el móvil el rótulo fijo encima del dibujo se queda en una línea y la nota del módulo baja al texto
  const P=R.chip.split(' · '),a=P.slice(0,2).join(' · '),n=P.slice(2).join(' · ');
  $('ts-chip').innerHTML='';$('ts-chip').append(a);if(n){const s=document.createElement('span');s.className='ch-nota';s.textContent=' · '+n;$('ts-chip').append(s);}
  $('ts-nota').hidden=!n;$('ts-nota').textContent=n?n.charAt(0).toUpperCase()+n.slice(1)+'.':'';
  // 3.3: los alicatados que ya pasan por el adaptador al motor común (alicatados.html) tienen el enlace a la prueba
  const nv=$('ts-nuevo');if(nv){const si=ALIC_PRUEBA.includes(PAT.id)&&!MODO.c;nv.hidden=!si;if(si)nv.href='alicatados.html#e/'+PAT.id+'/teselar';}};
const ALIC_PRUEBA=['lazo8','zaguan','toledanos','cenador6','munecas17','cubos','alargadas','alfardones','octogonos','zaguan2','felipe','barca','arrayanes','taca','reyes28','reyes29','jambas31','damas36','damas37'];

document.querySelector('#tab-teselar .ex-rep').addEventListener('click',e=>{const b=e.target.closest('[data-ts]');if(!b)return;const k=b.dataset.ts;EX[k]=Math.max(1,Math.min(10,EX[k]+ +b.dataset.d));exGuardar();pintarTeselar();});
$('ts-marcar').addEventListener('change',e=>{TS.marcar=e.target.checked;pintarTeselar();});
$('ts-forma').addEventListener('click',e=>{const b=e.target.closest('[data-forma]');if(!b)return;TS.forma=b.dataset.forma;pintarTeselar();const n=$('ts-forma').querySelector(`[data-forma="${TS.forma}"]`);if(n)n.focus();});
$('ts-ant').onclick=()=>window.tabEtapa('trazado');$('ts-sig').onclick=()=>window.tabEtapa('imprimir');
// ---- Imprimir
window.pintarImprimir=function(){$('imp-info').textContent=tr(`Se imprime el dibujo de ${EX.c} × ${EX.r} módulos que elegiste en Teselar, con tus colores de Colorear. Podrás cambiarlo en la ventana siguiente.`,`It prints the ${EX.c} × ${EX.r} module drawing you chose in Tessellate, with your colors from Color. You can change it in the next window.`);
  pintarPapel(tsConstruir(EX.c,EX.r,TS.marcar,TS.color));};
document.querySelector('#tab-imprimir .caminos').addEventListener('click',e=>{const b=e.target.closest('[data-imp]');if(!b)return;EX.modo=b.dataset.imp;exGuardar();exPintar();window.abrirDlg('dlg-exportar');});
$('imp-ant').onclick=()=>window.tabEtapa('teselar');$('imp-sig').onclick=()=>window.tabEtapa('colorear');
// ---- Glosario
// Dibujo de cada figura del glosario (v2.14): la pieza resaltada en oscuro sobre un alicatado de la app, con el resto en claro
const GLO_IMG={'Alfardón':['alfardones',[0,1],1],'Almendrilla':['jambas31',[12,13],0.5],'Candilejo':['jambas31',[8,9,10,11],0.5],'Sino':['jambas31',[0,3],0.5],'Zafate (o azafate)':['jambas31',[1,2,4,5,6],0.5],'Rueda':['jambas31',null,0.5]},GLO_CACHE={};
function gloImg(t){const m=GLO_IMG[t];if(!m||!PATS[m[0]])return '';if(GLO_CACHE[t])return GLO_CACHE[t];const [id,ks,z]=m,P=PATS[id],v=P.vistas.mod,pal=Object.values(P.paletas)[0];
  const w=v[2]*z,x0=v[0]+(v[2]-w)/2,y0=v[1]+(v[3]-w)/2,cols=ks?P.nombres.map((_,i)=>ks.includes(i)?'#1f5f5b':'#e6dfcf'):pal.cols;
  const sv=renderLazo(datos(P),{x0,y0,w,h:w,cols,over:{},ribbon:'#ffffff',outline:'#555',rw:P.rw,ow:P.ow,interlace:P.tipo!=='mosaico'}).replace('width="100%"','width="100%" aria-hidden="true" focusable="false"');
  const pie=ks?tr(`Las piezas oscuras, en ${P.nombre} (${P.lugar}).`,`The dark pieces, in ${P.nombre} (${P.lugar}).`):tr(`Una rueda de dieciséis en ${P.nombre} (${P.lugar}).`,`A wheel of sixteen in ${P.nombre} (${P.lugar}).`);
  return GLO_CACHE[t]=`<figure class="glo-fig"><div class="glo-img">${sv}</div><figcaption>${pie}</figcaption></figure>`;}
function pintarGlosario(f){const q=(f||'').trim().toLowerCase();$('glo-lista').innerHTML=GLOSARIO.filter(g=>!q||(g[0]+g[1]+g[2]+g[3]).toLowerCase().includes(q)).sort((x,y)=>q?((y[0]+y[1]).toLowerCase().includes(q))-((x[0]+x[1]).toLowerCase().includes(q)):0).map(g=>`<dt>${EN?g[1]:g[0]}</dt><dd>${EN?g[3]:g[2]}${EN&&g[1]!==g[0]?`<small>${tr('','Spanish: ')}${g[0]}</small>`:''}${gloImg(g[0])}</dd>`).join('')||`<dd>${tr('No hay ningún término con esa búsqueda.','No term matches that search.')}</dd>`;}
const abrirGlo=()=>{pintarGlosario($('glo-buscar').value);window.abrirDlg('dlg-glosario');};
$('btn-glosario').onclick=abrirGlo;$('glo-aprender').onclick=abrirGlo;
if(EN)$('glo-buscar').placeholder='Search…';
$('glo-buscar').addEventListener('input',e=>pintarGlosario(e.target.value));
['glo-x','glo-cerrar'].forEach(id=>$(id).onclick=()=>window.cerrarDlg('dlg-glosario'));
// ---- Rutas
function ruta(){let h=decodeURIComponent(location.hash.slice(1));
  const q=new URLSearchParams(location.search).get('patron');
  if(!h&&q&&PATS[q]){location.replace('#a/'+q+'/trazado');return;}
  if(h==='trazado'||h==='colorear'){location.replace('#a/'+PAT.id+'/'+h);return;}
  if(!h||h==='inicio')return inicio();
  if(h==='glosario'){inicio();setTimeout(abrirGlo,60);return;} // 3.5: enlace al glosario desde Estrellas y Rosetas
  if(h==='aprender')return aprender();if(h==='alicatados')return alicatados('alcazar');if(h==='alhambra')return alicatados('alhambra');if(h==='mis')return mis();if(h==='recorrido')return recorrido();if(h==='familias')return familias();if(h==='saber')return saber();if(h==='lugares')return lugares();
  let m=h.match(/^c\/([\w-]+)$/);if(m)return construccion(m[1]);
  m=h.match(/^a\/([\w-]+)(?:\/(\w+))?$/);if(m)return alicatado(m[1],m[2]||entradaAlic(m[1]));
  inicio();}
const pantalla=()=>decodeURIComponent(location.hash.slice(1)).replace(/^(a\/[\w-]+)\/\w+$/,'$1')||'inicio';let PANT=pantalla();
addEventListener('hashchange',()=>{document.querySelectorAll('.dlg:not([hidden])').forEach(d=>window.cerrarDlg&&window.cerrarDlg(d.id));ruta();scrollTo(0,0);
  const n=pantalla();if(n!==PANT){PANT=n;const t=$('titulo');t.tabIndex=-1;try{t.focus({preventScroll:true});}catch(e){t.focus();}}});
ruta();
})();
