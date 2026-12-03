// ---------- v2.15: usabilidad en el móvil (3.18: solo Trazar; Colorear ya está en alicatados.html) ----------
// · Mide lo que se queda fijo arriba (pestañas y dibujo) para que no tape el foco (scroll-padding-top: --fijo).
// · Al cambiar de paso en Trazar, si el texto del paso ha quedado bajo el dibujo, la pantalla baja o sube hasta él.
(function(){
const $=id=>document.getElementById(id),raiz=document.documentElement;
const MQ=matchMedia('(max-width:760px)');
const tabsVis=()=>{const b=$('barra-etapas');return b&&!b.hidden&&b.offsetParent!==null;};
const enTrazar=()=>{const t=$('tab-trazado');return t&&t.classList.contains('show');};
function medir(){
  const tabs=window.altoFijo?altoFijo():(tabsVis()?$('barra-etapas').offsetHeight:0);
  let fijo=tabs;
  if(tabsVis()&&enTrazar()&&MQ.matches){const st=document.querySelector('#tab-trazado .stage');if(st)fijo+=st.offsetHeight;}
  raiz.style.setProperty('--fijo',(fijo?fijo+8:0)+'px');}
// Trazar: que se vea el texto del paso nuevo
window.verPaso=()=>{if(!MQ.matches)return;requestAnimationFrame(()=>{const st=document.querySelector('#tab-trazado .stage'),c=$('dots-tit')||$('stepn')&&$('stepn').closest('.card');if(!st||!c||!c.offsetParent)return; /* 3.17: desde el rótulo de los pasos, que no queden bajo el dibujo */
  const a=st.getBoundingClientRect().bottom+8,r=c.getBoundingClientRect();if(r.top<a||r.top>innerHeight-120)scrollBy(0,r.top-a);});};
const todo=()=>medir();
const ro=new ResizeObserver(todo);
['barra-etapas','tab-trazado'].forEach(id=>{const e=$(id);if(e)ro.observe(e);});
document.querySelectorAll('.stage').forEach(e=>ro.observe(e));
MQ.addEventListener('change',todo);addEventListener('resize',todo);addEventListener('hashchange',()=>setTimeout(todo,60));
setTimeout(todo,300);
})();
