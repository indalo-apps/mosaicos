// Las pruebas en el navegador del motor común (Teselar, Colorear del mosaico, En papel…) con los alicatados que ya pasan por el adaptador (prueba: el Zaguán).html.
// Uso: node pruebas/con-servidor.js pruebas/alicatados/motor.js
process.env.COLECCION = 'alicatados';
require('../rosetas/navegador.js');
