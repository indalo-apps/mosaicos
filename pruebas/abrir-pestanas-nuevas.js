// 3.54 · Tu papel, Trazar y Teselar van en pestañas. Las pruebas que miran o pulsan lo de dentro de esas tres etapas llaman a
//   require('./abrir-pestanas-nuevas')(chromium)
// y en ellas (solo en ellas: Pintar, Calcar y Obra siguen como son) todas las pestañas se ven a la vez. Las pruebas de las
// pestañas en sí (pruebas/pestanas-etapas.js) no lo usan.
module.exports = function (chromium) {
  const guion = () => {
    const abrir = () => { if (/\/(proyecto|trazar|teselar)$/.test(location.hash)) document.querySelectorAll('.pp-panel[hidden]').forEach(d => { d.hidden = false; }); };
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
