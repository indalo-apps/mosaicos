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
const VOLVER={'#inicio':['Inicio','Home'],'#recorrido':['Recorrido para empezar','Getting started'],'#aprender':['Aprender a trazar','Learn to draw'],'#alicatados':['Alcázar','Alcázar'],'#alhambra':['Alhambra','Alhambra']};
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
// 3.35 · En un alicatado, la ficha del libro y la presentación van debajo del trazado (como en las demás etapas: título, etapas y dibujo)
const SOBRE_ALI=document.createElement('div');SOBRE_ALI.id='sobre-ali';SOBRE_ALI.className='sobre-ali';$('tab-trazado').appendChild(SOBRE_ALI);
function mostrar(v){tono(null);(v==='a'?SOBRE_ALI:$('cab-info')).append($('ficha'),$('intro'),$('intro-mas'));['inicio','aprender','alicatados','mis','recorrido','familias','lugares','saber','utilidades','matematicas'].forEach(n=>$('v-'+n).hidden=n!==v);
  const ali=v==='a',con=v==='c';$('barra-etapas').hidden=!ali;
  if(!ali&&!con)document.querySelectorAll('.tab').forEach(x=>x.classList.remove('show'));
  document.querySelector('footer #pie').hidden=!ali;}
// ---- Inicio
function inicio(){try { sessionStorage.removeItem('mosaicos-recorrido'); } catch (e) { } mostrar('inicio');cab('Mosaicos',tr('Lacería con regla y compás','Strapwork with ruler and compass'),null,'');
  const u=store.get(ULT,null);let html='';
  if(u){const m=u.match(/^a\/([\w-]+)\/(\w+)$/),c=u.match(/^c\/([\w-]+)$/);
    if(m&&PATS[m[1]]){const p=PATS[m[1]],e={trazado:tr('Trazar','Draw'),teselar:tr('Teselar','Tessellate'),colorear:tr('Pintar','Paint'),imprimir:tr('Calcar','Transfer'),obra:tr('Obra','Artwork')}[m[2]]||'';
      html=`${miniatura(p).replace('width="48" height="48"','width="44" height="44"')}<span><small>${tr('Seguir donde lo dejaste','Continue where you left off')}</small><b>${p.nombre} · ${e}</b></span>`;}
    else if(c){const k=CONS.L.find(x=>x.id===c[1]);if(k)html=`${mini(k)}<span><small>${tr('Seguir donde lo dejaste','Continue where you left off')}</small><b>${lt(k.nombre)}</b></span>`;}}
  // 3.2: si lo último que se abrió es de Estrellas o de Rosetas (con su resumen), se sigue allí
  const R=resumenCol(),ICO=ICO_COL,ETQ={proyecto:tr('Tu papel','Your paper'),trazar:tr('Trazar','Draw'),teselar:tr('Teselar','Tessellate'),papel:tr('Calcar','Transfer'),colorear:tr('Pintar','Paint'),obra:tr('Obra','Artwork')};
  const otra=R.ultimo&&ICO[R.ultimo.pag]&&R.ultimo.t>(store.get(ULT+'-t',0)||0)?R.ultimo:null;
  if(otra)html=`<img src="${ICO[otra.pag]}" alt="" width="44" height="44" class="seguir-ic"><span><small>${tr('Seguir donde lo dejaste','Continue where you left off')} · ${otra.coleccion}</small><b>${otra.nombre} · ${ETQ[otra.etapa]||''}</b></span>`;
  $('seguir').hidden=!html;if(html){$('seguir').innerHTML=html;$('seguir').href=otra?otra.pag+otra.h:'#'+u;}
  $('ic-aprender').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#1f5f5b"/><circle cx="20" cy="20" r="13" fill="none" stroke="#e2a93b" stroke-width="1.6" stroke-dasharray="2.4 1.6"/><rect x="10.8" y="10.8" width="18.4" height="18.4" fill="none" stroke="#fbf4e2" stroke-width="2.2"/><rect x="10.8" y="10.8" width="18.4" height="18.4" fill="none" stroke="#fbf4e2" stroke-width="2.2" transform="rotate(45 20 20)"/><circle cx="20" cy="20" r="1.8" fill="#e2a93b"/></svg>`;
  $('ic-mis').innerHTML=`<svg viewBox="0 0 2 2" width="40" height="40"><rect width="1" height="1" fill="#1f5f5b"/><rect x="1" width="1" height="1" fill="#c98b2b"/><rect y="1" width="1" height="1" fill="#2f4fa3"/><rect x="1" y="1" width="1" height="1" fill="#161616"/></svg>`;
  const banda=(p,x0,y0,w,h)=>{const kk='mosaicos-banda-'+VMINI+'-'+[p.id,x0,y0,w,h].join('_');try{const g=localStorage.getItem(kk);if(g)return g;}catch(e){}
    const sv=banda0(p,x0,y0,w,h);try{for(const k of Object.keys(localStorage))if(k.startsWith('mosaicos-banda-')&&!k.startsWith('mosaicos-banda-'+VMINI+'-'))localStorage.removeItem(k);if(sv.length<200000)localStorage.setItem(kk,sv);}catch(e){}return sv;};
  const banda0=(p,x0,y0,w,h)=>{const pal=Object.values(p.paletas)[0];return renderLazo(datos(p),{x0,y0,w,h,cols:pal.cols,over:{},ribbon:pal.ribbon,outline:pal.outline,rw:p.rw,ow:p.ow,interlace:p.tipo!=='mosaico'}).replace('width="100%"','width="100%" aria-hidden="true" focusable="false"').replace('xMidYMid meet','xMidYMid slice');};
  // 3.46 · La portada es el trazado con compás (círculo, ocho puntos y los dos cuadrados de la estrella de ocho). Se dibuja solo la primera vez de cada visita; con movimiento reducido sale ya hecho
  {const P=$('portada');if(P&&!P.dataset.visto){P.dataset.visto=1;let ya=false;try{ya=sessionStorage.getItem('mosaicos-portada')==='1';sessionStorage.setItem('mosaicos-portada','1');}catch(e){}if(!ya)P.classList.add('anim');}}
  if(!$('im-alcazar').firstChild)$('im-alcazar').innerHTML=banda(PATS.zaguan2,0,2,24,9);
  if(!$('im-alhambra').firstChild&&PATS.barca)$('im-alhambra').innerHTML=banda(PATS.barca,0,0,24,9);
  const na=deCol('alcazar').length,nh=deCol('alhambra').length;
  const enPapel=col=>{const k=deCol(col).filter(p=>(HECHO.d[p.id]||{}).p).length;return k?tr(` · ${k} en papel`,` · ${k} on paper`):'';};
  $('n-alcazar').textContent=tr(`${na} alicatados`,`${na} tile patterns`)+enPapel('alcazar');
  $('n-alhambra').textContent=tr(`${nh} ${nh===1?'alicatado':'alicatados'}`,`${nh} tile ${nh===1?'pattern':'patterns'}`)+(enPapel('alhambra')||tr(' · se irán añadiendo más',' · more coming'));
  $('n-aprender').textContent=tr(`${CONS.L.length} construcciones`,`${CONS.L.length} constructions`);
  {const k=recoHechos(),N=RECORRIDO.length;$('n-recorrido').textContent=k?tr(`${k} de ${N} con el trazado completo`,`${k} of ${N} with all steps done`):tr(`${N} alicatados para aprender paso a paso`,`${N} tile patterns to learn step by step`);
   $('ic-recorrido').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#1f5f5b"/><path d="M8 31h8v-7h8v-7h8v-7" fill="none" stroke="#fbf4e2" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="10" r="2.6" fill="#e2a93b"/></svg>`;}
  // 3.14: familias y mapa
  $('n-saber').textContent=tr('Teselaciones, girih, proporciones, historia, errores típicos y más','Tilings, girih, proportions, history, common mistakes and more');
  $('ic-saber').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#c98b2b"/><path d="M20 7l11 6.5v13L20 33 9 26.5v-13z" fill="none" stroke="#fbf4e2" stroke-width="2.4"/><path d="M20 7v26M9 13.5l22 13M31 13.5l-22 13" stroke="#fbf4e2" stroke-width="1.4"/></svg>`;
  $('n-mates').textContent=tr('Dividir la circunferencia, simetría, ángulos, razones del compás…','Dividing the circle, symmetry, angles, compass ratios…');
  $('ic-mates').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#2f4fa3"/><circle cx="20" cy="20" r="12.5" fill="none" stroke="#fbf4e2" stroke-width="1.6"/><path d="M20 7.5l10.8 18.75H9.2z" fill="none" stroke="#fbf4e2" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 20V7.5" stroke="#e2a93b" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="20" r="2" fill="#e2a93b"/></svg>`;
  $('n-familias').textContent=tr('De 8, de 6 y 12, de 10…','Of 8, of 6 and 12, of 10…');$('n-lugares').textContent=tr(`${new Set(INDICE.filter(x=>x.ll).map(x=>x.ciudad)).size} ciudades`,`${new Set(INDICE.filter(x=>x.ll).map(x=>x.ciudad)).size} cities`);
  $('ic-familias').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#2f4fa3"/><path d="M20 6l3.5 8.5L32 11l-3.5 8.5L37 23l-8.5 3.5L32 35l-8.5-3.5L20 40l-3.5-8.5L8 35l3.5-8.5L3 23l8.5-3.5L8 11l8.5 3.5Z" transform="translate(20 20) scale(.62) translate(-20 -23)" fill="#fbf4e2"/></svg>`;
  $('ic-lugares').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#1f5f5b"/><path d="M20 8c-5 0-9 4-9 9 0 7 9 15 9 15s9-8 9-15c0-5-4-9-9-9z" fill="#fbf4e2"/><circle cx="20" cy="17" r="3.5" fill="#1f5f5b"/></svg>`;
  $('ic-utilidades').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#7a5a2b"/><g transform="rotate(-35 20 20)"><rect x="5" y="14.5" width="30" height="11" rx="1.5" fill="#fbf4e2"/><path d="M10 14.5v4.5M15 14.5v6.5M20 14.5v4.5M25 14.5v6.5M30 14.5v4.5" stroke="#7a5a2b" stroke-width="1.6" stroke-linecap="round"/></g></svg>`;
  $('n-utilidades').textContent=tr('Tamaños de papel, módulos, escala y plantilla a tamaño real','Paper sizes, modules, scale and actual-size template');
  const n=misDibujos().length;$('n-mis').textContent=n?tr(`${n} ${n===1?'guardado':'guardados'}`,`${n} saved`):tr('Aún no hay ninguno','None yet');}
// ---- Utilidades: tamaños de papel, calculadora de módulos, escalador y plantilla a tamaño real
function utilidades(){mostrar('utilidades');cab(tr('Utilidades','Utilities'),tr('Papel, módulos, escala y plantilla','Paper, modules, scale and template'),'#inicio',tr('Herramientas para preparar el papel antes de dibujar a mano: todas las medidas, en centímetros.','Tools to get your paper ready before drawing by hand: every measurement in centimetres.'));UTILIDADES.montar($('v-utilidades'));}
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
function alicatados(col){try { sessionStorage.removeItem('mosaicos-recorrido'); } catch (e) { } col=col||'alcazar';mostrar('alicatados');tono(col);const n=deCol(col).length;
  if(col==='alhambra')cab(tr('La Alhambra de Granada','The Alhambra of Granada'),tr(`${n} ${n===1?'alicatado':'alicatados'} por ahora`,`${n} tile ${n===1?'pattern':'patterns'} so far`),'#inicio',tr('Los alicatados de <i>La Alhambra con regla y compás</i>. Se irán añadiendo más.','The tile patterns from <i>La Alhambra con regla y compás</i> (“The Alhambra with ruler and compass”). More will be added.'));
  else cab(tr('Real Alcázar de Sevilla','Royal Alcázar of Seville'),tr(`${n} alicatados del libro`,`${n} tile patterns from the book`),'#inicio','');
  pintarGaleria(col);}
// ---- Alicatado en 4 etapas
// 3.15: Tu papel, Teselar, Calcar y Pintar de los alicatados son ya los del motor común (alicatados.html), como en Estrellas y Rosetas.
// Aquí queda Trazar (con los pasos del libro, comprobar, entintar y el taller). 3.18: el código de las etapas viejas, borrado.
const ETAPA_NUEVA={proyecto:'proyecto',teselar:'teselar',imprimir:'papel',colorear:'colorear',obra:'obra'};
window.etapaNueva=(id,etapa)=>{if(!ETAPA_NUEVA[etapa])return false;location.replace('alicatados.html#e/'+id+'/'+ETAPA_NUEVA[etapa]);return true;};
// 3.16: abrir un alicatado sin etapa lleva la primera vez a «1 · Tu papel» (el orden del trabajo en papel); después, a Trazar
const papelTrazar=id=>{try{return (JSON.parse(localStorage.getItem('mosaicos-papel-trazar')||'{}'))[id]||null;}catch(e){return null;}};
// 3.51 · Un alicatado se abre siempre por el dibujo (Trazar); «Tu papel» queda para la obra o para Calcar
function entradaAlic(id){return 'trazado';}
function alicatado(id,etapa){if(!PATS[id]){location.hash='#alicatados';return;}if(window.etapaNueva(id,etapa))return;if(!ETAPAS.includes(etapa))etapa='trazado';
  const antes=MODO.c;MODO.c=null;mostrar('a');tono(PATS[id].coleccion||'alcazar');
  if(PAT.id!==id)cambiarPatron(id);else if(antes||!$('dots').children.length)window.trazadoCambio();
  let desdeRecorrido = false; try { desdeRecorrido = sessionStorage.getItem('mosaicos-recorrido') === id; } catch (e) { }
  cab(PAT.nombre,subFicha(PAT),desdeRecorrido?'#recorrido':PAT.coleccion==='alhambra'?'#alhambra':'#alicatados',etapa==='trazado'?PAT.intro:''); // el texto largo, solo al empezar: en las demás etapas el dibujo queda más arriba
  document.querySelector('footer #pie').hidden=etapa!=='trazado';if(etapa==='trazado'){ficha(PAT);plegarIntro(matchMedia('(max-width:760px)').matches);}
  window.tabEtapa(etapa,true);store.set(ULT,'a/'+id+'/'+etapa);store.set(ULT+'-t',Date.now());}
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
function recorrido(){mostrar('recorrido');cab(tr('Recorrido para empezar','A path to get started'),tr('Siete alicatados para aprender paso a paso','Seven tile patterns to learn step by step'),'#inicio',tr('Si no sabes por dónde empezar, sigue este orden. Cada alicatado enseña algo que usarás en el siguiente.','If you do not know where to start, follow this order. Each tile pattern teaches something you will use in the next one.'));
  const L=RECORRIDO.filter(([id])=>PATS[id]);let sig=L.findIndex(([id])=>!hechoDe(PATS[id]).t);
  $('lista-recorrido').innerHTML=L.map(([id,que,cons],i)=>{const p=PATS[id],C=cons.map(c=>CONS.L.find(x=>x.id===c)).filter(Boolean);
    return `<li class="reco${i===sig?' sig':''}"><a class="reco-a" href="#a/${id}">${miniatura(p).replace('width="48" height="48"','width="104" height="104"')}<span class="reco-txt"><small>${i===sig?`<b class="reco-sig">${tr('Siguiente','Next')} · </b>`:''}${tr('Parada','Stop')} ${i+1} · ${monu(p)}</small><b>${p.nombre}</b><span class="reco-que">${lt(que)}</span>${datosPat(p)}${chipsHecho(p)}</span></a>`
      +(C.length?`<p class="reco-antes">${tr('Antes, practica en Aprender:','First, practice in Learn:')} `+C.map(c=>`<a href="#c/${c.id}">${lt(c.nombre)}</a>`).join('')+'</p>':'')+'</li>';}).join('');
  $('lista-recorrido').querySelectorAll('.reco-a').forEach(a => a.addEventListener('click', () => { try { sessionStorage.setItem('mosaicos-recorrido', a.getAttribute('href').split('/')[1]); } catch (e) { } }));}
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
  // 3.18: el punto, en la media de los edificios de la ciudad (coordenadas comprobadas de cada edificio)
  Object.values(C).forEach(c=>{const E=[...new Map(c.L.filter(x=>x.s).map(x=>[x.s.n,x.s.ll])).values()];if(E.length)c.ll=[E.reduce((a,b)=>a+b[0],0)/E.length,E.reduce((a,b)=>a+b[1],0)/E.length];});
  const ciudades=Object.values(C).sort((a,b)=>a.ll[1]-b.ll[1]);
  const [,lo0,lo1,la0,la1]=ZONAS[zonaLug],vx=X(lo0),vy=Y(la1),vw=X(lo1)-vx,vh=Y(la0)-vy,u=vw/55;
  // Forma por colección (no por color): círculo = Estrellas, rombo = Rosetas, cuadrado = Alcázar y Alhambra
  const forma=(c,x0,y)=>{const t=['m','r','e'].filter(k=>c.L.some(z=>(z.col==='Estrellas'?'e':z.col==='Rosetas'?'r':'m')===k)),r=u*0.8;let o='';
    t.forEach((k,i)=>{const x=x0+(i-(t.length-1)/2)*r*2.3;
      if(k==='m')o+=`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" class="lug-m"/>`;
      if(k==='r')o+=`<path d="M${x} ${y-r*1.3}L${x+r*1.3} ${y}L${x} ${y+r*1.3}L${x-r*1.3} ${y}Z" class="lug-r"/>`;
      if(k==='e')o+=`<circle cx="${x}" cy="${y}" r="${r}" class="lug-e"/>`;});return o;};
  // 3.27: los nombres no se pisan ni se salen del mapa: cada uno prueba cuatro sitios alrededor de su punto (arriba a la derecha,
  // arriba a la izquierda, abajo a la derecha, abajo a la izquierda) y se queda con el primero libre
  const vis=ciudades.filter(c=>c.ll[1]>=lo0&&c.ll[1]<=lo1&&c.ll[0]>=la0&&c.ll[0]<=la1).map(c=>({c,x:X(c.ll[1]),y:Y(c.ll[0])}));
  const fs=u*1.25,cajas=vis.map(({c,x,y})=>{const n=['m','r','e'].filter(k=>c.L.some(z=>(z.col==='Estrellas'?'e':z.col==='Rosetas'?'r':'m')===k)).length,a=u*(0.8*2.3*(n-1)/2+1.1);return [x-a,y-u*1.1,x+a,y+u*1.1];});
  const choca=(b,L)=>L.some(o=>b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1]),puestas=[];
  const rotulo=({c,x,y},i)=>{const w=c.n.length*fs*0.56,h=fs,a=cajas[i][2]-x+u*0.3,op=[[x+a,y-u*0.3,'start'],[x-a,y-u*0.3,'end'],[x+a,y+h*0.9,'start'],[x-a,y+h*0.9,'end'],[x+a,y-u*1.6,'start'],[x-a,y-u*1.6,'end']];
    let m=null;for(const [tx,ty,an] of op){const b=an==='start'?[tx,ty-h*0.85,tx+w,ty+h*0.2]:[tx-w,ty-h*0.85,tx,ty+h*0.2];if(b[0]<vx||b[2]>vx+vw||b[1]<vy||b[3]>vy+vh)continue;if(!choca(b,puestas)&&!choca(b,cajas.filter((_,j)=>j!==i))){m=[tx,ty,an,b];break;}if(!m)m=[tx,ty,an,b,1];}
    if(!m)m=[x+a,y-u*0.3,'start',[x+a,y-h,x+a+w,y]];if(m[4])m=op.map(([tx,ty,an])=>[tx,ty,an,an==='start'?[tx,ty-h*0.85,tx+w,ty+h*0.2]:[tx-w,ty-h*0.85,tx,ty+h*0.2]]).find(o=>o[3][0]>=vx&&o[3][2]<=vx+vw&&o[3][1]>=vy&&o[3][3]<=vy+vh&&!choca(o[3],puestas))||m;
    puestas.push(m[3]);return `<text x="${m[0].toFixed(3)}" y="${m[1].toFixed(3)}" text-anchor="${m[2]}" class="lug-t" font-size="${fs}">${esc0(c.n)}</text>`;};
  // los de las ciudades con más patrones primero, para que sean los que quedan en su mejor sitio
  const orden=vis.map((v,i)=>i).sort((a,b)=>vis[b].c.L.length-vis[a].c.L.length),txt={};
  if(zonaLug!=='todo'||ciudadLug)orden.forEach(i=>{if(zonaLug!=='todo'||vis[i].c.n===ciudadLug)txt[i]=rotulo(vis[i],i);});
  const pts=vis.map(({c,x,y},i)=>{const sel=c.n===ciudadLug;
    return `<g class="lug-p${sel?' sel':''}" data-c="${esc0(c.n)}"><circle cx="${x}" cy="${y}" r="${u*1.6}" class="lug-toque"/>${forma(c,x,y)}${txt[i]||''}</g>`;}).join('');
  $('lug-zona').innerHTML=Object.entries(ZONAS).map(([k,z])=>`<button data-z="${k}" aria-pressed="${k===zonaLug}">${z[0]}</button>`).join('');
  $('lug-mapa').innerHTML=`<svg viewBox="${vx.toFixed(2)} ${vy.toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}" class="lug-svg" aria-hidden="true"><rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" class="lug-mar"/><path d="${M.d}" class="lug-tierra"/>${pts}</svg>`;
  $('lug-lista').innerHTML=ciudades.map(c=>`<li><button data-c="${esc0(c.n)}" aria-pressed="${c.n===ciudadLug}" aria-expanded="${c.n===ciudadLug}"><b>${esc0(c.n)}</b> <span class="muted">· ${c.L.length} ${c.L.length===1?tr('patrón','pattern'):tr('patrones','patterns')}</span></button></li>`).join('');
  const cc=ciudadLug&&C[ciudadLug];
  // 3.18: la ficha, por edificios, con sus coordenadas y el enlace al mapa
  const porSitio=cc?[...cc.L.reduce((m,x)=>{const k=x.s?x.s.n:'';(m.get(k)||m.set(k,[]).get(k)).push(x);return m;},new Map())]:[];
  const gm=s=>`https://www.google.com/maps/search/?api=1&amp;query=${s.ll[0]},${s.ll[1]}`,gr=v=>String(Math.abs(v).toFixed(4)).replace('.',EN?'.':',');
  $('lug-ficha').innerHTML=cc?`<section class="tarj lug-ficha"><h2 style="margin-top:0">${esc0(cc.n)}</h2>${porSitio.map(([k,L])=>{const S=L[0].s;
    return `${S?`<h3 class="lug-sitio">${esc0(EN?S.en:S.n)}</h3><p class="hint lug-coord"><a href="${gm(S)}" target="_blank" rel="noopener">📍 ${gr(S.ll[0])}° ${S.ll[0]>=0?'N':'S'}, ${gr(S.ll[1])}° ${S.ll[1]>=0?'E':(EN?'W':'O')}</a> · ${esc0(tr('Fuente: ','Source: ')+S.f)}</p>`:''}<ul class="lista-c">${L.map(itemIdx).join('')}</ul>`;}).join('')}</section>`:'';
  $('lug-nota').innerHTML=tr('Círculo: Estrellas de Eric Broug · rombo: Rosetas de Samira Mian · cuadrado: Alcázar y Alhambra. Cada punto es una ciudad; al tocarla, la ficha da cada edificio con sus coordenadas, comprobadas una a una, y su fuente. Mapa: Natural Earth.','Circle: Eric Broug’s Stars · diamond: Samira Mian’s Rosettes · square: Alcázar and Alhambra. Each point is a city; tap it and the card gives each building with its coordinates, checked one by one, and their source. Map: Natural Earth.');
  const elegir=n=>{ciudadLug=ciudadLug===n?null:n;lugares();const b=$('lug-lista').querySelector(`[data-c="${CSS.escape(n)}"]`);if(b)b.focus({preventScroll:true});if(ciudadLug)$('lug-ficha').scrollIntoView({block:'nearest'});};
  $('lug-zona').onclick=e=>{const b=e.target.closest('[data-z]');if(!b)return;zonaLug=b.dataset.z;lugares();$('lug-zona').querySelector(`[data-z="${zonaLug}"]`).focus();};
  $('lug-mapa').onclick=e=>{const g=e.target.closest('[data-c]');if(g)elegir(g.dataset.c);};
  $('lug-lista').onclick=e=>{const b=e.target.closest('[data-c]');if(b)elegir(b.dataset.c);};}
