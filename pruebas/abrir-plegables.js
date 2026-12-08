// 3.35 · Casi todas las tarjetas secundarias de las etapas salen plegadas. Las pruebas que tocan lo de dentro llaman a
//   require('./abrir-plegables')(chromium)   (o '../abrir-plegables')
// y cada página que abran despliega sola las tarjetas (details.plegable) según aparecen. Las pruebas del propio plegado
// (pruebas/auditoria.js, pruebas/pantallas.js) y de las pestañas de Pintar (pruebas/pintar-pestanas.js) no lo usan.
module.exports = function (chromium) {
  const guion = () => {
    const abrir = () => { document.querySelectorAll('details.plegable:not([open]), details.explorar:not([open]), details.kit-afinar:not([open])').forEach(d => { d.open = true; }); document.querySelectorAll('.pp-panel[hidden]').forEach(d => { d.hidden = false; }); document.querySelectorAll('.pp-pest').forEach(d => { d.style.position = 'static'; }); };   // 3.40: y todas las pestañas de Pintar a la vista
    const ver = () => { abrir(); new MutationObserver(abrir).observe(document.documentElement, { childList: true, subtree: true }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ver); else ver();
  };
  const lanzar = chromium.launch.bind(chromium);
  chromium.launch = async (...a) => {
    const b = await lanzar(...a), nc = b.newContext.bind(b), np = b.newPage.bind(b);
    b.newContext = async (...x) => { const c = await nc(...x); await c.addInitScript(guion); return c; };
    b.newPage = async (...x) => { const p = await np(...x); await p.addInitScript(guion); return p; };
    return b;
  };
  return chromium;
};
