// Comprueba que los trabajos de GitHub (scripts «ci-*» de package.json) pasan exactamente las mismas pruebas que «npm test».
// Si se añade una prueba a «test» y no a ningún «ci-*» (o al revés), falla: así nada se queda sin probar al publicar.
const S = require('../package.json').scripts;
const piezas = s => new Set((s.match(/(?:pruebas|herramientas)\/[\w\/.-]+\.js(?: --ver)?/g) || []).filter(x => !/con-servidor|comprobar-reparto/.test(x)));
const todas = piezas(S.test), ci = new Map();
for (const [n, s] of Object.entries(S)) if (n.startsWith('ci-')) for (const x of piezas(s)) ci.set(x, (ci.get(x) || []).concat(n));
let mal = 0;
for (const x of todas) if (!ci.has(x)) { console.log('✗ «' + x + '» está en npm test pero en ningún trabajo ci-*'); mal++; }
for (const [x, n] of ci) { if (!todas.has(x)) { console.log('✗ «' + x + '» está en ' + n.join(', ') + ' pero no en npm test'); mal++; } else if (n.length > 1) { console.log('✗ «' + x + '» está repetida en ' + n.join(', ')); mal++; } }
console.log(mal ? 'Reparto de pruebas: ' + mal + ' problema(s)' : 'Reparto de pruebas: las ' + todas.size + ' pruebas de npm test están, una vez cada una, en los trabajos ci-*');
process.exit(mal ? 1 : 0);