// ---- 3.14 · Aprender más: teselaciones, girih, línea del tiempo, retos y fichas para clase
const TESEL=[['tri','3.3.3.3.3.3',tr('Triángulos','Triangles')],['cuad','4.4.4.4',tr('Cuadrados','Squares')],['hex','6.6.6',tr('Hexágonos','Hexagons')],['oct','4.8.8',tr('Octógonos y cuadrados','Octagons and squares')],['trihex','3.6.3.6',tr('Hexágonos y triángulos','Hexagons and triangles')],['t12','3.12.12',tr('Dodecágonos y triángulos','Dodecagons and triangles')],['d12','4.6.12',tr('Dodecágonos, hexágonos y cuadrados','Dodecagons, hexagons and squares')],['r3464','3.4.6.4',tr('Hexágonos, cuadrados y triángulos','Hexagons, squares and triangles')],['e33344','3.3.3.4.4',tr('Cuadrados y triángulos en hileras','Squares and triangles in rows')]];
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
  linea(nivel==='primaria'?tr('Mosaicos · Ficha de Primaria: polígonos y estrellas','Mosaicos · Primary worksheet: polygons and stars'):tr('Mosaicos · Ficha de ESO: ángulos, simetría y redes','Mosaicos · Secondary worksheet: angles, symmetry and grids'),14);y+=0.2;
  linea(tr('Nombre: ______________________________    Fecha: ____________','Name: ______________________________    Date: ____________'),11);y+=0.3;
  const A=nivel==='primaria'?(EN?['1. Open your compasses to 5 cm and draw a circle. Without closing the compasses, put the point on the circle and mark another point; keep going round. How many marks do you get? Join them: which polygon have you drawn?','2. Join the marks, skipping every other one. Which shape appears? And if you join each mark to the one opposite?','3. Colour your drawing with two colours so that two pieces sharing a side never have the same colour. Did you manage it?','4. How many lines of symmetry does a regular hexagon have? Draw them with a ruler.']:['1. Con el compás abierto a 5 cm, traza una circunferencia. Sin cerrar el compás, pincha en un punto de la circunferencia y marca otro punto; sigue alrededor. ¿Cuántas marcas salen? Únelas: ¿qué polígono has dibujado?','2. Une las marcas saltando una sí y una no. ¿Qué figura sale? ¿Y si las unes todas con las de enfrente?','3. Colorea tu dibujo con dos colores de forma que dos piezas que se tocan por un lado no tengan el mismo color. ¿Lo has conseguido?','4. ¿Cuántos ejes de simetría tiene un hexágono regular? Dibújalos con regla.'])
    :EN?['1. An 8-pointed star has a point every ___ degrees. Why does it fit a square grid while a 10-pointed one does not? (Hint: the square grid repeats when turned 90°.)','2. At a vertex of a tiling, the angles that meet add up to 360°. Check it for the grid of octagons and squares (4.8.8): 90° + 135° + 135° = ___.','3. With compasses and straightedge a circle can be divided exactly into 3, 4, 5, 6, 8 and 10 parts, but not into 7 or 9. Find out who proved it (Gauss and Wantzel) and explain in your own words what it means.','4. With ruler and compasses, construct a regular octagon inside an 8 cm square. Extend its sides until they cross: which star appears?','5. In a pattern from the app, find a mirror line and a centre of rotation. What is the order of the rotation (half turn, third, quarter, sixth)?']:['1. Una estrella de 8 puntas tiene una punta cada ___ grados. ¿Por qué encaja en una cuadrícula y una de 10 no? (Pista: la red cuadrada se repite al girarla 90°).','2. En un vértice de un mosaico, los ángulos que se juntan suman 360°. Comprueba que en la red de octógonos y cuadrados (4.8.8) se cumple: 90° + 135° + 135° = ___.','3. La circunferencia se divide en 3, 4, 5, 6, 8 y 10 partes de forma exacta con compás y regla, pero no en 7 ni en 9. Busca quién lo demostró (Gauss y Wantzel) y explica con tus palabras qué significa.','4. Con regla y compás, construye un octógono regular dentro de un cuadrado de 8 cm. Prolonga sus lados hasta que se crucen: ¿qué estrella sale?','5. En un patrón de la app, busca un espejo y un centro de giro. ¿De qué orden es el giro (media vuelta, un tercio, un cuarto, un sexto)?'];
  A.forEach(s=>{linea(s,11);y+=0.35;});
  // Espacio para dibujar, con una circunferencia de partida
  const cy=Math.max(y+6,19);doc.circulo(10.5,cy,5,0.6,0.25,[1,1]);doc.linea(10.2,cy,10.8,cy,0.3,0.3);doc.linea(10.5,cy-0.3,10.5,cy+0.3,0.3,0.3);
  t(2,28.6,tr('Mosaicos · indalo-apps.github.io/mosaicos · Uso educativo gratuito.','Mosaicos · indalo-apps.github.io/mosaicos · Free for educational use.'),8,0.4);
  return doc.blob();}
