// 7.1 · En Empezar y en Cricut, lo que se toca poco va plegado en «Ajustar» (details.aj-d). Las pruebas que pulsan lo de dentro llaman a
//   require('./abrir-ajustar')(chromium)   (o '../abrir-ajustar')
// y en cada página que abran sale desplegado. Las pruebas del propio plegado (pruebas/ayudas-71.js) no lo usan.
module.exports = function (chromium) {
  const guion = () => {
    const abrir = () => document.querySelectorAll('details.aj-d:not([open])').forEach(d => { d.open = true; });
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
