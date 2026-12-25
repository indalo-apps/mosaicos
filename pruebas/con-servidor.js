// Arranca un servidor local de la app, ejecuta las pruebas indicadas una tras otra y lo apaga al terminar.
// Uso: node pruebas/con-servidor.js pruebas/navegador.js [otra.js …]
// 3.35 · El servidor toma un puerto libre (ya no el 8765 fijo: dos grupos de pruebas pueden correr a la vez) y se lo pasa
// a cada prueba en BASE («http://127.0.0.1:41873/») y BASE_L (lo mismo con «localhost», donde la app registra el service worker). Con PUERTO=8765 se fuerza uno. Al final sale un resumen con
// 8.0 · Las pruebas de antes de la 8.0 se pasan con las «pantallas completas» (todas las etapas y pestañas a la vista, como en la 7.3):
// a cada una se le carga antes pruebas/vista-completa.js, que pone window.MOSAICOS_VISTA = 'completa' en todas las páginas.
// Las de las pantallas sencillas (lo que ve quien abre la app) llevan «sencilla» en el nombre y no lo cargan.
// cada prueba, lo que tardó y si falló: cuenta los «✗» y también el código de salida (un error de Playwright no imprime «✗»).
const http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = process.env.APP_DIR || path.join(__dirname, '..');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.css': 'text/css' };
const srv = http.createServer((req, res) => {
  let f = decodeURIComponent(req.url.split('?')[0]); if (f.endsWith('/')) f += 'index.html';
  const p = path.join(RAIZ, path.normalize(f));
  if (!p.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); return res.end('no'); } res.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream', 'Cache-Control': /\/comun\//.test(f) ? 'max-age=600' : 'no-store' }); /* 3.42: el código común (con ?r=versión) se guarda, como en la web */ res.end(d); });
});
srv.listen(+process.env.PUERTO || 0, '127.0.0.1', async () => {
  const BASE = `http://127.0.0.1:${srv.address().port}/`, { spawn } = require('child_process'), R = [];
  for (const t of process.argv.slice(2)) {
    const t0 = Date.now(); let cruces = 0, resto = '';
    const cod = await new Promise(ok => {
      const h = spawn(process.execPath, [path.resolve(t)], { stdio: ['inherit', 'pipe', 'inherit'], env: Object.assign({}, process.env, { BASE, BASE_L: BASE.replace('127.0.0.1', 'localhost') }, /sencilla/.test(path.basename(t)) ? {} : { NODE_OPTIONS: ((process.env.NODE_OPTIONS || '') + ' --require ' + JSON.stringify(path.join(__dirname, 'vista-completa.js'))).trim() }) });
      h.stdout.on('data', d => { process.stdout.write(d); const L = (resto + d).split('\n'); resto = L.pop(); cruces += L.filter(l => l.includes('✗')).length; });
      h.on('exit', (c, s) => ok(c == null ? 'señal ' + s : c));
    });
    if (resto.includes('✗')) cruces++;
    R.push({ t: path.relative(RAIZ, path.resolve(t)), cod, cruces, s: Math.round((Date.now() - t0) / 1000) });
  }
  srv.close();
  const mal = R.filter(r => r.cod !== 0 || r.cruces);
  if (R.length) {
    console.log('\n── Resumen ──');
    for (const r of R) console.log(`${r.cod !== 0 || r.cruces ? '✗' : '✓'} ${r.t} · ${r.s} s` + (r.cruces ? ` · ${r.cruces} con ✗` : '') + (r.cod !== 0 ? ` · código de salida ${r.cod}` + (r.cruces ? '' : ' (error sin «✗»: mira arriba)') : ''));
    console.log(mal.length ? `${mal.length} de ${R.length} con fallos` : `Las ${R.length} bien`);
  }
  process.exit(mal.length ? 1 : 0);
});