function saber(){mostrar('saber');
  cab(tr('Saber más','More to know'),tr('La geometría que hay debajo','The geometry underneath'),'#inicio','');
  $('saber-teselas').innerHTML=TESEL.map(([k,v,n])=>`<figure><div class="sab-svg">${HANKIN.svg(k,HANKIN.REDES[k].def,true)}</div><figcaption><b>${v}</b> · ${n}</figcaption></figure>`).join('');
  $('saber-girih').innerHTML=girihSvg();$('saber-tiempo').innerHTML=lineaTiempo();pintarReto();if(typeof SABER2!=='undefined')SABER2.pintar();
  ['primaria','eso'].forEach(n=>{$('ficha-'+n).onclick=async()=>{const b=fichaPDF(n),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=EN?`mosaicos-worksheet-${n==='eso'?'secondary':'primary'}.pdf`:`mosaicos-ficha-${n}.pdf`;document.body.appendChild(a);a.click();a.remove();$('ficha-msg').textContent=tr('Ficha descargada.','Worksheet downloaded.');};});
  $('saber-hk').onclick=()=>HANKIN.abrir();$('saber-tu').onclick=()=>HANKIN.abrir('tu');}
function matematicas(){mostrar('matematicas');
  cab(tr('Matemáticas','Mathematics'),tr('La matemática que hay debajo de cada dibujo','The mathematics beneath every drawing'),'#inicio',tr('Seis temas para ir más allá de la regla y el compás: por qué unas estrellas se pueden construir y otras no, cómo se suman los ángulos, qué simetría tiene cada dibujo y por qué no se repiten los de cinco puntas. Todo lo que se calcula aquí sale de la misma geometría que usa la app.','Six topics to go beyond ruler and compass: why some stars can be built and others cannot, how angles add up, what symmetry each drawing has and why five-pointed ones do not repeat. Everything calculated here comes from the same geometry the app uses.'));
  MATES.pintar();}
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
// 3.10: lo fijo arriba es la cabecera (--alto-cab) y, en el ordenador, también las etapas: --alto-tabs es la suma (debajo se fija el dibujo)
window.altoFijo=()=>{const R=document.documentElement,c=document.getElementById('cab'),b=document.getElementById('barra-etapas');
  const cab=c?c.offsetHeight:0,tabs=b&&!b.hidden&&b.offsetParent!==null&&getComputedStyle(b).position==='sticky'?b.offsetHeight:0;
  R.style.setProperty('--alto-cab',cab+'px');R.style.setProperty('--alto-tabs',(cab+tabs)+'px');return cab+tabs;};
