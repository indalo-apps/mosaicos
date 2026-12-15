// La geometría de lacería de un alicatado (las piezas y cintas de una zona), como datos() en index.html
function datos(p) { if (!p.D) { p.prep = MOTOR.preparar(p); const mx = p.W * 0.1, my = p.H * 0.1; p.D = MOTOR.zona(p, p.prep, -mx, -my, 4 * p.W + mx, 3 * p.H + my); } return p.D; }
return { PATS, PATRONES, renderLazo, comprobaciones, MEDPASO, BASE, datos };
})();
