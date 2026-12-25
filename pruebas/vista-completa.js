// 8.0 · Lo carga pruebas/con-servidor.js (node --require) antes de cada prueba que no lleve «sencilla» en el nombre.
// Hace que todas las páginas que abra Playwright se vean con las «pantallas completas» (las seis etapas y sus pestañas, como
// hasta la 7.3), que es con lo que se escribieron esas pruebas: comprueban que cada función sigue donde estaba.
// Las pantallas sencillas (lo normal desde la 8.0) no quitan nada: solo cambian lo que se ve; las prueba pruebas/sencilla-80.js.
const { chromium } = require('playwright');
const guion = () => { window.MOSAICOS_VISTA = 'completa'; };
const conGuion = c => { if (c && c.addInitScript) return c.addInitScript(guion).then(() => c); return c; };
const envolver = b => {
  const nc = b.newContext.bind(b), np = b.newPage.bind(b);
  b.newContext = async (...x) => conGuion(await nc(...x));
  b.newPage = async (...x) => conGuion(await np(...x));
  return b;
};
const lanzar = chromium.launch.bind(chromium);
chromium.launch = async (...a) => envolver(await lanzar(...a));
if (chromium.launchPersistentContext) { const lp = chromium.launchPersistentContext.bind(chromium); chromium.launchPersistentContext = async (...a) => conGuion(await lp(...a)); }
