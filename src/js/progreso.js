// ---------- Progreso de cada alicatado (v2.17) ----------
// Tres marcas por alicatado: trazado completo (se llegó al último paso), coloreado (los colores no son los de partida)
// y dibujado en papel (lo marca quien dibuja). Siempre con icono y texto, nunca solo con color.
const HECHO={k:'mosaicos-hecho-v1',d:{},
  leer(){try{const g=JSON.parse(localStorage.getItem(this.k)||'{}');if(g&&typeof g==='object')this.d=g;}catch(e){}},
  marca(id,q,v=true){this.leer();const e=this.d[id]||(this.d[id]={});if(!!e[q]===!!v)return;if(v)e[q]=1;else delete e[q];try{localStorage.setItem(this.k,JSON.stringify(this.d))}catch(err){}}};
HECHO.leer();
function pintadoPat(p,g){if(!g)return false;const f=fresh(p);
  return Object.keys(g.over||{}).length>0||JSON.stringify(g.cols||f.cols)!==JSON.stringify(f.cols)||(g.ribbon||f.ribbon)!==f.ribbon||(g.outline||f.outline)!==f.outline;}
function hechoDe(p){const h=HECHO.d[p.id]||{};return {t:!!h.t,c:pintadoPat(p,p===PAT?st:ESTADO.p[p.id]),p:!!h.p};}
function textosHecho(p){const e=hechoDe(p),L=[];if(e.t)L.push(tr('Trazado completo','All steps done'));if(e.c)L.push(tr('Coloreado','Colored'));if(e.p)L.push(tr('Dibujado en papel','Drawn on paper'));return L;}
function chipsHecho(p){const L=textosHecho(p);return L.length?`<span class="pat-hecho">${L.map(t=>`<span>${icono('hecho')}${t}</span>`).join('')}</span>`:'';}
// Las dos casillas «Ya lo he dibujado en papel» (último paso de Trazar y tarjeta «En papel») van siempre a la par
function pintarHecho(ultimo){const on=!!(HECHO.d[PAT.id]||{}).p;
  for(const id of ['tz-hecho','pp-hecho']){const c=document.getElementById(id);if(c)c.checked=on;}
  const f=document.getElementById('tz-hecho-fila');if(f&&ultimo!==undefined)f.hidden=!ultimo;}
for(const id of ['tz-hecho','pp-hecho']){const c=document.getElementById(id);if(c)c.addEventListener('change',()=>{HECHO.marca(PAT.id,'p',c.checked);pintarHecho();});}
addEventListener('hashchange',()=>setTimeout(()=>pintarHecho(),0));
// 3.35 · Etapas ya hechas: ✓ en lugar del número (como en las demás etapas, que viven en alicatados.html y guardan en «alicatados-v1»)
function marcarEtapas(){if(typeof PAT==='undefined'||!PAT)return;let q={};try{q=((JSON.parse(localStorage.getItem('alicatados-v1')||'{}')||{}).p||{})[PAT.id]||{};}catch(e){}
  const h=HECHO.d[PAT.id]||{},H={proyecto:!!(q.tam||q.radioMos||q.plan),trazado:!!h.t||!!q.trazada,imprimir:!!h.p||!!q.enPapel,colorear:hechoDe(PAT).c||(!!(q.colores&&Object.keys(q.colores).length)&&JSON.stringify(q.colores)!==q.colorAuto)};
  document.querySelectorAll('#barra-etapas [data-tab]').forEach((b,i)=>{const on=!!H[b.dataset.tab],n=b.querySelector('span');b.classList.toggle('hecha',on);if(n){n.textContent=on?'✓':String(i+1);n.setAttribute('aria-hidden','true');}
    let sr=b.querySelector('.sr');if(on&&!sr){sr=document.createElement('span');sr.className='sr';sr.textContent=' ('+tr('hecha','done')+')';b.appendChild(sr);}else if(!on&&sr)sr.remove();});}
// 3.79 · «Empezar de cero» en Trazar, bajo las etapas (en las demás etapas lo pone el motor común): deja este alicatado como la primera vez
// (papel, trazado, colores, trazos a mano y pasos). Dos toques para confirmar. Lo anterior se guarda en esta sesión y, al llegar a «Tu papel»,
// sale «Deshacer» (lo recoge alicatados.html). No toca los demás dibujos, las fotos ni la mesa de luz.
const CERO={armado:0,reloj:null,
  claves(id){const k=['laceria-estado-v2','laceria-practica-v1','mosaicos-hecho-v1','mosaicos-papel-trazar','laceria-paso-'+id+'-B',id==='lazo8'?'laceria-paso':'laceria-paso-'+id];if(id==='lazo8')k.push('laceria-estado-v1');return k;},
  quitar(k,fn){try{const v=JSON.parse(localStorage.getItem(k)||'null');if(v&&typeof v==='object'){fn(v);localStorage.setItem(k,JSON.stringify(v));}}catch(e){}},
  borrar(){const id=PAT.id,previo={id,p:null,ls:{}};
    let est={};try{est=JSON.parse(localStorage.getItem('alicatados-v1')||'{}')||{};}catch(e){}
    if(est.p&&est.p[id])previo.p=JSON.stringify(est.p[id]);
    for(const k of this.claves(id)){try{previo.ls[k]=localStorage.getItem(k);}catch(e){previo.ls[k]=null;}}
    try{sessionStorage.setItem('mosaicos-cero-previo',JSON.stringify(previo));}catch(e){}
    this.quitar('mosaicos-papel-trazar',v=>{delete v[id];});
    this.quitar('laceria-estado-v2',v=>{if(v.p)delete v.p[id];});
    this.quitar('laceria-practica-v1',v=>{delete v[id];delete v[id+'-B'];});
    this.quitar('mosaicos-hecho-v1',v=>{delete v[id];});
    this.quitar('alicatados-v1',v=>{if(v.p)delete v.p[id];});
    this.claves(id).filter(k=>/^laceria-(paso|estado-v1)/.test(k)).forEach(k=>{try{localStorage.removeItem(k);}catch(e){}});
    location.replace('alicatados.html#e/'+id+'/proyecto');},
  pulsar(){const b=document.getElementById('cero-ya'),txt='↺ '+tr('Empezar de cero','Start from scratch');
    if(Date.now()-this.armado>4000){this.armado=Date.now();b.classList.add('peligro');b.textContent=tr('¿Borrarlo todo? Toca otra vez','Clear everything? Tap again');
      const m=document.getElementById('cero-msg-ya');if(m)m.textContent=tr('¿Borrarlo todo? Toca otra vez para empezar de cero.','Clear everything? Tap again to start from scratch.');
      clearTimeout(this.reloj);this.reloj=setTimeout(()=>{this.armado=0;b.classList.remove('peligro');b.textContent=txt;},4000);return;}
    clearTimeout(this.reloj);this.borrar();}};
{const b=document.getElementById('cero-ya');if(b){b.textContent='↺ '+tr('Empezar de cero','Start from scratch');b.onclick=()=>CERO.pulsar();}}
