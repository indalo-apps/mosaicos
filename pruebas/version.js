// 4.7 · La versión sale igual en todos los sitios y con sus Novedades (la 4.3 se publicó sin ellas).
// Comprueba: CACHE de sw.js = app-version de las cuatro plantillas y de las cuatro páginas construidas,
// y esa versión es la primera de las Novedades, en castellano y en inglés (src/js/novedades.js y comun/novedades.js).
// Uso: node pruebas/version.js
const fs = require('fs'), path = require('path'), R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let mal = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) mal++; };
const v = (R('sw.js').match(/const CACHE = "mosaicos-([^"]+)";/) || [])[1];
ok(!!v, `sw.js: CACHE = mosaicos-${v}`);
for (const f of ['src/plantilla.html', 'src/alicatados/plantilla.html', 'src/estrellas/plantilla.html', 'src/rosetas/plantilla.html', 'index.html', 'alicatados.html', 'estrellas.html', 'rosetas.html'])
  ok((R(f).match(/<meta name="app-version" content="([^"]*)">/) || [])[1] === v, `${f}: app-version ${v}`);
for (const f of ['src/js/novedades.js', 'comun/novedades.js']) {
  const t = R(f);
  for (const L of ['NOVEDADES_ES', 'NOVEDADES_EN']) {
    const m = t.match(new RegExp(L + '\\s*=\\s*\\[\\s*\\["([^"]+)"'));
    ok(m && m[1] === v, `${f}: la primera de ${L} es la ${v}` + (m && m[1] !== v ? ` (es la ${m[1]})` : ''));
  }
}
process.exit(mal ? 1 : 0);