addEventListener('resize',altoFijo);addEventListener('hashchange',()=>setTimeout(altoFijo,50));setTimeout(altoFijo,300);altoFijo();
// ---- Medidas en el papel para Trazar (v2.9; 3.18: las de «1 · Tu papel», en alicatados.html)
// Figura de partida de cada alicatado, en unidades del libro: [texto, texto en inglés, medida]. La primera es la principal.
const BASE={mexuar:[['Lado del módulo (5A√2 + 2A)','Side of the module (5A√2 + 2A)',5*Math.SQRT2+2],['A, lado del cuadrado pequeño de la red','A, side of the small square of the grid',1]],
  damas36:[['Lado del cuadrado (el módulo)','Side of the square (the module)',2],['Radio de la circunferencia inicial','Radius of the starting circle',Math.SQRT2]],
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
// todas las medidas, en centímetros (internamente se guardan en milímetros)
const num=(v,d=1)=>(Math.round(v*10**d)/10**d).toLocaleString(EN?'en':'es',{minimumFractionDigits:0,maximumFractionDigits:d});
const cm=v=>{const c=v/10,q=Math.abs(c*20-Math.round(c*20))<1e-6&&Math.abs(c*10-Math.round(c*10))>1e-6;return num(c,q?2:1)+' cm';}; // 2,25 cm (la mitad de 4,5) se escribe entero, no «2,3»
function medidasPapel(G){const kl=PAT.k||1;return (BASE[PAT.id]||[]).map(([t,te,v])=>[tr(t,te),cm(v*kl*G.k)]);}
let PAC=null;
// 3.16: si en «Tu papel» (alicatados.html) ya se eligió papel y tamaño, Trazar usa esa escala (k: cm por unidad del alicatado)
const descTuPapel=X=>(X.p==='medida'?tr(`papel de ${num(X.w)} × ${num(X.h)} cm`,`${num(X.w)} × ${num(X.h)} cm paper`):`${X.p} ${X.o==='h'?tr('horizontal','landscape'):tr('vertical','portrait')}`)+' · '+(Math.abs(X.l[0]-X.l[1])<0.01?tr(`pieza de ${num(X.l[0],1)} cm de lado`,`${num(X.l[0],1)} cm tile`):tr(`pieza de ${num(X.l[0],1)} × ${num(X.l[1],1)} cm`,`${num(X.l[0],1)} × ${num(X.l[1],1)} cm tile`));
// 3.18: el módulo que se repite (lo que mide en el papel), sin construir el dibujo: hexágono, módulo mínimo o el bloque del alicatado
function redModulo(){const M=PAT.modulo;if(M&&M.tipo==='hex'){const a=M.R*Math.sqrt(3)/2;return {A:[2*a,0],B:[a,1.5*M.R]};}if(M)return {A:[M.m,0],B:[0,M.m]};return {A:[PAT.W,0],B:[0,PAT.H]};}
// Sin papel elegido en «1 · Tu papel», Trazar no da medidas (ext:false)
window.papelActual=()=>{const X=papelTrazar(PAT.id);if(!(X&&X.k>0))return {ext:false};const key=JSON.stringify([PAT.id,X]);if(PAC&&PAC.key===key)return PAC.v;const G={ok:true,k:X.k*10};PAC={key,v:null};return PAC.v={R:{red:redModulo()},G,med:medidasPapel(G),desc:descTuPapel(X),ext:true};};
window.cmPapel=cm;
// ---- Glosario
// Dibujo de cada figura del glosario (v2.14; 3.47, muchos más): la pieza resaltada en oscuro sobre un alicatado de la app, con el resto en claro,
// el alicatado entero con sus colores, o un dibujo propio (GLO_DIB) para los términos de arquitectura y técnica.
//   p: alicatado · ks: tipos de pieza resaltados (null = con sus colores) · z: parte de la vista · vista: 'mod' o '2x2'
//   lin: 'costadillo' o 'aspilla' (las líneas de un zafate de la rueda de dieciséis) · modulo: marca el módulo que se repite
//   dib: dibujo propio · pie: [es, en] con {n} = nombre del alicatado y {l} = lugar
const GLO_IMG={
 'Alfardón':{p:'alfardones',ks:[0,1],z:1},
 'Almendrilla':{p:'jambas31',ks:[12,13],z:.5},
 'Candilejo':{p:'jambas31',ks:[8,9,10,11],z:.5},
 'Sino':{p:'jambas31',ks:[0,3],z:.5},
 'Zafate (o azafate)':{p:'jambas31',ks:[1,2,4,5,6],z:.5},
 'Rueda':{p:'jambas31',z:.5,pie:['Una rueda de dieciséis en {n} ({l}).','A wheel of sixteen in {n} ({l}).']},
 'Costadillo':{p:'jambas31',z:.5,lin:'costadillo',pie:['Las dos líneas gruesas son los costadillos de un zafate, en {n} ({l}).','The two thick lines are the costadillos of a zafate, in {n} ({l}).']},
 'Aspilla':{p:'jambas31',z:.5,lin:'aspilla',pie:['Las dos líneas gruesas son las aspillas: cierran el zafate por fuera y se cruzan en aspa. En {n} ({l}).','The two thick lines are the aspillas: they close the zafate on the outside and cross like an X. In {n} ({l}).']},
 'Alicer':{p:'cenador6',ks:[0],z:.75,pie:['Cada pieza oscura es un alicer, en {n} ({l}).','Each dark piece is an alicer, in {n} ({l}).']},
 'Tesela':{p:'toledanos',ks:[3],z:.75,pie:['Las teselas oscuras: los triángulos de {n} ({l}).','The dark tesserae: the triangles of {n} ({l}).']},
 'Alicatado':{p:'reyes29',z:.6,pie:['Alicatado de {n} ({l}).','Alicatado of {n} ({l}).']},
 'Mosaico':{p:'zaguan',z:1,pie:['Un mosaico de piezas que encajan sin huecos: {n} ({l}).','A mosaic of pieces that fit with no gaps: {n} ({l}).']},
 'Teselar':{p:'octogonos',z:1,vista:'4x3',modulo:true,pie:['El módulo del recuadro, repetido, cubre la pared sin huecos: {n} ({l}).','The framed module, repeated, covers the wall with no gaps: {n} ({l}).']},
 'Lacería (o lazo)':{p:'lazo8',z:.85,pie:['Las cintas blancas pasan por encima y por debajo, en {n} ({l}).','The white straps pass over and under, in {n} ({l}).']},
 'Alfarje':{dib:'alfarje',pie:['Visto desde abajo: las vigas (oscuras) y, entre ellas, las viguetas.','Seen from below: the beams (dark) and the joists between them.']},
 'Artesonado':{dib:'artesonado',pie:['Los artesones: casetones hundidos, cada uno con su estrella.','The coffers: sunken panels, each with its star.']},
 'Armadura':{dib:'armadura',pie:['Armadura de par y nudillo: los pares inclinados, el nudillo entre ellos y el tirante abajo.','A par y nudillo roof frame: the sloping rafters, the collar between them and the tie beam below.']},
 'Alhanía':{dib:'alhania',pie:['En planta: la alcoba (oscura), a un lado de la sala, abierta por un arco.','In plan: the alcove (dark), beside the hall, opening through an arch.']},
 'Qubba':{dib:'qubba',pie:['Sala de planta cuadrada cubierta por una cúpula.','A square room covered by a dome.']},
 'Iwán':{dib:'iwan',pie:['Un gran arco abre el porche abovedado por un solo lado.','A great arch opens the vaulted porch on one side only.']},
 'Mocárabe':{dib:'mocarabe',pie:['Celdas escalonadas que cuelgan unas de otras, como estalactitas.','Stepped cells hanging from one another, like stalactites.']},
 'Arista (azulejo de)':{dib:'arista',pie:['Arriba, el azulejo; abajo, cortado: las aristas en relieve separan los esmaltes.','Above, the tile; below, in section: the raised ridges keep the glazes apart.']},
 'Ataujerado':{dib:'ataujerado',pie:['Listones clavados sobre la tabla que forman una estrella de ocho.','Slats nailed onto the board forming an eight-pointed star.']},
 'Sebka':{dib:'sebka',pie:['Rombos de lados curvos que se montan unos en otros; uno, más grueso.','Curved-sided rhombuses overlapping one another; one is drawn thicker.']},
 'Yesería':{dib:'yeseria',pie:['Panel de yeso: banda de letras arriba y, debajo, estrellas y hojas.','Plaster panel: a band of lettering above and, below it, stars and leaves.']}
},GLO_CACHE={};
// Las líneas de un zafate de la rueda: el zafate que apunta hacia arriba, empezando por su punta de dentro (la que toca el sino)
function gloLineas(D,box,cual){const cen=p=>{let x=0,y=0,n=p.length/2;for(let k=0;k<p.length;k+=2){x+=p[k];y+=p[k+1];}return [x/n,y/n];};
  const c=[box.x0+box.w/2,box.y0+box.w/2],obj=[c[0],c[1]-box.w*0.34];let best=-1,bd=1e9;
  D.F.forEach((F,i)=>{if(F[0]!==1||F[1].length!==12)return;const m=cen(F[1]),d=Math.hypot(m[0]-obj[0],m[1]-obj[1]);if(d<bd){bd=d;best=i;}});
  if(best<0)return null;const P=[];for(let k=0;k<12;k+=2)P.push([D.F[best][1][k],D.F[best][1][k+1]]);
  let k0=0;P.forEach((p,i)=>{if(Math.hypot(p[0]-c[0],p[1]-c[1])<Math.hypot(P[k0][0]-c[0],P[k0][1]-c[1]))k0=i;});
  const q=j=>P[(k0+j)%6],L=cual==='costadillo'?[[q(1),q(2)],[q(5),q(4)]]:[[q(2),q(3)],[q(4),q(3)]];
  // las aspillas siguen un poco más allá de la punta, para que se vea el aspa
  const ext=cual==='aspilla'?1:0,xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);
  return {i:best,c:[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2],lado:Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)),
    svg:lw=>L.map(([a,b])=>{const x2=b[0]+(b[0]-a[0])*ext,y2=b[1]+(b[1]-a[1])*ext;return `<line x1="${a[0].toFixed(3)}" y1="${a[1].toFixed(3)}" x2="${x2.toFixed(3)}" y2="${y2.toFixed(3)}" stroke="#1d2726" stroke-width="${lw.toFixed(3)}" stroke-linecap="round"/>`;}).join('')};}
