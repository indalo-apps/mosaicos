// 3.16 · Miniaturas de Estrellas y Rosetas para «Por familias» y el mapa (index.html), sacadas de los dibujos de cada página.
// Uso: node herramientas/miniaturas.js  (necesita playwright; escribe miniaturas/<página>-<id>.png, 128 × 128 px (3.51: se dibujan a 96 px para que la tinta no salga gruesa);
// después se pasan a .webp con: python3 -c "from PIL import Image;import glob,os;[(Image.open(f).convert('RGB').crop((0,0,192,192)).resize((128,128),Image.LANCZOS).save(f[:-4]+'.webp','WEBP',quality=82,method=6),os.remove(f)) for f in glob.glob('miniaturas/*.png')]")
// Si cambia un patrón o su paleta de partida, hay que volver a ejecutarlo.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..'), SAL = path.join(RAIZ, 'miniaturas');
const TIPOS = { '.html': 'text/html', '.css': 'text/css', '.webp': 'image/webp', '.js': 'application/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
  fs.readFile(path.join(RAIZ, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
(async () => {
  await new Promise(ok => srv.listen(0, ok)); const URL0 = 'http://localhost:' + srv.address().port + '/';
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const ctx = await b.newContext({ viewport: { width: 800, height: 1000 }, deviceScaleFactor: 2, locale: 'es-ES', colorScheme: 'light' });
  fs.mkdirSync(SAL, { recursive: true }); let n = 0;
  for (const pag of ['estrellas', 'rosetas']) {
    const p = await ctx.newPage(); await p.goto(URL0 + pag + '.html#inicio'); await p.waitForTimeout(1500);
    const libros = await p.$$eval('[data-libro]', L => L.map(x => x.dataset.libro)).catch(() => []);
    for (const lb of (libros.length ? [...new Set(libros)] : [null])) {
      if (lb) { await p.click(`[data-libro="${lb}"]`); await p.waitForTimeout(1500); }
      // 4.4: las miniaturas salen pintadas: se espera a que estén todas rellenas
      await p.waitForFunction(() => !document.querySelector('.tarjeta svg[data-mini]'), null, { timeout: 30000 }).catch(() => { });
      const ids = await p.$$eval('a.tarjeta[href*="#e/"]', L => L.map(a => a.getAttribute('href').match(/#e\/([\w-]+)/)[1]));
      for (const id of ids) {
        const el = await p.$(`a.tarjeta[href^="#e/${id}/"] svg.dib, a.tarjeta[href="#e/${id}"] svg.dib`); if (!el) continue;
        await el.evaluate(s => { s.style.width = '96px'; s.style.height = '96px'; s.style.borderRadius = '0'; s.style.border = '0'; });
        await p.waitForTimeout(30);
        await el.screenshot({ path: path.join(SAL, `${pag}-${id}.png`), omitBackground: true }); n++;
      }
    }
    await p.close();
  }
  console.log(`miniaturas: ${n}`); await b.close(); srv.close();
})();
