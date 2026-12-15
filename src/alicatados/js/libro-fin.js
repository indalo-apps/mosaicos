// La geometría de lacería de un alicatado (las piezas y cintas de una zona), como datos() en index.html
function datos(p) { if (!p.D) { p.prep = MOTOR.preparar(p); const mx = p.W * 0.1, my = p.H * 0.1; p.D = MOTOR.zona(p, p.prep, -mx, -my, 4 * p.W + mx, 3 * p.H + my); } return p.D; }
// El Lazo de 8 no usa dibujarPaso: sus pasos (STEPS) y su dibujo (layers) son los de index.html
PATS.lazo8.pasos = LAZO8_PASOS.STEPS;
// 5.2 · index.html también usa este archivo (antes llevaba dentro una copia de todo, unos 320 KB): por eso salen todos sus nombres
return { PATS, PATRONES, renderLazo, comprobaciones, MEDPASO, BASE, datos, D_LAZO, layers: LAZO8_PASOS.layers,
  MOTOR, VIEWS, NAMES, PRESETS, BRUSH, BRUSH_N, MONU, monu, LIBRO_EN, PAL_EN, PAT_EN, palNombre, COMPROBAR, COMPROBAR_B, proporcionPiezas, LAZO8_PASOS };
})();