function gloImg(t){const m=GLO_IMG[t];if(!m)return '';if(GLO_CACHE[t])return GLO_CACHE[t];const pie0=m.pie?tr(m.pie[0],m.pie[1]):'';
  let sv;
  if(m.dib){sv=GLO_DIB(m.dib);if(!sv)return '';return GLO_CACHE[t]=`<figure class="glo-fig"><div class="glo-img">${sv}</div><figcaption>${pie0}</figcaption></figure>`;}
  const P=PATS[m.p];if(!P)return '';
  const v=P.vistas[m.vista||'mod'],lado=Math.min(v[2],v[3]),pal=Object.values(P.paletas)[0],D=datos(P);
  let w=lado*m.z,x0=v[0]+(v[2]-w)/2,y0=v[1]+(v[3]-w)/2;
  const LN=m.lin?gloLineas(D,{x0,y0,w},m.lin):null,claro=m.lin||m.ks;
  // con las líneas de un zafate, el dibujo se acerca a ese zafate (con algo de la rueda alrededor)
  if(LN){w=LN.lado*1.7;x0=LN.c[0]-w/2;y0=LN.c[1]-w/2-(m.lin==='aspilla'?LN.lado*0.12:-LN.lado*0.12);}
  const cols=claro?P.nombres.map((_,i)=>m.ks&&m.ks.includes(i)?'#1f5f5b':'#e6dfcf'):pal.cols,over={};if(LN)over[LN.i]='#bdb39c';
  sv=renderLazo(D,{x0,y0,w,h:w,cols,over,ribbon:'#ffffff',outline:'#555',rw:P.rw,ow:P.ow,interlace:P.tipo!=='mosaico'}).replace('width="100%"','width="100%" aria-hidden="true" focusable="false"');
  let extra=LN?LN.svg(w*0.035):'';
  // el módulo del centro, el que se repite: recuadro blanco debajo y oscuro a trazos encima, para que se vea sobre cualquier color
  if(m.modulo){const mx=Math.floor((x0+w/2)/P.W)*P.W,my=Math.floor((y0+w/2)/P.H)*P.H,r=`x="${mx}" y="${my}" width="${P.W}" height="${P.H}" fill="none"`;extra+=`<rect ${r} stroke="#ffffff" stroke-width="${(w*0.04).toFixed(3)}"/><rect ${r} stroke="#1d2726" stroke-width="${(w*0.022).toFixed(3)}" stroke-dasharray="${(w*0.045).toFixed(3)} ${(w*0.025).toFixed(3)}"/>`;}
  if(extra)sv=sv.replace(/<\/svg>$/,extra+'</svg>');
  const pie=(m.pie?pie0:tr('Las piezas oscuras, en {n} ({l}).','The dark pieces, in {n} ({l}).')).replace('{n}',P.nombre).replace('{l}',P.lugar);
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
  if(h==='aprender')return aprender();if(h==='alicatados')return alicatados('alcazar');if(h==='alhambra')return alicatados('alhambra');if(h==='mis')return mis();if(h==='utilidades')return utilidades();if(h==='recorrido')return recorrido();if(h==='familias')return familias();if(h==='saber')return saber();if(h==='matematicas')return matematicas();if(h==='lugares')return lugares();
  let m=h.match(/^c\/([\w-]+)$/);if(m)return construccion(m[1]);
  m=h.match(/^a\/([\w-]+)(?:\/(\w+))?$/);if(m)return alicatado(m[1],m[2]||entradaAlic(m[1]));
  inicio();}
const pantalla=()=>decodeURIComponent(location.hash.slice(1)).replace(/^(a\/[\w-]+)\/\w+$/,'$1')||'inicio';let PANT=pantalla();
addEventListener('hashchange',()=>{document.querySelectorAll('.dlg:not([hidden])').forEach(d=>window.cerrarDlg&&window.cerrarDlg(d.id));ruta();scrollTo(0,0);
  const n=pantalla();if(n!==PANT){PANT=n;const t=$('titulo');t.tabIndex=-1;try{t.focus({preventScroll:true});}catch(e){t.focus();}}});
ruta();
})();
