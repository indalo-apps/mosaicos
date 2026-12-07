// Casos de fallo de la copia: no dar por buena una copia incompleta ni destruir datos al restaurar.
const assert = require('assert'), fs = require('fs'), vm = require('vm');
const texto = fs.readFileSync('src/js/copia.js', 'utf8').split('// 3.42 · Aviso en la portada')[0];
let datos = new Map([['mosaicos-dibujo', 'anterior']]), fotos = [], falloLista = false, falloFotos = false;
const localStorage = { get length() { return datos.size; }, key: i => [...datos.keys()][i], getItem: k => datos.get(k) ?? null, setItem: (k,v) => datos.set(k,v), removeItem: k => datos.delete(k) };
const FOTOS = { lista: async (_, estricta) => { if (falloLista && estricta) throw Error('lectura'); return fotos; }, sustituir: async f => { if (falloFotos) throw Error('escritura'); fotos = f; } };
const ctx = { localStorage, FOTOS, Blob, Uint8Array, atob, document: { querySelector: () => null }, Date, console };
vm.createContext(ctx); vm.runInContext(texto + '\nthis.C = COPIA;', ctx);
(async () => {
  falloLista = true; await assert.rejects(ctx.C.hacer()); falloLista = false;
  const copia = { app: 'mosaicos', datos: {'mosaicos-dibujo': 'nuevo'}, fotos: [] };
  falloFotos = true; await assert.rejects(ctx.C.poner(copia)); assert.equal(datos.get('mosaicos-dibujo'), 'anterior');
  falloFotos = false; fotos = [{k:'vieja'}]; await ctx.C.poner(copia); assert.equal(datos.get('mosaicos-dibujo'), 'nuevo'); assert.equal(fotos.length, 0);
  await assert.rejects(ctx.C.leer({text: async () => JSON.stringify({...copia, fotos: [{k:'x',img:'data:image/png;base64,AA=='}]})}));
  console.log('✓ Copia: fallos visibles, restauración reversible y sustitución de fotos');
})().catch(e => { console.error(e); process.exitCode = 1; });
