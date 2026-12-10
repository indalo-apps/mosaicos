/* ===== Kit de dibujo · PDF vectorial sin librerías (funciona sin conexión) =====
   PDFS.pagina(anchoCm, altoCm) devuelve un lienzo con linea(), circulo(), texto(), nuevaPagina(), recortar() y blob(). Unidades en cm, origen arriba a la izquierda. */
const PDFS = (function () {
  const PT = 72 / 2.54;
  // Varias páginas del mismo tamaño (nuevaPagina) y un desplazamiento y un recorte (para trocear en hojas A4)
  function pagina(wcm, hcm) {
    const paginas = [], W = wcm * PT, H = hcm * PT;
    let ops = [], ox = 0, oy = 0;
    const X = x => ((x + ox) * PT).toFixed(2), Y = y => (H - (y + oy) * PT).toFixed(2);
    let gris = -1, ancho = -1, tr = null;
    const estilo = (g, w, rayas) => {
      if (g !== gris) { ops.push(`${g} G`); gris = g; }
      if (w !== ancho) { ops.push(`${(w * PT / 10).toFixed(2)} w`); ancho = w; }
      const t = rayas ? `[${rayas.map(v => (v * PT / 10).toFixed(1)).join(' ')}] 0 d` : '[] 0 d';
      if (t !== tr) { ops.push(t); tr = t; }
    };
    return {
      nuevaPagina() { paginas.push(ops); ops = []; gris = -1; ancho = -1; tr = null; },
      // Todo lo que se dibuje después va desplazado (dx, dy) cm y recortado al rectángulo (x, y, w, h) de la página
      recortar(x, y, w, h, dx, dy) { ops.push(`q ${(x * PT).toFixed(2)} ${(H - (y + h) * PT).toFixed(2)} ${(w * PT).toFixed(2)} ${(h * PT).toFixed(2)} re W n`); ox = dx; oy = dy; },
      finRecorte() { ops.push('Q'); ox = 0; oy = 0; gris = -1; ancho = -1; tr = null; },
      // g: gris de 0 (negro) a 1 (blanco); w: grosor en mm
      linea(x1, y1, x2, y2, g = 0, w = 0.25, rayas) { estilo(g, w, rayas); ops.push(`${X(x1)} ${Y(y1)} m ${X(x2)} ${Y(y2)} l S`); },
      trazo(pts, g, w) {
        estilo(g, w);
        ops.push('q 1 j ' + pts.map((p, i) => `${X(p.x)} ${Y(p.y)} ${i ? 'l' : 'm'}`).join(' ') + ' S Q');
      },
      conRecorte(pts, dibujar) {
        ops.push('q ' + pts.map((p, i) => `${X(p.x)} ${Y(p.y)} ${i ? 'l' : 'm'}`).join(' ') + ' h W n');
        dibujar();
        ops.push('Q');
        gris = -1; ancho = -1; tr = null;
      },
      circulo(cx, cy, r, g = 0, w = 0.25, rayas) {
        estilo(g, w, rayas); const k = 0.5523 * r;
        ops.push(`${X(cx + r)} ${Y(cy)} m ` +
          `${X(cx + r)} ${Y(cy + k)} ${X(cx + k)} ${Y(cy + r)} ${X(cx)} ${Y(cy + r)} c ` +
          `${X(cx - k)} ${Y(cy + r)} ${X(cx - r)} ${Y(cy + k)} ${X(cx - r)} ${Y(cy)} c ` +
          `${X(cx - r)} ${Y(cy - k)} ${X(cx - k)} ${Y(cy - r)} ${X(cx)} ${Y(cy - r)} c ` +
          `${X(cx + k)} ${Y(cy - r)} ${X(cx + r)} ${Y(cy - k)} ${X(cx + r)} ${Y(cy)} c S`);
      },
      // Kit 1.5: polígono relleno de gris (0 negro, 1 blanco), sin borde; pts en cm
      relleno(pts, g) { if (pts.length < 3) return; ops.push(`${g} g ` + pts.map((q, i) => `${X(q.x)} ${Y(q.y)} ${i ? 'l' : 'm'}`).join(' ') + ' h f'); },
      // Kit 1.18: polígono relleno de un color (#rrggbb), sin borde (la muestra de la hoja de pruebas)
      rellenoColor(pts, hex) { if (pts.length < 3 || !/^#[0-9a-f]{6}$/i.test(hex || '')) return; const c = [1, 3, 5].map(i => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3)).join(' '); ops.push(`${c} rg ` + pts.map((q, i) => `${X(q.x)} ${Y(q.y)} ${i ? 'l' : 'm'}`).join(' ') + ' h f'); },
      // Texto en Helvetica (WinAnsi: vale para las letras del español)
      texto(x, y, t, pt = 9, g = 0.25, tal) {
        if (!tal && typeof INGLES !== 'undefined' && INGLES) t = INGLES.t(t);   // kit 1.6: en inglés, también el texto de los PDF; kit 1.9: «tal», lo que escribe el usuario va tal cual
        const W = { '‘': '\\221', '’': '\\222', '“': '\\223', '”': '\\224', '–': '\\226', '—': '\\227', '…': '\\205', '€': '\\200' };
        const s = Array.from(t).map(ch => { const c = ch.charCodeAt(0); if (ch === '(' || ch === ')' || ch === '\\') return '\\' + ch; if (c < 128) return ch; if (c < 256) return '\\' + c.toString(8).padStart(3, '0'); return ch === '·' ? '\\267' : W[ch] || '?'; }).join('');
        ops.push(`BT /F1 ${pt} Tf ${g} g ${X(x)} ${Y(y)} Td (${s}) Tj ET`);
      },
      blob() {
        const todas = paginas.concat([ops]), n = todas.length, objs = [
          '<< /Type /Catalog /Pages 2 0 R >>',
          `<< /Type /Pages /Kids [${todas.map((_, i) => `${4 + 2 * i} 0 R`).join(' ')}] /Count ${n} >>`,
          '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'];
        todas.forEach((o, i) => { const cont = o.join('\n'); objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W.toFixed(2)} ${H.toFixed(2)}] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + 2 * i} 0 R >>`, `<< /Length ${cont.length} >>\nstream\n${cont}\nendstream`); });
        let out = '%PDF-1.4\n', off = [];
        objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
        const xref = out.length;
        out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
        out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
        return new Blob([out], { type: 'application/pdf' });
      }
    };
  }
  // Kit 1.16: una página de wcm × hcm cm con una foto JPEG (bytes) que la llena entera, sin nada más (la obra terminada para imprimir)
  function foto(wcm, hcm, jpg) {
    let pw = 0, ph = 0;
    for (let i = 2; i + 9 < jpg.length;) {   // tamaño en px: marcador SOF (C0 a CF, menos C4, C8 y CC)
      if (jpg[i] !== 0xFF) { i++; continue; }
      const m = jpg[i + 1], L = (jpg[i + 2] << 8) | jpg[i + 3];
      if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) { ph = (jpg[i + 5] << 8) | jpg[i + 6]; pw = (jpg[i + 7] << 8) | jpg[i + 8]; break; }
      i += 2 + L;
    }
    if (!pw || !ph) throw new Error('JPEG sin tamaño');
    const W = (wcm * PT).toFixed(2), H = (hcm * PT).toFixed(2), cont = `q ${W} 0 0 ${H} 0 0 cm /Im1 Do Q`, enc = new TextEncoder(), partes = [], off = [];
    let n = 0; const poner = x => { const b = typeof x === 'string' ? enc.encode(x) : x; partes.push(b); n += b.length; };
    poner('%PDF-1.4\n%\xE2\xE3\n');
    const obj = (i, s, datos) => { off[i] = n; poner(`${i} 0 obj\n${s}`); if (datos) { poner(datos); poner('\nendstream'); } poner('\nendobj\n'); };
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im1 4 0 R >> >> /Contents 5 0 R >>`);
    obj(4, `<< /Type /XObject /Subtype /Image /Width ${pw} /Height ${ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`, jpg);
    obj(5, `<< /Length ${cont.length} >>\nstream\n`, enc.encode(cont));
    const xref = n;
    poner(`xref\n0 6\n0000000000 65535 f \n${off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(partes, { type: 'application/pdf' });
  }
  return { pagina, foto };
})();
