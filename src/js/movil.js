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
// Dejar el título a la vista entre el dibujo fijo y el aviso de instalación.
// Con poco espacio damos prioridad al título frente a la fila numerada.
window.verPaso=()=>{
  if(!MQ.matches)return;
  requestAnimationFrame(()=>{
    const dibujo=document.querySelector('#tab-trazado .stage'),fila=$('dots'),titulo=$('steph'),aviso=$('ik-banner');
    if(!dibujo||!fila||!fila.offsetParent||!titulo)return;
    const arriba=dibujo.getBoundingClientRect().bottom+8;
    const abajo=(aviso&&aviso.getClientRects().length?aviso.getBoundingClientRect().top:innerHeight)-8;
    const inicio=fila.getBoundingClientRect().top,fin=titulo.getBoundingClientRect().bottom;
    const ajuste=Math.max(inicio-arriba,fin-abajo);
    if(inicio<arriba||fin>abajo)scrollBy(0,ajuste);
  });
};
const todo=()=>medir();
const ro=new ResizeObserver(todo);
['barra-etapas','tab-trazado'].forEach(id=>{const e=$(id);if(e)ro.observe(e);});
document.querySelectorAll('.stage').forEach(e=>ro.observe(e));
MQ.addEventListener('change',todo);addEventListener('resize',todo);addEventListener('hashchange',()=>setTimeout(todo,60));
setTimeout(todo,300);
})();
