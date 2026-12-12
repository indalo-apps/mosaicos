/* 4.0 · ZIP sin comprimir (método «store»), para entregar varios archivos de una vez (el paquete para vender en Etsy).
   ZIP.crear([{ nombre, datos }]) → Blob application/zip. datos: texto, Uint8Array, ArrayBuffer o Blob. Nombres en UTF-8 (bit 11).
   Los PDF, PNG y SVG ya van comprimidos o son pequeños: no hace falta comprimir otra vez. */
const ZIP = (() => {
  const T = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const bytes = async d => typeof d === 'string' ? new TextEncoder().encode(d) : d instanceof Uint8Array ? d : d instanceof ArrayBuffer ? new Uint8Array(d) : new Uint8Array(await d.arrayBuffer());
  // Fecha y hora en formato DOS
  const dos = (f = new Date()) => [(f.getHours() << 11) | (f.getMinutes() << 5) | (f.getSeconds() >> 1), ((f.getFullYear() - 1980) << 9) | ((f.getMonth() + 1) << 5) | f.getDate()];
  async function crear(archivos) {
    const partes = [], central = [], [hora, dia] = dos(); let pos = 0;
    for (const a of archivos) {
      const nom = new TextEncoder().encode(a.nombre), dat = await bytes(a.datos), crc = crc32(dat);
      const L = new DataView(new ArrayBuffer(30));
      L.setUint32(0, 0x04034b50, true); L.setUint16(4, 20, true); L.setUint16(6, 0x0800, true); L.setUint16(8, 0, true);
      L.setUint16(10, hora, true); L.setUint16(12, dia, true); L.setUint32(14, crc, true); L.setUint32(18, dat.length, true); L.setUint32(22, dat.length, true);
      L.setUint16(26, nom.length, true); L.setUint16(28, 0, true);
      const C = new DataView(new ArrayBuffer(46));
      C.setUint32(0, 0x02014b50, true); C.setUint16(4, 20, true); C.setUint16(6, 20, true); C.setUint16(8, 0x0800, true); C.setUint16(10, 0, true);
      C.setUint16(12, hora, true); C.setUint16(14, dia, true); C.setUint32(16, crc, true); C.setUint32(20, dat.length, true); C.setUint32(24, dat.length, true);
      C.setUint16(28, nom.length, true); C.setUint32(42, pos, true);
      partes.push(L, nom, dat); central.push(C, nom); pos += 30 + nom.length + dat.length;
    }
    const tamC = central.reduce((s, p) => s + p.byteLength, 0), E = new DataView(new ArrayBuffer(22));
    E.setUint32(0, 0x06054b50, true); E.setUint16(8, archivos.length, true); E.setUint16(10, archivos.length, true); E.setUint32(12, tamC, true); E.setUint32(16, pos, true);
    return new Blob([...partes, ...central, E], { type: 'application/zip' });
  }
  return { crear, crc32 };
})();
if (typeof module !== 'undefined') module.exports = ZIP;
