/* ===== v2.0: vistas (inicio, aprender, alicatados, mis dibujos, construcción y alicatado). Las etapas de los alicatados están en alicatados.html desde la 5.0; ETAPAS son las rutas viejas de index.html ===== */
(function(){
const $=id=>document.getElementById(id),lt=x=>Array.isArray(x)?(EN?x[1]:x[0]):x;
const ULT='laceria-ultimo-v1',store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
// 3.13: también los alicatados del motor común (alicatados.html)
const ICO_COL={'estrellas.html':'estrellas-icono.svg','rosetas.html':'rosetas-icono.svg','alicatados.html':'icon.svg'},NOM_COL={'estrellas.html':'Estrellas','rosetas.html':'Rosetas','alicatados.html':tr('Alicatados','Tile patterns')};
const ETAPAS=['trazado','teselar','colorear','imprimir'];
const pasoGuardado=c=>{try{const v=localStorage.getItem('laceria-paso-c-'+c.id);return v===null?null:+v;}catch(e){return null;}};
const mini=c=>consSvg(c,0,true).replace('width="100%"','aria-hidden="true" focusable="false"');
const VCORTO={'#aprender':['Aprender','Learn']}; // v2.15: el nombre corto cabe con la casa, el glosario y los ajustes en una línea
const VOLVER={'#inicio':['Inicio','Home'],'#buscar':['Buscar un patrón','Find a pattern'],'#aprende':['Aprender','Learn'],'#herramientas':['Herramientas','Tools'],'#recorrido':['Recorrido para empezar','Getting started'],'#aprender':['Aprender a trazar','Learn to draw'],'#alicatados':['Alcázar','Alcázar'],'#alhambra':['Alhambra','Alhambra']};
function cab(t,sub,volver,intro){$('titulo').innerHTML=t+(sub?`<span class="sub">${sub}</span>`:'');
  if(volver){const mapa=volver.startsWith('index.html#lugares'),n=mapa?tr('Mapa de lugares','Map of places'):lt(VOLVER[volver]||VOLVER['#inicio']),corto=mapa?tr('Mapa','Map'):lt(VCORTO[volver]||n);$('volver-txt').textContent=corto;$('volver').setAttribute('aria-label',tr('Volver a ','Back to ')+n);}
  document.querySelector('.cab-top').classList.toggle('con-volver',!!volver);document.querySelector('.cab-top').classList.toggle('en-inicio',t==='Mosaicos'&&!volver);document.title=t==='Mosaicos'?tr('Mosaicos con regla y compás','Mosaicos with ruler and compass'):(t.replace(/<[^>]+>/g,'')+' · ')+'Mosaicos';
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
function mostrar(v){tono(null);(v==='a'?SOBRE_ALI:$('cab-info')).append($('ficha'),$('intro'),$('intro-mas'));['inicio','aprende','herramientas','aprender','alicatados','mis','recorrido','familias','lugares','saber','utilidades','cricut','matematicas','buscar'].forEach(n=>$('v-'+n).hidden=n!==v);
  // 3.94 · La barra de abajo con los cuatro apartados (Colecciones, Mis dibujos, Aprender, Herramientas), fuera de los dibujos
  {const AP={buscar:'inicio',inicio:'inicio',alicatados:'inicio',mis:'mis',aprende:'aprende',aprender:'aprende',recorrido:'aprende',matematicas:'aprende',saber:'aprende',herramientas:'herramientas',utilidades:'herramientas',cricut:'herramientas',familias:'inicio',lugares:'inicio'},ap=AP[v],bi=$('barra-inf');
   bi.hidden=!ap;document.body.classList.toggle('con-barra',!!ap);bi.querySelectorAll('[data-ap]').forEach(a=>{if(a.dataset.ap===ap)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});}
  const ali=v==='a',con=v==='c';$('barra-etapas').hidden=!ali;
  if(!ali&&!con)document.querySelectorAll('.tab').forEach(x=>x.classList.remove('show'));
  document.querySelector('footer #pie').hidden=!ali;}
// ---- Inicio
// 6.2 · «Seguir donde lo dejaste», el mismo en la portada y en «Mis dibujos» (de las cuatro colecciones)
function calcSeguir(){
  const u=store.get(ULT,null);let html='';
  if(u){const m=u.match(/^a\/([\w-]+)\/(\w+)$/),c=u.match(/^c\/([\w-]+)$/);
    if(m&&PATS[m[1]]){const p=PATS[m[1]],e={trazado:tr('Trazar','Draw'),teselar:tr('Teselar','Tessellate'),colorear:tr('Pintar','Paint'),imprimir:tr('Calcar','Transfer'),obra:tr('Terminar','Finish')}[m[2]]||'';
      html=`${miniatura(p).replace('width="48" height="48"','width="44" height="44"')}<span><small>${tr('Seguir donde lo dejaste','Continue where you left off')}</small><b>${p.nombre} · ${e}</b></span>`;}
    else if(c){const k=CONS.L.find(x=>x.id===c[1]);if(k)html=`${mini(k)}<span><small>${tr('Seguir donde lo dejaste','Continue where you left off')}</small><b>${lt(k.nombre)}</b></span>`;}}
  // 3.2: si lo último que se abrió es de Estrellas o de Rosetas (con su resumen), se sigue allí
  // 8.1 · Los nombres de ahora: «Repetir la pieza» (antes «Teselar») y, con las pantallas sencillas, «Pasar al papel» (calcando o con la Cricut, que antes salía sin nombre)
  const senc=(()=>{try{return (window.MOSAICOS_VISTA||localStorage.getItem('mosaicos-vista'))!=='completa'}catch(e){return true}})(),pap=senc?tr('Pasar al papel','Move to paper'):tr('Calcar','Transfer');
  const R=resumenCol(),ICO=ICO_COL,ETQ={proyecto:tr('Empezar','Start'),trazar:tr('Trazar','Draw'),teselar:tr('Repetir la pieza','Repeat the tile'),papel:pap,cricut:senc?pap:'Cricut',colorear:tr('Pintar','Paint'),obra:senc?tr('Fotos y acabado','Photos and finish'):tr('Terminar','Finish')};
  const otra=R.ultimo&&ICO[R.ultimo.pag]&&R.ultimo.t>(store.get(ULT+'-t',0)||0)?R.ultimo:null;
  if(otra)html=`<img src="${ICO[otra.pag]}" alt="" width="44" height="44" class="seguir-ic"><span><small>${tr('Seguir donde lo dejaste','Continue where you left off')} · ${otra.coleccion}</small><b>${otra.nombre} · ${ETQ[otra.etapa]||''}</b></span>`;
  return {html,href:otra?otra.pag+otra.h:'#'+u};}
function inicio(){try { sessionStorage.removeItem('mosaicos-recorrido'); } catch (e) { } mostrar('inicio');cab('Mosaicos',tr('con regla y compás','with ruler and compass'),null,'');
  const {html,href}=calcSeguir();
  $('portada').classList.toggle('con-obra',!!html);
  $('seguir').hidden=!html;if(html){$('seguir').innerHTML=html;$('seguir').href=href;}
  $('ic-aprender').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#1f5f5b"/><circle cx="20" cy="20" r="13" fill="none" stroke="#e2a93b" stroke-width="1.6" stroke-dasharray="2.4 1.6"/><rect x="10.8" y="10.8" width="18.4" height="18.4" fill="none" stroke="#fbf4e2" stroke-width="2.2"/><rect x="10.8" y="10.8" width="18.4" height="18.4" fill="none" stroke="#fbf4e2" stroke-width="2.2" transform="rotate(45 20 20)"/><circle cx="20" cy="20" r="1.8" fill="#e2a93b"/></svg>`;
  if($('ic-mis'))$('ic-mis').innerHTML=`<svg viewBox="0 0 2 2" width="40" height="40"><rect width="1" height="1" fill="#1f5f5b"/><rect x="1" width="1" height="1" fill="#c98b2b"/><rect y="1" width="1" height="1" fill="#2f4fa3"/><rect x="1" y="1" width="1" height="1" fill="#161616"/></svg>`;
  const banda=(p,x0,y0,w,h)=>{const kk='mosaicos-banda-'+VMINI+'-'+[p.id,x0,y0,w,h].join('_');try{const g=localStorage.getItem(kk);if(g)return g;}catch(e){}
    const sv=banda0(p,x0,y0,w,h);try{for(const k of Object.keys(localStorage))if(k.startsWith('mosaicos-banda-')&&!k.startsWith('mosaicos-banda-'+VMINI+'-'))localStorage.removeItem(k);if(sv.length<200000)localStorage.setItem(kk,sv);}catch(e){}return sv;};
  const banda0=(p,x0,y0,w,h)=>{const pal=Object.values(p.paletas)[0];return renderLazo(datos(p),{x0,y0,w,h,cols:pal.cols,over:{},ribbon:pal.ribbon,outline:pal.outline,rw:p.rw,ow:p.ow,interlace:p.tipo!=='mosaico'}).replace('width="100%"','width="100%" aria-hidden="true" focusable="false"').replace('xMidYMid meet','xMidYMid slice');};
  // 3.46 · La portada es el trazado con compás (círculo, ocho puntos y los dos cuadrados de la estrella de ocho). Se dibuja solo la primera vez de cada visita; con movimiento reducido sale ya hecho
  {const P=$('portada');if(P&&!P.dataset.visto){P.dataset.visto=1;let ya=false;try{ya=sessionStorage.getItem('mosaicos-portada')==='1';sessionStorage.setItem('mosaicos-portada','1');}catch(e){}if(!ya)P.classList.add('anim');}}
  if(!$('im-alcazar').firstChild)$('im-alcazar').innerHTML=banda(PATS.zaguan2,0,2,24,9);
  if(!$('im-alhambra').firstChild&&PATS.barca)$('im-alhambra').innerHTML=banda(PATS.barca,0,0,24,9);
  const na=deCol('alcazar').length,nh=deCol('alhambra').length;
  const enPapel=col=>{const k=deCol(col).filter(p=>(HECHO.d[p.id]||{}).p).length;return k?tr(` · ${k} en papel`,` · ${k} on paper`):'';};
  const cantidad=n=>tr(n===1?'1 patrón':n+' patrones',n===1?'1 pattern':n+' patterns');
  $('n-alcazar').textContent=cantidad(na)+enPapel('alcazar');
  $('n-alhambra').textContent=cantidad(nh)+enPapel('alhambra');
  $('n-broug').textContent=cantidad(INDICE.filter(x=>x.col==='Estrellas').length);
  $('n-mian').textContent=cantidad(INDICE.filter(x=>x.col==='Rosetas').length);
  $('n-aprender').textContent=tr(`${CONS.L.length} construcciones`,`${CONS.L.length} constructions`);
  {const k=recoHechos(),N=RECORRIDO.length;$('n-recorrido').textContent=k?tr(`${k} de ${N} con el trazado completo`,`${k} of ${N} with all steps done`):tr(`${N} alicatados, de fácil a difícil`,`${N} tile patterns, easy to hard`);
   $('ic-recorrido').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#1f5f5b"/><path d="M8 31h8v-7h8v-7h8v-7" fill="none" stroke="#fbf4e2" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="10" r="2.6" fill="#e2a93b"/></svg>`;}
  // 3.14: familias y mapa
  $('n-saber').textContent=tr('Teselaciones, girih, proporciones, historia, errores típicos y más','Tilings, girih, proportions, history, common mistakes and more');
  $('ic-saber').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#c98b2b"/><path d="M20 7l11 6.5v13L20 33 9 26.5v-13z" fill="none" stroke="#fbf4e2" stroke-width="2.4"/><path d="M20 7v26M9 13.5l22 13M31 13.5l-22 13" stroke="#fbf4e2" stroke-width="1.4"/></svg>`;
  $('n-mates').textContent=tr('Dividir la circunferencia, simetría, ángulos, razones del compás…','Dividing the circle, symmetry, angles, compass ratios…');
  $('ic-mates').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#2f4fa3"/><circle cx="20" cy="20" r="12.5" fill="none" stroke="#fbf4e2" stroke-width="1.6"/><path d="M20 7.5l10.8 18.75H9.2z" fill="none" stroke="#fbf4e2" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 20V7.5" stroke="#e2a93b" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="20" r="2" fill="#e2a93b"/></svg>`;
  datosOtras();datosHerr();}
// 8.2 · «Por familias» y «Mapa de lugares», en el buscador: son maneras de encontrar un patrón, no herramientas
function datosOtras(){
  $('n-familias').textContent=tr('De 8, de 6 y 12, de 10…','Of 8, of 6 and 12, of 10…');$('n-lugares').textContent=tr(`${new Set(INDICE.filter(x=>x.ll).map(x=>x.ciudad)).size} ciudades`,`${new Set(INDICE.filter(x=>x.ll).map(x=>x.ciudad)).size} cities`);
  $('ic-familias').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#2f4fa3"/><path d="M20 6l3.5 8.5L32 11l-3.5 8.5L37 23l-8.5 3.5L32 35l-8.5-3.5L20 40l-3.5-8.5L8 35l3.5-8.5L3 23l8.5-3.5L8 11l8.5 3.5Z" transform="translate(20 20) scale(.62) translate(-20 -23)" fill="#fbf4e2"/></svg>`;
  $('ic-lugares').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#1f5f5b"/><path d="M20 8c-5 0-9 4-9 9 0 7 9 15 9 15s9-8 9-15c0-5-4-9-9-9z" fill="#fbf4e2"/><circle cx="20" cy="17" r="3.5" fill="#1f5f5b"/></svg>`;}
function datosHerr(){
  $('ic-utilidades').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#7a5a2b"/><g transform="rotate(-35 20 20)"><rect x="5" y="14.5" width="30" height="11" rx="1.5" fill="#fbf4e2"/><path d="M10 14.5v4.5M15 14.5v6.5M20 14.5v4.5M25 14.5v6.5M30 14.5v4.5" stroke="#7a5a2b" stroke-width="1.6" stroke-linecap="round"/></g></svg>`;
  $('ic-cricut').innerHTML=`<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#1f3a5f"/><rect x="7" y="13" width="26" height="14" rx="3" fill="none" stroke="#fbf4e2" stroke-width="2.2"/><path d="M20 13v9l-3 4M12 27v5M28 27v5" stroke="#e2a93b" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  $('n-cricut').textContent=tr('Postales, tarjetas y marcapáginas con rotulador o foil','Postcards, cards and bookmarks with pen or foil');
  $('n-utilidades').textContent=tr('Tamaños de papel, módulos, escala y plantilla a tamaño real','Paper sizes, modules, scale and actual-size template');
  if($('n-recorrido2'))$('n-recorrido2').textContent=$('n-recorrido').textContent;
  const n=misDibujos().length;if($('n-mis'))$('n-mis').textContent=n?tr(`${n} ${n===1?'guardado':'guardados'}`,`${n} saved`):tr('Aún no hay ninguno','None yet');}
// ---- 3.94 · Los apartados «Aprender» y «Herramientas» de la barra de abajo (antes, todo en la portada)
function aprende(){inicio();mostrar('aprende');cab(tr('Aprender','Learn'),tr('Trazar, matemáticas, historia y glosario','Drawing, maths, history and glossary'),null,'');$('casa').hidden=true;document.querySelector('.cab-top').classList.remove('en-inicio');}
function herramientas(){inicio();mostrar('herramientas');cab(tr('Herramientas','Tools'),tr('Cricut, papel y pinturas','Cricut, paper and paints'),null,'');$('casa').hidden=true;document.querySelector('.cab-top').classList.remove('en-inicio');}
$('acc-glosario').onclick=()=>abrirGlo();
$('acc-caja').onclick=()=>{window.abrirDlg('dlg-ajustes');setTimeout(()=>{const t=$('aj-caja-t');if(t){t.scrollIntoView({block:'start'});t.tabIndex=-1;t.focus({preventScroll:true});}},80);};
// ---- 6.5 · Cricut: elegir un patrón y abrir su pestaña «Cricut» (en Calcar)
function cricut(){mostrar('cricut');cab('Cricut',tr('Dibuja un mosaico con tu Cricut','Draw a pattern with your Cricut'),'#herramientas',tr('Elige un patrón: se abre su pestaña «Cricut», con la hoja (postal, tarjeta o marcapáginas), la herramienta (rotulador o foil), la vista sobre la base y el SVG para Design Space. También está en cada patrón, junto a su nombre.','Pick a pattern: its “Cricut” tab opens, with the sheet (postcard, card or bookmark), the tool (pen or foil), the mat preview and the SVG for Design Space. It is also on every pattern, next to its name.'));
  const e=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),url=x=>/^#a\//.test(x.h)?'alicatados.html#e/'+x.id+'/cricut':x.h+'/cricut',G=[...new Set(INDICE.map(x=>x.col))];
  $('v-cricut').innerHTML=G.map(c=>`<section class="tarj"><h2 style="margin-top:0">${e(c)}</h2><ul class="cri-lista">${INDICE.filter(x=>x.col===c).map(x=>`<li><a href="${url(x)}">${e(x.nombre)}</a> <span class="muted">${e(x.ciudad||'')}</span></li>`).join('')}</ul></section>`).join('');}
// ---- Utilidades: tamaños de papel, calculadora de módulos, escalador y plantilla a tamaño real
function utilidades(){mostrar('utilidades');cab(tr('Utilidades','Utilities'),tr('Papel, módulos, escala y plantilla','Paper, modules, scale and template'),'#herramientas',tr('Herramientas para preparar el papel antes de dibujar a mano: todas las medidas, en centímetros.','Tools to get your paper ready before drawing by hand: every measurement in centimetres.'));UTILIDADES.montar($('v-utilidades'));}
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
  if(col==='alhambra')cab(tr('La Alhambra de Granada','The Alhambra of Granada'),tr(`${n} ${n===1?'patrón':'patrones'} por ahora`,`${n} ${n===1?'pattern':'patterns'} so far`),'#inicio',tr('Los alicatados de <i>La Alhambra con regla y compás</i>. Se irán añadiendo más.','The tile patterns from <i>La Alhambra con regla y compás</i> (“The Alhambra with ruler and compass”). More will be added.'));
  else cab(tr('Real Alcázar de Sevilla','Royal Alcázar of Seville'),tr(`${n} patrones del libro`,`${n} patterns from the book`),'#inicio','');
  pintarGaleria(col);}
// ---- Alicatado (rutas viejas de index.html: llevan a alicatados.html)
// 3.15: Empezar, Teselar, Calcar y Pintar de los alicatados son ya los del motor común (alicatados.html), como en Estrellas y Rosetas.
// Aquí queda Trazar (con los pasos del libro, comprobar, entintar y el taller). 3.18: el código de las etapas viejas, borrado.
const ETAPA_NUEVA={proyecto:'proyecto',teselar:'teselar',imprimir:'papel',cricut:'cricut',colorear:'colorear',obra:'obra'};
// 5.0: el Trazar de los alicatados de TRAZAR_AQUI también está ya allí
window.etapaNueva=(id,etapa)=>{const aqui=etapa==='trazado'&&TRAZAR_AQUI.includes(id);if(!ETAPA_NUEVA[etapa]&&!aqui)return false;const h='alicatados.html#e/'+id+'/'+(aqui?'trazar':ETAPA_NUEVA[etapa]),mapa=origenMapa(id);location.replace(mapa?enlaceDesdeMapa(h,mapa):h);return true;};
// 3.16: abrir un alicatado sin etapa lleva la primera vez a «1 · Tu papel» (el orden del trabajo en papel); después, a Trazar
const papelTrazar=id=>{try{return (JSON.parse(localStorage.getItem('mosaicos-papel-trazar')||'{}'))[id]||null;}catch(e){return null;}};
// 3.51 · Un alicatado se abre siempre por el dibujo (Trazar); «Tu papel» queda para la obra o para Calcar
// 6.0 · La primera vez, por «1 · Empezar» (en alicatados.html), donde se decide todo; si ya tiene algo guardado, por Trazar
function entradaAlic(id){try{const E=JSON.parse(localStorage.getItem('alicatados-v1')||'null');if(!(E&&E.p&&E.p[id]))return 'proyecto';}catch(e){}return 'trazado';}
function alicatado(id,etapa){if(!PATS[id]){location.hash='#alicatados';return;}if(window.etapaNueva(id,etapa))return;if(!ETAPAS.includes(etapa))etapa='trazado';
  const antes=MODO.c;MODO.c=null;mostrar('a');tono(PATS[id].coleccion||'alcazar');
  if(PAT.id!==id)cambiarPatron(id);else if(antes||!$('dots').children.length)window.trazadoCambio();
  let desdeRecorrido = false; try { desdeRecorrido = sessionStorage.getItem('mosaicos-recorrido') === id; } catch (e) { }
  const mapa=origenMapa(id);
  cab(PAT.nombre,subFicha(PAT),mapa?'index.html'+mapa:desdeRecorrido?'#recorrido':PAT.coleccion==='alhambra'?'#alhambra':'#alicatados',etapa==='trazado'?PAT.intro:''); // el texto largo, solo al empezar: en las demás etapas el dibujo queda más arriba
  document.querySelector('footer #pie').hidden=etapa!=='trazado';if(etapa==='trazado'){ficha(PAT);plegarIntro(matchMedia('(max-width:760px)').matches);}
  window.tabEtapa(etapa,true);store.set(ULT,'a/'+id+'/'+etapa);store.set(ULT+'-t',Date.now());}
// ---- Recorrido para empezar (v2.18): siete alicatados del más fácil al más difícil; cada uno enseña algo nuevo
// y dice qué construcciones de «Aprender a trazar» conviene practicar antes
const RECORRIDO=[
  ['toledanos',['La red de triángulos: con ella salen los hexágonos sin medir nada.','The triangle grid: it gives you the hexagons without measuring anything.'],['tri-lado','tri-hex']],
  ['octogonos',['La circunferencia inscrita en cada cuadro y el octógono regular.','The circle inscribed in each square, and the regular octagon.'],['oct-cuad']],
  ['munecas17',['Dividir un cuadrado en 3 × 3 y repetir una baldosa girándola.','Dividing a square into 3 × 3 and repeating a tile by turning it.'],['div-3','movimientos']],
  ['alargadas',['La estrella de ocho puntas con dos cuadrados, y prolongar sus lados.','The eight-pointed star made of two squares, and extending its sides.'],['cuad-oct-circ','estrellas']],
  ['arrayanes',['Dividir la circunferencia en doce, el hexágono y la estrella de doce; la primera cinta.','Dividing the circle into twelve, the hexagon and the twelve-pointed star; your first strap.'],['tri-hex','estrellas']],
  ['taca',['Los octógonos estrellados, uno dentro de otro, y el módulo que se repite por simetría.','Star octagons, one inside another, and a module repeated by reflection.'],['oct-cuad','estrellas']],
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
  cab(tr('Por familias','By families'),tr('Las estrellas según sus puntas y su red','Stars by their points and their grid'),'#buscar',tr('Cada familia de estrellas va en su red: las de 8 en la cuadrada, las de 6 y 12 en la hexagonal, y las de 10 se las arreglan como pueden. Toca un patrón para abrirlo.','Each family of stars goes on its own grid: 8-pointed ones on the square grid, 6 and 12 on the hexagonal one, and 10-pointed ones manage as best they can. Tap a pattern to open it.'));
  $('lista-familias').innerHTML=['f8','f6','f10','otras'].map(k=>{const L=INDICE.filter(x=>x.fam===k);if(!L.length)return '';const [n,r]=T.nombres[k];
    return `<section class="fam" aria-labelledby="fam-${k}"><details class="plegable"><summary><h2 id="fam-${k}">${n} <span class="mis-col">· ${r} · ${L.length}</span></h2></summary><details class="fam-porque"><summary>${tr('¿Por qué en esta red?','Why this grid?')}</summary><p>${T.porque[k]}</p></details><ul class="lista-c">${L.map(itemIdx).join('')}</ul></details></section>`;}).join('');}
// ---- 3.98 · Buscador de todos los patrones, filtros por estado y «Quiero dibujar»
// QUIERO guarda las direcciones (x.h del índice) de los patrones apartados para más adelante. Entra en la copia de seguridad (mosaicos-…).
const QUIERO={k:'mosaicos-quiero-v1',L:[],
  tiene(h){return this.L.includes(h);},
  leer(){try{const g=JSON.parse(localStorage.getItem(this.k)||'[]');if(Array.isArray(g))this.L=g.filter(x=>typeof x==='string');}catch(e){}},
  cambia(h){this.leer();const i=this.L.indexOf(h);if(i<0)this.L.push(h);else this.L.splice(i,1);try{localStorage.setItem(this.k,JSON.stringify(this.L));}catch(e){}return i<0;}};
QUIERO.leer();
// Estado de cada patrón: 0 sin empezar, 1 a medias (trazado, coloreado o repasado) y 2 terminado (dibujado en papel)
function estadosIdx(){const M=new Map(),R=resumenCol().dib||{};let E={};
  try{E=JSON.parse(localStorage.getItem('laceria-estado-v2')||'{}').p||{};}catch(e){}
  for(const x of INDICE){let algo=false,pap=false;
    if(x.h.startsWith('#a/')){const p=PATS[x.id],h=HECHO.d[x.id]||{};if(p){algo=!!h.t||pintado(p,E[p.id]);pap=!!h.p;}
      const o=(Array.isArray(R['alicatados.html'])?R['alicatados.html']:[]).find(y=>y.id===x.id);if(o){algo=true;pap=pap||!!o.pap;}}
    else{const pag=x.h.split('#')[0],o=(Array.isArray(R[pag])?R[pag]:[]).find(y=>y.id===x.id);if(o){algo=true;pap=!!o.pap;}}
    M.set(x.h,pap?2:algo?1:0);}
  return M;}
const BUS={q:'',f:'todos',n:0};
// 5.4 · Nivel de cada patrón (1 fácil, 2 media, 3 difícil): Estrellas y Rosetas lo traen en el índice; los alicatados, como en su lista
const nivelIdx=x=>x.niv||(x.h.startsWith('#a/')&&PATS[x.id]?dificultad(PATS[x.id])+1:0);
const NIVELES_BUS=[[0,'Todos los niveles','All levels'],[1,'Fácil','Easy'],[2,'Media','Medium'],[3,'Difícil','Hard']];
const PUNTOS_NIV=n=>'●'.repeat(n)+'○'.repeat(3-n);
const FILTROS_BUS=[['todos','Todos','All'],['quiero','Quiero dibujar','Want to draw'],['sin','Sin empezar','Not started'],['medias','A medias','In progress'],['hechos','Terminados','Finished']];
const pasaNiv=x=>!BUS.n||nivelIdx(x)===BUS.n;
const pasaBus=(x,f,M)=>f==='todos'||(f==='quiero'?QUIERO.tiene(x.h):M.get(x.h)===({sin:0,medias:1,hechos:2})[f]);
// 6.7 · Números y palabras valen igual («ocho» y «8», «doce» y «12»), y el nivel se puede escribir («fácil», «media», «difícil»)
const NUM_BUS={uno:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,dieciseis:16,veinte:20,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twelve:12,sixteen:16};
const numBus=t=>t.replace(/[a-z]+/g,w=>NUM_BUS[w]!=null?String(NUM_BUS[w]):w);
const NIV_BUS=['','facil easy','media medio medium','dificil hard'];
const textoBus=x=>numBus(normalLug([x.nombre,x.lugar,x.ciudad,x.col,COL_IDX(x),x.fecha,NIV_BUS[nivelIdx(x)]||'',...(x.lugares||[]).map(l=>l.ciudad+' '+((l.sitio||{}).n||'')+' '+((l.sitio||{}).en||''))].filter(Boolean).join(' ')));
// Si no hay ninguno, «Los más parecidos»: cada palabra buscada contra la más parecida del texto (letras cambiadas, de más o de menos)
function distBus(a,b){if(Math.abs(a.length-b.length)>2)return 9;let v=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let p=v[0];v[0]=i;for(let j=1;j<=b.length;j++){const t=v[j];v[j]=Math.min(v[j]+1,v[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t;}}return v[b.length];}
function parecidosBus(P){const R=[];for(const x of INDICE){if(!pasaNiv(x))continue;const W=textoBus(x).split(/[^a-z0-9]+/).filter(w=>w.length>1);let tot=0,ok=true;
  for(const p of P){let m=9;for(const w of W){const d=w.startsWith(p)?0:distBus(p,w.slice(0,Math.max(p.length,Math.min(w.length,p.length+1))));if(d<m)m=d;if(!m)break;}if(m>(p.length>5?2:1)){ok=false;break;}tot+=m;}
  if(ok)R.push([tot,x]);}return R.sort((a,b)=>a[0]-b[0]).slice(0,8).map(r=>r[1]);}
const MARCA_SVG=on=>`<svg class="ic" viewBox="0 0 24 24" width="24" height="24" fill="${on?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 3h10v18l-5-4-5 4z"/></svg>`;
function itemBus(x,M){const on=QUIERO.tiene(x.h),e=M.get(x.h),est=[on&&tr('Quiero dibujarlo','Want to draw'),e===1&&tr('A medias','In progress'),e===2&&tr('Terminado','Finished')].filter(Boolean);
  return `<li data-h="${esc0(x.h)}"><a href="${x.h}">${imgIdx(x,48)}<span>${esc0(x.nombre)} <span class="mis-col">· ${COL_IDX(x)}</span><small class="idx-l">${esc0(x.lugar||'')}${x.ciudad?' · '+esc0(x.ciudad):''}</small>${nivelIdx(x)?`<small class="idx-l"><span aria-hidden="true">${PUNTOS_NIV(nivelIdx(x))}</span> ${tr(...NIVELES_BUS[nivelIdx(x)].slice(1))}</small>`:''}${est.length?`<small class="idx-l bus-est">${e===2?icono('hecho'):''}${est.join(' · ')}</small>`:''}</span></a><button type="button" class="bus-marca" data-quiero="${esc0(x.h)}" aria-pressed="${on}" aria-label="${tr('Quiero dibujar','Want to draw')}: ${esc0(x.nombre)}" title="${tr('Quiero dibujar','Want to draw')}">${MARCA_SVG(on)}</button></li>`;}
function pintarBus(){const M=estadosIdx(),P=numBus(normalLug(BUS.q.trim())).split(/\s+/).filter(Boolean),porTexto=INDICE.filter(x=>{const t=textoBus(x);return pasaNiv(x)&&P.every(p=>t.includes(p));});
  $('bus-niveles').innerHTML=NIVELES_BUS.map(([k,es,en])=>`<button type="button" data-n="${k}" aria-pressed="${BUS.n===k}">${BUS.n===k?icono('hecho'):''}${k?`<span aria-hidden="true">${PUNTOS_NIV(k)}</span> `:''}${tr(es,en)}</button>`).join('');
  $('bus-filtros').innerHTML=FILTROS_BUS.map(([k,es,en])=>`<button type="button" data-f="${k}" aria-pressed="${BUS.f===k}">${BUS.f===k?icono('hecho'):''}${tr(es,en)} <span class="bus-cu">${porTexto.filter(x=>pasaBus(x,k,M)).length}</span></button>`).join('');
  const L=porTexto.filter(x=>pasaBus(x,BUS.f,M));
  // 7.3 · Primero, los que llevan en el nombre todo lo escrito («estrella de doce» empezaba por las de diez)
  if(P.length){const enNombre=x=>{const t=numBus(normalLug(x.nombre||''));return P.every(p=>t.includes(p))?0:1;};const O=L.map((x,i)=>[enNombre(x),i,x]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);L.length=0;O.forEach(o=>L.push(o[2]));}
  // 7.3 · Mientras se escribe, los filtros se recogen en un botón: así los resultados quedan por encima del teclado
  {const rec=!!P.length&&!BUS.verF&&BUS.f==='todos'&&!BUS.n;$('bus-filtros').hidden=rec;$('bus-niveles').hidden=rec;const bf=$('bus-verf');if(bf){bf.hidden=!rec;bf.textContent=tr('Filtros','Filters');}}
  const Par=!L.length&&P.length?parecidosBus(P).filter(x=>pasaBus(x,BUS.f,M)):[];
  $('lista-buscar').innerHTML=L.map(x=>itemBus(x,M)).join('')+(Par.length?`<li class="bus-par-t"><h2>${tr('Los más parecidos','Closest matches')}</h2></li>`+Par.map(x=>itemBus(x,M)).join(''):'');
  $('bus-n').textContent=L.length===1?tr('1 patrón','1 pattern'):tr(`${L.length} patrones`,`${L.length} patterns`);
  const v=$('bus-vacio');v.hidden=L.length>0||Par.length>0;
  if(!L.length)v.innerHTML=`${icono('lupa','ic vacio-ic')}<p>${BUS.f==='quiero'&&!P.length?tr('Todavía no has apartado ningún patrón. Toca el marcapáginas de un patrón para guardarlo aquí.','You have not set any pattern aside yet. Tap a pattern’s bookmark to keep it here.'):tr('No hay ningún patrón así. Prueba con otra palabra o con «Todos».','No pattern matches. Try another word or “All”.')}</p>${BUS.f!=='todos'||BUS.n||P.length?`<p><button type="button" class="btn-pill" id="bus-limpiar">${tr('Ver todos','Show all')}</button></p>`:''}`;}
function buscar(){mostrar('buscar');cab(tr('Buscar un patrón','Find a pattern'),tr(`Los ${INDICE.length} patrones de las cuatro colecciones`,`All ${INDICE.length} patterns in the four collections`),'#inicio','');
  $('bus-etq').textContent=tr('Nombre, lugar o ciudad','Name, place or city');$('bus-filtros').setAttribute('aria-label',tr('Mostrar','Show'));$('bus-niveles').setAttribute('aria-label',tr('Nivel','Level'));$('bus-q').value=BUS.q;$('bus-otras').hidden=!!BUS.q.trim();datosOtras();pintarBus();}
function quieroMis(){const M=estadosIdx(),L=INDICE.filter(x=>QUIERO.tiene(x.h)),s=$('quiero-mis');s.hidden=!L.length;
  $('quiero-mis-t').textContent=tr('Quiero dibujar','Want to draw');$('lista-quiero').innerHTML=L.map(x=>itemBus(x,M)).join('');}
$('bus-q').addEventListener('input',e=>{BUS.q=e.target.value;if(!BUS.q.trim())BUS.verF=false;pintarBus();$('bus-otras').hidden=!!BUS.q.trim();});
{const bf=$('bus-verf');if(bf)bf.addEventListener('click',()=>{BUS.verF=true;pintarBus();const f=$('bus-filtros').querySelector('button');if(f)f.focus();});}
$('bus-niveles').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;BUS.n=+b.dataset.n;pintarBus();const n=$('bus-niveles').querySelector(`[data-n="${BUS.n}"]`);if(n)n.focus();});
// 5.4 · Al tocar «Buscar un patrón» en la portada, el cursor va ya al campo (en el iPhone, con el teclado abierto: tiene que ser en el mismo toque)
$('bus-acc').addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();if(location.hash!=='#buscar')history.pushState(null,'','#buscar');buscar();scrollTo(0,0);$('bus-q').focus();});
$('bus-filtros').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;BUS.f=b.dataset.f;pintarBus();const n=$('bus-filtros').querySelector(`[data-f="${BUS.f}"]`);if(n)n.focus();});
$('v-buscar').addEventListener('click',e=>{if(e.target.closest('#bus-limpiar')){BUS.q='';BUS.f='todos';BUS.n=0;$('bus-q').value='';$('bus-otras').hidden=false;pintarBus();$('bus-q').focus();}});
// El marcapáginas vale igual en el buscador y en «Mis dibujos»: se vuelve a pintar la lista y el foco sigue en el mismo botón
document.addEventListener('click',e=>{const b=e.target.closest('[data-quiero]');if(!b)return;const h=b.dataset.quiero;QUIERO.cambia(h);
  if(!$('v-buscar').hidden)pintarBus();if(!$('v-mis').hidden)quieroMis();
  const n=[...document.querySelectorAll('[data-quiero]')].find(y=>y.dataset.quiero===h&&y.offsetParent);if(n)n.focus();});
// 3.94 · Pliega cada tarjeta con título de una pantalla de la portada (Saber más): una lista de apartados que se abren al tocarlos
function plegarTarjetas(v){$(v).querySelectorAll('section.tarj').forEach(sec=>{const h=sec.querySelector(':scope > h2');if(!h||sec.querySelector(':scope > details.plegable'))return;
  const d=document.createElement('details'),sm=document.createElement('summary');d.className='sab2';h.className='sab2-t';h.style.margin='0';sm.appendChild(h);
  while(sec.firstChild)d.appendChild(sec.firstChild);d.insertBefore(sm,d.firstChild);sec.appendChild(d);});}
const ZONAS_LUG = {
  todo: [tr('Todo', 'All'), -14, 84, 17, 48],
  oeste: [tr('Al-Ándalus y Magreb', 'Al-Andalus and Maghreb'), -12, 16, 28, 42],
  oriente: [tr('Oriente', 'East'), 27, 82, 20, 45]
};
const FORMAS_LUG = [
  ['e', tr('Estrellas', 'Stars')],
  ['r', tr('Rosetas', 'Rosettes')],
  ['m', tr('Alcázar y Alhambra', 'Alcázar and Alhambra')]
];
const normalLug = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const claveLug = s => normalLug(s).replace(/[^a-z0-9]+/g, '-');
const CIUDADES_LUG = new Map();
for (const patron of INDICE) {
  for (const { ciudad, ll, sitio } of patron.lugares) {
    const id = claveLug(ciudad);
    if (!CIUDADES_LUG.has(id)) CIUDADES_LUG.set(id, { id, nombre: ciudad, ll, patrones: [] });
    CIUDADES_LUG.get(id).patrones.push({ patron, sitio });
  }
}
for (const ciudad of CIUDADES_LUG.values()) {
  const sitios = [...new Map(ciudad.patrones.filter(p => p.sitio).map(p => [p.sitio.n, p.sitio.ll])).values()];
  if (sitios.length) ciudad.ll = [0, 1].map(i => sitios.reduce((suma, ll) => suma + ll[i], 0) / sitios.length);
}
const ordenLug = new Intl.Collator(EN ? 'en' : 'es');
const CIUDADES_ORD_LUG = [...CIUDADES_LUG.values()].sort((a, b) => ordenLug.compare(a.nombre, b.nombre));
const cantidadLug = n => n === 1 ? tr('1 patrón', '1 pattern') : tr(n + ' patrones', n + ' patterns');
const formasLug = ciudad => FORMAS_LUG.filter(([k]) => ciudad.patrones.some(({ patron }) =>
  (patron.col === 'Estrellas' ? 'e' : patron.col === 'Rosetas' ? 'r' : 'm') === k));
const simboloLug = k => `<span class="lug-simbolo lug-${k}" aria-hidden="true"></span>`;
// 5.3 · El contorno de la tierra (64 KB) ya no va dentro de index.html: se baja la primera vez que se abre el mapa (comun/mapa.js)
let M_LUG = self.MAPA_TIERRA || null, mapaLugProm = null;
function cargarMapaLug() {
  if (M_LUG) return Promise.resolve(M_LUG);
  if (!mapaLugProm) mapaLugProm = new Promise((ok, mal) => {
    const v = (document.querySelector('meta[name="app-version"]') || {}).content || '', s = document.createElement('script');
    s.src = 'comun/mapa.js?r=' + encodeURIComponent(v);
    s.onload = () => { M_LUG = self.MAPA_TIERRA || null; M_LUG ? ok(M_LUG) : mal(new Error('sin mapa')); };
    s.onerror = () => { mapaLugProm = null; s.remove(); mal(new Error('sin conexión')); };
    document.head.appendChild(s);
  });
  return mapaLugProm;
}
const xLug = lon => (lon - M_LUG.lon0) * M_LUG.k;
const yLug = lat => M_LUG.lat1 - lat;
const enZonaLug = ({ ll: [lat, lon] }, [, oeste, este, sur, norte]) => lon >= oeste && lon <= este && lat >= sur && lat <= norte;

let estadoLug = { zona: 'todo', ciudad: '', grupo: [] };
let gruposLug = [];
let anchoLug = 0, altoLug = 0;
const CIUDADES_ROTULO = new Set(['lisboa', 'granada', 'el-cairo', 'damasco', 'bagdad', 'samarcanda', 'delhi']);

function hashLug() {
  const { zona, ciudad, grupo } = estadoLug;
  const parametros = new URLSearchParams();
  if (zona !== 'todo') parametros.set('zona', zona);
  if (ciudad) parametros.set('ciudad', ciudad);
  if (grupo.length) parametros.set('grupo', grupo.join(','));
  const consulta = parametros.toString();
  return consulta ? '#lugares?' + consulta : '#lugares';
}

function leerLug() {
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  const zona = Object.hasOwn(ZONAS_LUG, params.get('zona')) ? params.get('zona') : 'todo';
  const valida = id => CIUDADES_LUG.has(id) && enZonaLug(CIUDADES_LUG.get(id), ZONAS_LUG[zona]);
  const grupo = [...new Set((params.get('grupo') || '').split(','))].filter(valida);
  const ciudad = params.get('ciudad');
  return { zona, ciudad: valida(ciudad) ? ciudad : '', grupo: grupo.length > 1 ? grupo : [] };
}

function ciudadesZonaLug() {
  return CIUDADES_ORD_LUG.filter(c => enZonaLug(c, ZONAS_LUG[estadoLug.zona])
    && (!estadoLug.grupo.length || estadoLug.grupo.includes(c.id)));
}

function vistaLug(ciudades, proporcion) {
  const [, oeste, este, sur, norte] = ZONAS_LUG[estadoLug.zona];
  const puntos = estadoLug.grupo.length ? ciudades.map(c => [xLug(c.ll[1]), yLug(c.ll[0])]) : [];
  const xs = puntos.map(p => p[0]), ys = puntos.map(p => p[1]);
  const x = puntos.length ? Math.min(...xs) : xLug(oeste);
  const y = puntos.length ? Math.min(...ys) : yLug(norte);
  const ancho = puntos.length ? Math.max(...xs) - x : xLug(este) - x;
  const alto = puntos.length ? Math.max(...ys) - y : yLug(sur) - y;
  const w = Math.max(ancho, alto * proporcion) * (puntos.length ? 1.65 : 1);
  const h = w / proporcion;
  return [x + (ancho - w) / 2, y + (alto - h) / 2, w, h];
}

function agruparLug(puntos) {
  const grupos = [];
  for (const punto of puntos) {
    const cercano = grupos.find(g => Math.hypot(g[0].x - punto.x, g[0].y - punto.y) < 45);
    if (cercano) cercano.push(punto);
    else grupos.push([punto]);
  }
  return grupos;
}

function colocarRotulosLug() {
  if (!M_LUG) return;
  const mapa = $('lug-mapa').getBoundingClientRect();
  const botones = [...$('lug-puntos').querySelectorAll('button')];
  const ocupados = botones.map(b => b.querySelector('.lug-insignia').getBoundingClientRect());
  const choca = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;
  for (const boton of botones) {
    const rotulo = boton.querySelector('.lug-rotulo');
    if (!rotulo) continue;
    rotulo.hidden = false;
    for (const lado of ['der', 'izq', 'arriba', 'abajo']) {
      rotulo.dataset.lado = lado;
      const r = rotulo.getBoundingClientRect();
      const dentro = r.left >= mapa.left + 2 && r.right <= mapa.right - 2 && r.top >= mapa.top + 2 && r.bottom <= mapa.bottom - 2;
      if (dentro && (boton.classList.contains('sel') || !ocupados.some(o => choca(r, o)))) {
        ocupados.push(r);
        break;
      }
      if (lado === 'abajo') rotulo.hidden = true;
    }
  }
}

function pintarMapaLug() {
  if (!M_LUG) return;
  const mapa = $('lug-mapa');
  mapa.dataset.vista = estadoLug.grupo.length ? 'detalle' : estadoLug.zona;
  const ancho = mapa.clientWidth, alto = mapa.clientHeight;
  if (!ancho || !alto) return;
  anchoLug = ancho;
  altoLug = alto;
  const ciudades = ciudadesZonaLug(), [x, y, w, h] = vistaLug(ciudades, ancho / alto);
  const svg = mapa.querySelector('svg');
  svg.setAttribute('viewBox', [x, y, w, h].join(' '));
  const fondo = svg.querySelector('rect');
  for (const [k, v] of Object.entries({ x, y, width: w, height: h })) fondo.setAttribute(k, v);
  const puntos = ciudades.map(c => ({ c,
    x: Math.max(23, Math.min(ancho - 23, (xLug(c.ll[1]) - x) * ancho / w)),
    y: Math.max(23, Math.min(alto - 23, (yLug(c.ll[0]) - y) * alto / h))
  })).sort((a, b) => (a.c.id !== estadoLug.ciudad) - (b.c.id !== estadoLug.ciudad)
    || CIUDADES_ROTULO.has(b.c.id) - CIUDADES_ROTULO.has(a.c.id));
  gruposLug = agruparLug(puntos);
  const previo = $('lug-puntos').contains(document.activeElement) ? document.activeElement.dataset.c : null;
  $('lug-puntos').innerHTML = gruposLug.map((grupo, i) => {
    const { c, x, y } = grupo[0], seleccionado = c.id === estadoLug.ciudad, conjunto = grupo.length > 1;
    const nombres = grupo.map(p => p.c.nombre).join(', ');
    const nombre = conjunto ? tr('Acercar: ', 'Zoom in: ') + nombres : c.nombre + ' · ' + cantidadLug(c.patrones.length);
    const rotulo = seleccionado || CIUDADES_ROTULO.has(c.id) || (!conjunto && estadoLug.zona !== 'todo');
    return `<button type="button" class="lug-p${seleccionado ? ' sel' : ''}${conjunto ? ' lug-grupo' : ''}" style="--x:${x}px;--y:${y}px" ${conjunto ? `data-grupo="${i}"` : `data-c="${esc0(c.nombre)}" aria-pressed="${seleccionado}" aria-controls="lug-ficha"`} aria-label="${esc0(nombre)}" title="${esc0(nombre)}"><span class="lug-insignia" aria-hidden="true">${conjunto ? grupo.length : formasLug(c).map(([k]) => simboloLug(k)).join('')}</span>${rotulo ? `<span class="lug-rotulo" aria-hidden="true">${esc0(c.nombre)}</span>` : ''}</button>`;
  }).join('');
  colocarRotulosLug();
  if (previo) $('lug-puntos').querySelector(`[data-c="${CSS.escape(previo)}"]`)?.focus({ preventScroll: true });
}

function pintarListaLug() {
  const q = normalLug($('lug-buscar').value.trim());
  const ciudades = ciudadesZonaLug().filter(c => !q || normalLug([c.nombre, ...c.patrones.flatMap(({ patron, sitio }) =>
    [patron.lugares.length === 1 ? patron.lugar : '', sitio?.n, sitio?.en])].join(' ')).includes(q));
  $('lug-resultados').textContent = ciudades.length
    ? tr(`${ciudades.length} ${ciudades.length === 1 ? 'ciudad' : 'ciudades'}`, `${ciudades.length} ${ciudades.length === 1 ? 'city' : 'cities'}`)
    : tr('No hay ciudades ni edificios con ese nombre en esta vista.', 'No cities or buildings match that name in this view.');
  $('lug-lista').innerHTML = ciudades.map(c => `<li><button type="button" data-c="${esc0(c.nombre)}" aria-pressed="${c.id === estadoLug.ciudad}" aria-controls="lug-ficha"><b>${esc0(c.nombre)}</b><span>${cantidadLug(c.patrones.length)}</span></button></li>`).join('');
}

function galeriaLug(entradas) {
  return `<ul class="lug-galeria">${entradas.map(({ patron, sitio }) => {
    const lugar = patron.lugares.length > 1 && sitio ? (EN ? sitio.en : sitio.n) : patron.lugar;
    return `<li><a href="${esc0(enlaceDesdeMapa(patron.h, hashLug()))}"><span class="lug-mini">${imgIdx(patron, 144)}</span><b>${esc0(patron.nombre)}</b><small>${esc0(lugar || COL_IDX(patron))}</small></a></li>`;
  }).join('')}</ul>`;
}

// 3.65 · Ficha del edificio en la web (Museo Sin Fronteras, Archnet o Wikipedia) y piezas reales del museo
const URL_MWNF = id => `https://islamicart.museumwnf.org/database_item.php?id=${id};${EN ? 'en' : 'es'}`;
function webLug(s, nombre) {
  const w = s.w;
  if (!w) return '';
  const [url, txt] = w.mwnf ? [URL_MWNF(w.mwnf), tr('Ficha en el Museo Sin Fronteras', 'Museum With No Frontiers entry')]
    : w.archnet ? [`https://archnet.org/sites/${w.archnet}`, tr('Ficha en Archnet (en inglés)', 'Archnet entry')]
    : [`https://en.wikipedia.org/wiki/${w.wiki}`, tr('Artículo en Wikipedia (en inglés)', 'Wikipedia article')];
  return `<a href="${url}" target="_blank" rel="noopener" aria-label="${esc0(txt + ': ' + nombre)}">${txt}</a>`;
}
function piezasLug(s) {
  const P = s.w?.p;
  if (!P?.length) return '';
  return `<div class="lug-piezas"><p class="lug-piezas-t">${tr('Alicatados reales en el Museo Sin Fronteras', 'Real tilework at the Museum With No Frontiers')}</p><ul>${P.map(x =>
    `<li><a href="${URL_MWNF(x.mwnf)}" target="_blank" rel="noopener">${esc0(EN ? x.en : x.n)}</a></li>`).join('')}</ul></div>`;
}

function pintarFichaLug() {
  const c = CIUDADES_LUG.get(estadoLug.ciudad);
  if (!c) { $('lug-ficha').innerHTML = ''; return; }
  const edificios = new Map();
  for (const entrada of c.patrones) {
    const clave = entrada.sitio?.n || '';
    if (!edificios.has(clave)) edificios.set(clave, []);
    edificios.get(clave).push(entrada);
  }
  const sitios = [...edificios.values()];
  const uno = sitios.length === 1 ? sitios[0][0].sitio : null;
  const coord = v => Math.abs(v).toFixed(4).replace('.', EN ? '.' : ',');
  $('lug-ficha').innerHTML = `<section class="lug-ficha" aria-labelledby="lug-ciudad">
    <div class="lug-ficha-cab"><h2 id="lug-ciudad" tabindex="-1">${esc0(c.nombre)}${uno ? ` <span>· ${esc0(EN ? uno.en : uno.n)}</span>` : ''}</h2><p>${cantidadLug(c.patrones.length)}</p></div>
    ${sitios.map(L => {
      const s = L[0].sitio;
      const nombre = s && (EN ? s.en : s.n);
      return `<section class="lug-edificio">${s && !uno ? `<h3>${esc0(nombre)}</h3>` : ''}
        ${galeriaLug(L.length > 3 ? L.slice(0, 2) : L)}
        ${L.length > 3 ? `<details class="lug-mas"><summary>${tr('Ver más patrones', 'See more patterns')} · ${L.length - 2}</summary>${galeriaLug(L.slice(2))}</details>` : ''}
        ${s ? `<div class="lug-ubicacion"><a href="https://www.google.com/maps/search/?api=1&amp;query=${s.ll.join(',')}" target="_blank" rel="noopener" aria-label="${esc0(tr('Ver edificio en el mapa: ', 'View building on map: ') + nombre)}">${tr('Ver edificio en el mapa', 'View building on map')}</a>
        ${webLug(s, nombre)}
        <details><summary>${tr('Coordenadas y fuente', 'Coordinates and source')}</summary><p>${coord(s.ll[0])}° ${s.ll[0] >= 0 ? 'N' : 'S'}, ${coord(s.ll[1])}° ${s.ll[1] >= 0 ? 'E' : tr('O', 'W')} · ${tr('Fuente', 'Source')}: ${esc0(s.f)}</p></details></div>${piezasLug(s)}` : ''}</section>`;
    }).join('')}
  </section>`;
}

function pintarZonasLug() {
  $('lug-zona').innerHTML = Object.entries(ZONAS_LUG).map(([id, [nombre]]) =>
    `<button type="button" data-z="${id}" aria-pressed="${estadoLug.zona === id}">${nombre}</button>`).join('')
    + (estadoLug.grupo.length ? `<button type="button" data-z="ampliacion">${tr('Salir del acercamiento', 'Exit zoom')}</button>` : '');
}

function elegirCiudadLug(nombre, origen) {
  const id = claveLug(nombre), activa = estadoLug.ciudad !== id;
  estadoLug.ciudad = activa ? id : '';
  actualizarLug();
  const destino = (activa ? $('lug-ciudad') : null)
    || $(origen).querySelector(`[data-c="${CSS.escape(nombre)}"]`)
    || $('lug-buscar');
  destino.focus({ preventScroll: true });
  const ficha = activa ? $('lug-ciudad') : destino;
  ficha?.scrollIntoView({ block: 'nearest' });
}

function actualizarLug() {
  if (!M_LUG) return;   // 5.3: hasta que llega el mapa (comun/mapa.js), los botones de zona no dibujan nada
  history.replaceState(history.state, '', hashLug());
  pintarZonasLug();
  pintarMapaLug();
  pintarListaLug();
  pintarFichaLug();
}

function lugares() {
  mostrar('lugares');
  cab(tr('Mapa de lugares', 'Map of places'), tr('De dónde sale cada patrón', 'Where each pattern comes from'), '#buscar', '');
  estadoLug = leerLug();
  if (estadoLug.grupo.length && estadoLug.ciudad && !estadoLug.grupo.includes(estadoLug.ciudad)) estadoLug.ciudad = '';
  $('lug-zona').setAttribute('aria-label', tr('Zona del mapa', 'Map region'));
  if (!M_LUG) {
    $('lug-nota').textContent = tr('Cargando el mapa…', 'Loading the map…');
    cargarMapaLug().then(() => { if (/^#lugares(?:\?|$)/.test(location.hash)) lugares(); })
      .catch(() => { $('lug-nota').textContent = tr('No se ha podido cargar el mapa: comprueba la conexión y vuelve a abrirlo.', 'The map could not be loaded: check your connection and open it again.'); });
    return;
  }
  $('lug-mapa').querySelector('path').setAttribute('d', M_LUG.d);
  $('lug-leyenda').innerHTML = FORMAS_LUG.map(([k, nombre]) => `<li>${simboloLug(k)} ${nombre}</li>`).join('');
  $('lug-titulo-lista').textContent = tr('Ciudades de esta zona', 'Cities in this area');
  $('lug-etiqueta').textContent = tr('Buscar ciudad o edificio', 'Find a city or building');
  $('lug-buscar').value = '';
  $('lug-nota').textContent = tr('Mapa base: Natural Earth.', 'Base map: Natural Earth.');
  actualizarLug();
}

$('lug-buscar').addEventListener('input', pintarListaLug);
document.fonts?.ready.then(() => {
  if (!$('v-lugares').hidden) colocarRotulosLug();
});
$('lug-lista').onclick = e => {
  const boton = e.target.closest('[data-c]');
  if (boton) elegirCiudadLug(boton.dataset.c, 'lug-lista');
};
$('lug-zona').onclick = e => {
  const boton = e.target.closest('[data-z]');
  if (!boton) return;
  const zona = boton.dataset.z === 'ampliacion' ? estadoLug.zona : boton.dataset.z;
  const c = CIUDADES_LUG.get(estadoLug.ciudad);
  estadoLug = { zona, ciudad: c && enZonaLug(c, ZONAS_LUG[zona]) ? c.id : '', grupo: [] };
  $('lug-buscar').value = '';
  actualizarLug();
  $('lug-zona').querySelector(`[data-z="${zona}"]`).focus({ preventScroll: true });
};
$('lug-puntos').onclick = e => {
  const boton = e.target.closest('button');
  if (!boton) return;
  if (boton.dataset.c) { elegirCiudadLug(boton.dataset.c, 'lug-puntos'); return; }
  estadoLug.grupo = gruposLug[+boton.dataset.grupo].map(p => p.c.id);
  if (!estadoLug.grupo.includes(estadoLug.ciudad)) estadoLug.ciudad = '';
  $('lug-buscar').value = '';
  actualizarLug();
  $('lug-puntos').querySelector('button').focus({ preventScroll: true });
};
new ResizeObserver(() => {
  const mapa = $('lug-mapa');
  if (mapa.clientWidth && mapa.clientHeight && (mapa.clientWidth !== anchoLug || mapa.clientHeight !== altoLug)) pintarMapaLug();
}).observe($('lug-mapa'));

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
  cab(tr('Saber más','More to know'),tr('La geometría que hay debajo','The geometry underneath'),'#aprende','');
  $('saber-teselas').innerHTML=TESEL.map(([k,v,n])=>`<figure><div class="sab-svg">${HANKIN.svg(k,HANKIN.REDES[k].def,true)}</div><figcaption><b>${v}</b> · ${n}</figcaption></figure>`).join('');
  $('saber-girih').innerHTML=girihSvg();if(typeof GIRIH!=='undefined')GIRIH.pintar($('girih-comp'));$('saber-tiempo').innerHTML=lineaTiempo();pintarReto();if(typeof SABER2!=='undefined')SABER2.pintar();
  ['primaria','eso'].forEach(n=>{$('ficha-'+n).onclick=async()=>{const b=fichaPDF(n),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=EN?`mosaicos-worksheet-${n==='eso'?'secondary':'primary'}.pdf`:`mosaicos-ficha-${n}.pdf`;document.body.appendChild(a);a.click();a.remove();$('ficha-msg').textContent=tr('Ficha descargada.','Worksheet downloaded.');};});
  $('saber-hk').onclick=()=>HANKIN.abrir();$('saber-tu').onclick=()=>HANKIN.abrir('tu');plegarTarjetas('v-saber');}
function matematicas(){mostrar('matematicas');
  cab(tr('Matemáticas','Mathematics'),tr('La matemática que hay debajo de cada dibujo','The mathematics beneath every drawing'),'#aprende',tr('Empieza por un vértice, extiende el mosaico y descubre de dónde salen sus estrellas.','Start with a vertex, extend the tiling and see how its stars are made.'));
  MATES.pintar();}
// ---- Mis dibujos
// v2.15: abrir un alicatado guarda su estado (vista, paso…); «Coloreado» solo si los colores no son los de partida
const pintado=pintadoPat; // v2.17: la misma regla sirve para el progreso de la galería (progreso.js)
const esc0=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function resumenCol(){try{const r=JSON.parse(localStorage.getItem('mosaicos-colecciones-v1')||'{}');return r&&typeof r==='object'?r:{};}catch(e){return {};}}
function misDibujos(){const out=[];let E={};try{E=JSON.parse(localStorage.getItem('laceria-estado-v2')||'{}').p||{};}catch(e){}
  for(const p of Object.values(PATS)){const col=pintado(p,E[p.id]),pap=!!(HECHO.d[p.id]||{}).p;if(col||pap)out.push({p,col,pap});}
  // 3.2: también los de Estrellas y Rosetas (su resumen lo guardan ellas)
  const R=resumenCol();for(const [pag,L] of Object.entries(R.dib||{}))if(ICO_COL[pag]&&Array.isArray(L))for(const x of L)out.push({otra:Object.assign({pag},x)});
  // 6.2 · Un alicatado que ya sale de alicatados.html (las etapas nuevas) no se repite con su ficha antigua de esta página
  const nuevos=new Set(out.filter(x=>x.otra&&x.otra.pag==='alicatados.html').map(x=>x.otra.id));
  return out.filter(x=>x.otra||!nuevos.has(x.p.id));}
// 6.2 · El diario de obras (lo guarda «Terminar» de cada dibujo): las más nuevas primero, con la última foto del dibujo
async function diarioMis(){const sec=$('diario-mis');if(!sec)return;let L=[];try{L=JSON.parse(localStorage.getItem('mosaicos-diario-v1')||'[]');}catch(e){}
  if(!Array.isArray(L)||!L.length){sec.hidden=true;return;}
  sec.hidden=false;$('diario-mis-t').textContent=tr('Diario de obras','Artwork diary')+' · '+L.length;
  const dur=ms=>{const m=Math.round((ms||0)/60000),h=Math.floor(m/60);return ms>=60000?(h?h+' h '+(m%60)+' min':m+' min'):'';};
  const fe=t=>new Date(t).toLocaleDateString(EN?'en-GB':'es-ES',{day:'numeric',month:'short',year:'numeric'});
  $('lista-diario').innerHTML=L.map((x,i)=>`<li><div class="dia-foto" data-k="${esc0(x.pag+'|'+x.id)}"></div><div class="dia-t"><b><a href="${x.pag==='index.html'?'#a/'+encodeURIComponent(x.id)+'/trazado':esc0(x.pag)+'#e/'+encodeURIComponent(x.id)+'/obra'}">${esc0(x.nombre||'')}</a></b> <span class="muted">· ${esc0(x.col||'')}</span><br><small>${fe(x.t)}${x.papel?' · '+esc0(x.papel):''}${x.paleta?' · '+esc0(x.paleta):''}${dur(x.ms)?' · ⏱ '+dur(x.ms):''}${x.sello?' · '+tr('con sello','stamped'):''}</small>${x.nota?`<br><span>${esc0(x.nota)}</span>`:''}</div><button type="button" class="dia-x" data-borrar="${i}" aria-label="${tr('Borrar del diario','Remove from the diary')}: ${esc0(x.nombre||'')}">✕</button></li>`).join('');
  $('lista-diario').onclick=e=>{const b=e.target.closest('[data-borrar]');if(!b)return;if(!confirm(tr('¿Borrar esta entrada del diario?','Remove this entry from the diary?')))return;const x=L[+b.dataset.borrar];try{const G=JSON.parse(localStorage.getItem('mosaicos-diario-v1')||'[]');if(Array.isArray(G))L=G;}catch(e2){}L=L.filter(y=>!(y.t===x.t&&y.pag===x.pag&&y.id===x.id));try{localStorage.setItem('mosaicos-diario-v1',JSON.stringify(L));}catch(e2){}diarioMis();};
  if(typeof FOTOS==='undefined')return;try{const F=await FOTOS.lista(),U={};F.forEach(f=>{const k=f.pag+'|'+f.id;if(!U[k]||f.t>U[k].t)U[k]=f;});
    $('lista-diario').querySelectorAll('.dia-foto').forEach(d=>{const f=U[d.dataset.k];if(f)d.innerHTML=`<img src="${URL.createObjectURL(f.blob)}" alt="">`;});}catch(e){}}

// 3.14 · Fotos de cada dibujo en «Mis dibujos» (también los que solo tienen fotos)
async function fotosMis(){if(typeof FOTOS==='undefined')return;const F=await FOTOS.lista(),G={};F.forEach(x=>{(G[x.pag+'|'+x.id]=G[x.pag+'|'+x.id]||[]).push(x);});if(!Object.keys(G).length)return;
  let ul=$('lista-mis').querySelector('ul.lista-c');if(!ul){$('lista-mis').innerHTML='<ul class="lista-c"></ul>';ul=$('lista-mis').firstChild;}
  for(const [k,L] of Object.entries(G)){const [pag,id]=k.split('|'),h=(pag==='index.html'?'':pag)+'#',li=[...ul.children].find(x=>{const a=x.querySelector('a');const hr=a&&a.getAttribute('href')||'';return hr.startsWith(pag==='index.html'?'#a/'+id+'/':pag+'#e/'+id+'/');});
    const tira=`<div class="fotos-mis" role="group" aria-label="${tr('Fotos de','Photos of')} ${esc0(L[0].nombre)}">${L.map(x=>`<figure><img src="${URL.createObjectURL(x.blob)}" alt="${tr('Foto de','Photo of')} ${FOTOS.ETQ[x.etapa]||x.etapa}, ${FOTOS.fecha(x.t)}"><figcaption>${FOTOS.ETQ[x.etapa]||x.etapa}</figcaption></figure>`).join('')}</div>`;
    if(li)li.insertAdjacentHTML('beforeend',tira);else ul.insertAdjacentHTML('beforeend',`<li><a href="${pag==='index.html'?'#a/'+id+'/trazado':pag+'#e/'+id+'/colorear'}"><span>${esc0(L[0].nombre)}</span><small>${L.length} ${L.length===1?tr('foto','photo'):tr('fotos','photos')}</small></a>${tira}</li>`);}}
// 4.1 · «Mis dibujos»: cada tarjeta enseña por dónde va el dibujo (trazar, pintar, papel), con ✓ y negrita en lo hecho (no solo color)
// 6.7 · Por dónde va cada dibujo, con las mismas etapas que su página: «●●○○○○ 2 de 6 · Sigue: Teselar» (relleno o vacío, no solo color)
const NOM_ET={proyecto:tr('Empezar','Start'),trazar:tr('Trazar','Draw'),teselar:tr('Repetir la pieza','Repeat the tile'),papel:tr('Calcar','Transfer'),cricut:'Cricut',colorear:tr('Pintar','Paint'),obra:tr('Terminar','Finish')};
// 7.3 · La Cricut no cuenta: es otra manera de hacer Calcar. Los resúmenes guardados antes (seis etapas) se leen igual.
function sinCricut(o){if(!o.et.includes('cricut')&&o.sig!=='cricut'&&(o.n||5)<6)return o;const et=o.et.filter(k=>k!=='cricut');if(o.et.includes('cricut')&&!et.includes('papel'))et.push('papel');
  const sig=o.sig==='cricut'||et.includes(o.sig)?['colorear','obra','proyecto','trazar','papel'].find(k=>!et.includes(k)):o.sig;return Object.assign({},o,{et,n:5,sig});}
// 8.0 · Con las pantallas sencillas (lo normal) los pasos son cuatro y Terminar no cuenta: un resumen guardado con la 7.3
// («4 de 5 · Sigue: Terminar») se lee «4 de 4 · Terminado». El tercero se llama «Pasar al papel».
const SENC_MIS=(()=>{try{return (window.MOSAICOS_VISTA||localStorage.getItem('mosaicos-vista'))!=='completa'}catch(e){return true}})();
if(SENC_MIS)NOM_ET.papel=tr('Pasar al papel','Move to paper');
function sencillaMis(o){if(!SENC_MIS)return o;const et=o.et.filter(k=>k!=='obra'),P=['proyecto','trazar','papel','colorear'];
  return Object.assign({},o,{et,n:4,sig:o.sig==='obra'||et.includes(o.sig)?P.find(k=>!et.includes(k)):o.sig});}
// 8.2 · Borrar un dibujo desde «Mis dibujos» (antes solo con «Empezar de cero», dentro de cada uno): dos toques y «Deshacer»
const CLAVE_COL={'alicatados.html':'alicatados-v1','estrellas.html':'estrellas-v1','rosetas.html':'rosetas-v1'};let misPrevio=null;
function borrarMis(pag,id,nom){const K=[CLAVE_COL[pag],'mosaicos-colecciones-v1','mosaicos-papel-trazar',...(pag==='alicatados.html'?CERO.claves(id):[])],previo={};
  for(const k of new Set(K)){try{previo[k]=localStorage.getItem(k);}catch(e){}}
  CERO.quitar(CLAVE_COL[pag],v=>{if(v.p)delete v.p[id];if(v.ultimo&&v.ultimo.id===id)delete v.ultimo;});
  CERO.quitar('mosaicos-colecciones-v1',v=>{if(v.dib&&Array.isArray(v.dib[pag]))v.dib[pag]=v.dib[pag].filter(x=>x.id!==id);if(v.ultimo&&v.ultimo.pag===pag&&String(v.ultimo.h||'').startsWith('#e/'+id+'/'))delete v.ultimo;});
  CERO.quitar('mosaicos-papel-trazar',v=>{delete v[id];});
  if(pag==='alicatados.html'){CERO.quitar('laceria-estado-v2',v=>{if(v.p)delete v.p[id];});CERO.quitar('laceria-practica-v1',v=>{delete v[id];delete v[id+'-B'];});CERO.quitar('mosaicos-hecho-v1',v=>{delete v[id];});
    CERO.claves(id).filter(k=>/^laceria-(paso|estado-v1)/.test(k)).forEach(k=>{try{localStorage.removeItem(k);}catch(e){}});}
  misPrevio={previo,nom};HECHO.d={};HECHO.leer();mis();avisoMis();}
function avisoMis(){const a=$('mis-aviso');if(!a)return;a.hidden=!misPrevio;if(!misPrevio)return;
  a.innerHTML=`<p>${tr(`Borrado: ${esc0(misPrevio.nom)}. Tus fotos y el diario siguen aquí.`,`Deleted: ${esc0(misPrevio.nom)}. Your photos and the diary are still here.`)}</p><button type="button" class="btn-pill" id="mis-des">${tr('Deshacer','Undo')}</button>`;
  $('mis-des').onclick=()=>{for(const [k,v] of Object.entries(misPrevio.previo)){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}}misPrevio=null;HECHO.d={};HECHO.leer();mis();avisoMis();};$('mis-des').focus();}
$('v-mis').addEventListener('click',e=>{const b=e.target.closest('.mis-x');if(!b)return;
  if(b.dataset.arm){borrarMis(b.dataset.pag,b.dataset.id,b.dataset.nom);return;}
  b.dataset.arm='1';b.classList.add('peligro');b.textContent=tr('¿Borrar? Toca otra vez','Delete? Tap again');b.removeAttribute('aria-label');
  setTimeout(()=>{if(!b.isConnected)return;delete b.dataset.arm;b.classList.remove('peligro');b.textContent='✕';b.setAttribute('aria-label',tr('Borrar','Delete')+': '+b.dataset.nom);},4000);});
function progMis(o){o=sencillaMis(sinCricut(o));const n=o.n||5,h=o.et.length,hechas=o.et.map(k=>NOM_ET[k]||k).join(', ');
  return `<small class="mis-et mis-prog"><span class="mis-pts" aria-hidden="true">${'●'.repeat(Math.min(h,n))}${'○'.repeat(Math.max(0,n-h))}</span><span class="h">${h} ${tr('de','of')} ${n}</span>${h<n&&o.sig?`<span>${tr('Sigue','Next')}: ${NOM_ET[o.sig]||o.sig}</span>`:`<span class="h">✓ ${tr('Terminado','Finished')}</span>`}<span class="sr-only">. ${tr('Hechas','Done')}: ${hechas||tr('ninguna','none')}</span></small>`;}
let MINIS_MIS={};

// ===== 7.0 · Series y trípticos (punto 20): dos o tres de tus dibujos juntos, en sus marcos, para colgarlos o venderlos como serie =====
// Usa las miniaturas con tus colores que guarda cada dibujo (mosaicos-minis-v1). Dice si las paletas coinciden y guarda la serie en PNG.
const SERIE={sel:[],marco:'fino',fondo:'clara'};
function serieDibujos(){const R=resumenCol().dib||{},L=[];for(const [pag,A] of Object.entries(R))if(Array.isArray(A))for(const x of A){const k=pag+'|'+x.id;if(MINIS_MIS[k])L.push({k,nombre:x.nombre,svg:MINIS_MIS[k]});}return L;}
function serieMis(){const s=$('serie-mis');if(!s)return;const L=serieDibujos();s.hidden=L.length<2;if(s.hidden)return;
  $('serie-mis-t').textContent=tr('Series y trípticos','Series and triptychs');$('serie-mis-d').textContent=tr('Junta dos o tres de tus dibujos, en sus marcos, para ver cómo quedan colgados juntos.','Put two or three of your drawings together, framed, to see them hanging side by side.');
  $('serie-abrir').textContent=tr('Hacer una serie','Make a series');$('serie-abrir').onclick=abrirSerie;}
const colsDe=svg=>[...new Set((svg.match(/fill="(#[0-9a-fA-F]{3,8})"/g)||[]).map(x=>x.slice(6,-1).toLowerCase()).filter(c=>c!=='#f6f1e7'))].sort();
function serieSVG(L,ancho){const n=L.length,m=0.08,g=0.06,bw=1,W=n*bw+(n-1)*g+2*m,H=bw+2*m,fondo=SERIE.fondo==='oscura'?'#3a3733':'#ece7dc';
  const marco=(x)=>SERIE.marco==='fino'?`<rect x="${x-0.02}" y="${m-0.02}" width="${bw+0.04}" height="${bw+0.04}" fill="#1c1b1a"/>`:SERIE.marco==='paspartu'?`<rect x="${x-0.06}" y="${m-0.06}" width="${bw+0.12}" height="${bw+0.12}" fill="#2a2724"/><rect x="${x-0.045}" y="${m-0.045}" width="${bw+0.09}" height="${bw+0.09}" fill="#fbf8f1"/>`:'';
  const ins=0.12*(SERIE.marco==='paspartu');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"${ancho?` width="${ancho}" height="${Math.round(ancho*H/W)}"`:''}><rect width="${W}" height="${H}" fill="${fondo}"/>${L.map((d,i)=>{const x=m+i*(bw+g);return marco(x)+d.svg.replace('<svg ',`<svg x="${x+ins/2}" y="${m+ins/2}" width="${bw-ins}" height="${bw-ins}" preserveAspectRatio="xMidYMid slice" `);}).join('')}</svg>`;}
function pintarSerie(){const T=serieDibujos(),L=SERIE.sel.map(k=>T.find(x=>x.k===k)).filter(Boolean);
  $('serie-lista').querySelectorAll('input').forEach(c=>{c.checked=SERIE.sel.includes(c.value);c.disabled=!c.checked&&SERIE.sel.length>=3;});
  ['serie-marco','serie-fondo'].forEach(id=>$(id).querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===SERIE[id==='serie-marco'?'marco':'fondo']))));
  $('serie-vista').innerHTML=L.length?serieSVG(L):`<p class="muted">${tr('Elige dos o tres dibujos.','Choose two or three drawings.')}</p>`;
  $('serie-vista').setAttribute('aria-label',L.length?tr('Tu serie: ','Your series: ')+L.map(x=>x.nombre).join(', '):tr('Sin dibujos elegidos','No drawings chosen'));
  const P=L.map(x=>colsDe(x.svg).join(','));$('serie-pal').textContent=L.length<2?'':new Set(P).size===1?tr('✓ Las paletas son iguales: la serie se ve de un mismo juego.','✓ The palettes match: the series looks like one set.'):tr('Las paletas no son iguales. Para una serie, en Pintar elige la misma paleta en todos (o colores que se repitan).','The palettes differ. For a series, choose the same palette in Paint for all of them.');
  $('serie-png').disabled=L.length<2;}
function abrirSerie(){const d=$('dlg-serie'),T=serieDibujos();if(!SERIE.sel.length)SERIE.sel=T.slice(0,Math.min(3,T.length)).map(x=>x.k);
  $('serie-t').textContent=tr('Hacer una serie','Make a series');$('serie-l').textContent=tr('Tus dibujos (dos o tres)','Your drawings (two or three)');
  $('serie-lista').innerHTML=T.map(x=>`<label class="serie-op"><input type="checkbox" value="${esc0(x.k)}"><span class="serie-mini" aria-hidden="true">${x.svg}</span><span>${esc0(x.nombre)}</span></label>`).join('');
  $('serie-m-l').textContent=tr('Marco','Frame');$('serie-marco').innerHTML=[['fino',tr('Marco fino','Thin frame')],['paspartu',tr('Con paspartú','With mat')],['sin',tr('Sin marco','No frame')]].map(([k,t])=>`<button type="button" data-v="${k}">${t}</button>`).join('');
  $('serie-f-l').textContent=tr('Pared','Wall');$('serie-fondo').innerHTML=[['clara',tr('Clara','Light')],['oscura',tr('Oscura','Dark')]].map(([k,t])=>`<button type="button" data-v="${k}">${t}</button>`).join('');
  $('serie-png').textContent=tr('Guardar imagen de la serie (PNG)','Save the series image (PNG)');
  $('serie-lista').onchange=e=>{const c=e.target;if(!c.value)return;SERIE.sel=c.checked?[...SERIE.sel,c.value].slice(0,3):SERIE.sel.filter(k=>k!==c.value);pintarSerie();};
  $('serie-marco').onclick=e=>{const b=e.target.closest('[data-v]');if(b){SERIE.marco=b.dataset.v;pintarSerie();}};
  $('serie-fondo').onclick=e=>{const b=e.target.closest('[data-v]');if(b){SERIE.fondo=b.dataset.v;pintarSerie();}};
  $('serie-png').onclick=()=>{const T2=serieDibujos(),L=SERIE.sel.map(k=>T2.find(x=>x.k===k)).filter(Boolean);if(L.length<2)return;
    const svg=serieSVG(L,3000),img=new Image(),url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
    img.onload=()=>{const c=document.createElement('canvas');c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);URL.revokeObjectURL(url);
      c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='serie-'+L.map(x=>x.k.split('|')[1]).join('-')+'.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);},'image/png');};
    img.src=url;};
  const cerrar=()=>{d.hidden=true;$('serie-abrir').focus();};$('serie-x').onclick=cerrar;d.onclick=e=>{if(e.target===d)cerrar();};d.onkeydown=e=>{if(e.key==='Escape')cerrar();};
  d.hidden=false;pintarSerie();$('serie-x').focus();}
function etMis(t,c,p,mas){return `<small class="mis-et">${[[t,tr('Trazar','Draw')],[c,tr('Pintar','Paint')],[p,tr('En papel','On paper')]].map(([h,n])=>`<span class="${h?'h':''}"><i aria-hidden="true">${h?'✓':'○'}</i> ${n}<span class="sr-only"> (${h?tr('hecho','done'):tr('pendiente','to do')})</span></span>`).join('')}${mas?`<span class="h mis-mas">${mas}</span>`:''}</small>`;}
const VACIO_MIS='<svg class="vacio-dib" viewBox="-60 -60 120 120" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-linejoin="round"><circle r="50" stroke-width="1" stroke-dasharray="3 4"/><path d="M-50 0H50M0-50V50M-35.4-35.4L35.4 35.4M-35.4 35.4L35.4-35.4" stroke-width=".8" stroke-dasharray="2 4"/><path d="M0-50L35.4-35.4L50 0L35.4 35.4L0 50L-35.4 35.4L-50 0L-35.4-35.4Z" stroke-width="1"/><path d="M0-50L14.6-35.4H35.4V-14.6L50 0L35.4 14.6V35.4H14.6L0 50L-14.6 35.4H-35.4V14.6L-50 0L-35.4-14.6V-35.4H-14.6Z" stroke-width="2.6"/></svg>';
function mis(){try{MINIS_MIS=JSON.parse(localStorage.getItem('mosaicos-minis-v1')||'{}')||{};}catch(e){MINIS_MIS={};}mostrar('mis');setTimeout(fotosMis,0);quieroMis();cab(tr('Mis dibujos','My drawings'),tr('Guardados en este dispositivo','Saved on this device'),null,'');$('casa').hidden=true;document.querySelector('.cab-top').classList.remove('en-inicio');/* 5.5 · los cuatro apartados de la barra de abajo, con la misma cabecera: sin «‹ Inicio» ni casa (Colecciones está abajo) */const L=misDibujos();
  {const S=calcSeguir(),sm=$('seguir-mis');if(sm){sm.hidden=!S.html;if(S.html){sm.innerHTML=S.html;sm.href=S.href;}}}
  diarioMis();serieMis();
  let E={};try{E=JSON.parse(localStorage.getItem('laceria-estado-v2')||'{}').p||{};}catch(e){}
  $('lista-mis').innerHTML=L.length?'<ul class="lista-c">'+L.map(x=>{
    if(x.otra){const o=x.otra,col=NOM_COL[o.pag],mi=MINIS_MIS[o.pag+'|'+o.id];return `<li><a href="${o.pag}#e/${encodeURIComponent(o.id)}/${o.sig||(o.col?'colorear':'trazar')}">${mi?`<span class="mis-ic mis-tuya">${mi}</span>`:`<img src="${ICO_COL[o.pag]}" alt="" width="48" height="48" class="mis-ic">`}<span>${esc0(o.nombre)} <span class="mis-col">· ${col}</span></span>${Array.isArray(o.et)?progMis(o):etMis(o.traz,o.col,o.pap)}${o.ver>1?`<small class="mis-et"><span class="h mis-mas">${tr(`${o.ver} versiones`,`${o.ver} versions`)}</span></small>`:''}</a><button type="button" class="mis-x" data-pag="${esc0(o.pag)}" data-id="${esc0(o.id)}" data-nom="${esc0(o.nombre)}" aria-label="${tr('Borrar','Delete')}: ${esc0(o.nombre)}">✕</button></li>`;}
    const g=E[x.p.id],d=datos(x.p),w=x.p.vistas.mod[2],[a,b]=recorteMini(x.p,w),pal=Object.values(x.p.paletas)[0];
    const sv=renderLazo(d,{x0:a,y0:b,w,h:w,cols:g&&g.cols||pal.cols,over:{},ribbon:g&&g.ribbon||pal.ribbon,outline:g&&g.outline||pal.outline,rw:g&&g.rw||x.p.rw,ow:x.p.ow,interlace:false}).replace('width="100%"','aria-hidden="true" focusable="false"');
    return `<li><a href="#a/${x.p.id}/${x.col?'colorear':'trazado'}">${sv}<span>${x.p.nombre}</span>${etMis(!!(HECHO.d[x.p.id]||{}).t,x.col,x.pap)}</a></li>`;}).join('')+'</ul>'
    :`<div class="vacio">${VACIO_MIS}<p>${tr('Todavía no has trazado ni coloreado ningún dibujo. Empieza por un alicatado o por «Aprender a trazar».','You have not drawn or colored anything yet. Start with a tile pattern or with “Learn to draw”.')}</p><p><a class="btn-pill vacio-a" href="#recorrido">${tr('Recorrido para empezar','A path to get started')}</a></p></div>`;}
// 3.10: lo fijo arriba es la cabecera (--alto-cab) y, en el ordenador, también las etapas: --alto-tabs es la suma (debajo se fija el dibujo)
window.altoFijo=()=>{const R=document.documentElement,c=document.getElementById('cab'),b=document.getElementById('barra-etapas');
  const cab=c?c.offsetHeight:0,tabs=b&&!b.hidden&&b.offsetParent!==null&&getComputedStyle(b).position==='sticky'?b.offsetHeight:0;
  R.style.setProperty('--alto-cab',cab+'px');R.style.setProperty('--alto-tabs',(cab+tabs)+'px');return cab+tabs;};
addEventListener('resize',altoFijo);addEventListener('hashchange',()=>setTimeout(altoFijo,50));setTimeout(altoFijo,300);altoFijo();
// ---- Medidas en el papel para Trazar (v2.9; 3.18: las de «1 · Tu papel», en alicatados.html)
// Figura de partida de cada alicatado, en unidades del libro: [texto, texto en inglés, medida]. La primera es la principal.
// 5.0: BASE está en js/medidas-libro.js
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
// 8.1 · Si se llegó desde un dibujo («Más» › Glosario, que deja apuntado a dónde volver), el botón dice «‹ Volver a …» y cerrar el glosario lleva de vuelta
let GLO_VUELVE=null;const GLO_LISTO=$('glo-cerrar').textContent;
function gloVuelve(){GLO_VUELVE=null;try{const v=JSON.parse(sessionStorage.getItem('mosaicos-vuelve')||'null');sessionStorage.removeItem('mosaicos-vuelve');
  if(v&&typeof v.h==='string'&&/^(alicatados|estrellas|rosetas)\.html#e\/[\w-]+\/\w+$/.test(v.h))GLO_VUELVE={h:v.h,n:String(v.n||'').slice(0,60)};}catch(e){}
  $('glo-cerrar').textContent=GLO_VUELVE?'‹ '+tr('Volver a ','Back to ')+(GLO_VUELVE.n||tr('tu dibujo','your drawing')):GLO_LISTO;}
['glo-x','glo-cerrar'].forEach(id=>$(id).onclick=()=>{if(GLO_VUELVE){const u=GLO_VUELVE.h;GLO_VUELVE=null;location.href=u;return;}window.cerrarDlg('dlg-glosario');});
// ---- Rutas
function ruta(){if (/^#lugares(?:\?|$)/.test(location.hash)) return lugares();
  let h=decodeURIComponent(location.hash.slice(1));
  const q=new URLSearchParams(location.search).get('patron');
  if(!h&&q&&PATS[q]){location.replace('#a/'+q+'/trazado');return;}
  if(h==='trazado'||h==='colorear'){location.replace('#a/'+PAT.id+'/'+h);return;}
  if(!h||h==='inicio')return inicio();
  if(h==='glosario'){inicio();gloVuelve();setTimeout(abrirGlo,60);return;} // 3.5: enlace al glosario desde Estrellas y Rosetas
  if(h==='aprende')return aprende();if(h==='herramientas')return herramientas();
  if(h==='aprender')return aprender();if(h==='alicatados')return alicatados('alcazar');if(h==='alhambra')return alicatados('alhambra');if(h==='mis')return mis();if(h==='utilidades')return utilidades();if(h==='cricut')return cricut();if(h==='recorrido')return recorrido();if(h==='familias')return familias();if(h==='buscar')return buscar();if(h==='saber')return saber();if(h==='matematicas')return matematicas();
  let m=h.match(/^c\/([\w-]+)$/);if(m)return construccion(m[1]);
  m=h.match(/^a\/([\w-]+)(?:\/(\w+))?$/);if(m)return alicatado(m[1],m[2]||entradaAlic(m[1]));
  inicio();}
const pantalla=()=>location.hash.startsWith('#lugares?')?'lugares':decodeURIComponent(location.hash.slice(1)).replace(/^(a\/[\w-]+)\/\w+$/,'$1')||'inicio';let PANT=pantalla();
addEventListener('hashchange',()=>{document.querySelectorAll('.dlg:not([hidden])').forEach(d=>window.cerrarDlg&&window.cerrarDlg(d.id));ruta();scrollTo(0,0);
  const n=pantalla();if(n!==PANT){PANT=n;const t=$('titulo');t.tabIndex=-1;try{t.focus({preventScroll:true});}catch(e){t.focus();}}});
ruta();
})();
