# Kit de dibujo

Código común de dibujo de Mosaicos: lo usan las colecciones Estrellas (Eric Broug) y Rosetas (Samira Mian) y, más adelante, el Alcázar y la Alhambra. Es el paso 2 del plan de la app unificada: un solo código para colorear, «En papel», la plantilla en PDF y en hojas A4, la pantalla encendida y el zoom.

**La fuente buena es `mosaicos/src/dibujo`** (desde la 3.0; antes estaba en Estrellas y Rosetas llevaba una copia). Hay una sola copia: no se edita sin sellar (la prueba `node herramientas/kit-dibujo.js --ver` falla si se toca sin sellar).

## Qué hay

| Archivo | Qué hace |
| --- | --- |
| `geometria.js` | `GEO`: puntos, rectas, circunferencias y cortes con regla y compás (también en node, para las pruebas) |
| `acuarela.js` | `CARTAS` (Van Gogh, Daniel Smith, Cotman) y `ACUARELA` (la pintura más parecida a un color; `n9`, la claridad de 1 a 9) |
| `caja.js` | `CAJA` (1.18): la marca y las pinturas que tienes, para toda la app (`mosaicos-pinturas-v1`); `enlazar(EST)` y el apartado «Mi caja de pinturas» de Ajustes (`montar`) |
| `pdf.js` | `PDFS`: PDF vectorial sin librerías, con varias páginas y recortes (hojas A4) |
| `dibujo.js` | `DIBUJO`: SVG de los pasos, guardar imagen, compartir, dibujo fijo en el móvil, pantalla encendida, zoom, «Tu papel», vista del papel, plantilla en PDF y en hojas A4 |
| `paletas.js` | `PALETAS` en grupos (históricas, de los libros, de época, sencillas, de una sola pintura) y `LINEAS` |
| `vecinas.js` | `VECINAS` (1.1): piezas vecinas, cuántos colores hacen falta, reparto sin choques y «Arreglar choques» (también en node, para las pruebas) |
| `colorear.js` | `DIBUJO.colorear(o)`: toda la etapa Colorear; «Otro color» solo si la app lo pide (`otroColor`) |
| `dibujo.css` | estilos de todo lo anterior |
| `dialogos.html` | la ventana «Otro color» (la incluyen las apps que la usan) |

En `src/estrellas/plantilla.html` y `src/rosetas/plantilla.html` (con `../dibujo/…`): `dibujo.css` después de `base.css`; `geometria.js` antes de los patrones; `acuarela.js`, `pdf.js`, `dibujo.js`, `paletas.js`, `vecinas.js` y `colorear.js` antes de `app.js`. Para colorear un mosaico, la app pasa `vecinas` (las piezas que tocan cada una, también a través del borde de la pieza); si no, se calculan por lados iguales.

## Versiones

- 1.28 (Mosaicos 7.1): al pasar muy deprisa de Pintar a otra etapa, «Comparar dos paletas» y el repintado ya no dan error (llegaban cuando sus tarjetas no estaban).
- 1.27 (Mosaicos 6.7): el zoom amplía desde el sitio bueno (un `<svg>` no tiene `offsetLeft`: el origen salía en el centro y el dibujo se iba a una esquina); al deslizar hacia abajo, el dibujo pegado arriba se encoge (`.encogido`) y vuelve al subir o al tocarlo.
- 1.26 (Mosaicos 6.3): bandeja de colores junto al dibujo (`#bandeja`): el primer toque abre la bandeja y espera el color (no pinta con uno que no has elegido); con ella abierta, cada toque pinta. Al tocar con el dedo, el choque se marca solo en la copia tocada; los demás, con «Ver choques».
- 1.24 (Mosaicos 5.5): «Ver más paletas» con borde y flecha, como un botón; «Afinar» pasa a «Afinar los colores», título de sección (`h3.kit-afinar-t`).
- 1.18 (Mosaicos 3.90): «Mi caja de pinturas» (`caja.js`): la marca y «Mis pinturas» se guardan una sola vez para toda la app y se cambian en Ajustes (también en la portada); `EST.carta` y `EST.mias` leen y escriben la caja, y lo que hubiera en cada colección se junta la primera vez. En Colorear: paleta «Con mis pinturas» (la primera, `mias: true`, con «Otras de mis pinturas» y `st.miasSem`), «Solo mis pinturas» en el pincel (`prefs.pincelMias`), el número de claridad (1 a 9, `ACUARELA.n9`) en cada color del pincel, aviso si dos vecinas quedan con la misma claridad y «Hoja de pruebas» en PDF (`PDFS` con `rellenoColor`). En «En papel», el resumen de la caja en lugar de la lista.
- 1.17 (Mosaicos 3.89): «Otro color» pasa a ser «Variaciones», con su botón junto a «Barajar». Vistas «Con esta paleta» (repartos y combinaciones al azar de la paleta elegida), «Con otras paletas» y «Guardadas» (`st.favs`, hasta 12 por dibujo); contraste de cada miniatura (alto, medio o bajo, con barras); «Fijar el color de las piezas más grandes» y «Ver en grises» en la ventana.
- 1.16 (Mosaicos 3.85): `DIBUJO.imagen` admite `px` (píxeles del lado largo; por defecto 2000) y `fondo` (color del fondo; por defecto el del papel). `PDFS.foto(ancho, alto, jpg)`: una página del tamaño dado con una foto JPEG que la llena, sin nada más (la obra terminada para imprimir).
- 1.15 (Mosaicos 3.81): Pintar más claro. Un solo «Barajar»; «Colores al azar», miniaturas, grises, dominante y acento, comparar y líneas, plegados bajo «Afinar» (`details.kit-afinar`); «✓ Cumple» solo si alguna paleta no cumple; la regla de las vecinas, en «Más opciones» del pincel; «Guardar imagen» en su tarjeta (`#tarj-img`); `#orden li` lleva `data-h` y `data-pct`. Paletas: 26 a la vista en cinco grupos (Históricas, Del Alcázar y la Alhambra —libros de Martínez Vela—, De época, Sencillas, De una sola pintura); las nueve retiradas siguen en la lista con `oculta: true` y `en` (la que queda en su lugar), para no mover los números guardados; `ant` son nombres de antes.
- 1.14 (Mosaicos 3.75): `DIBUJO.imagen` admite `transparente` (PNG sin fondo) y `jpg` (siempre con el fondo del papel); `DIBUJO.imgOpcionesHTML(id)` e `imgOpciones(id)` ponen las listas «Formato» y «Fondo» (se recuerdan en `mosaicos-imagen-v1`) junto a «Guardar imagen».
- 1.11 (Mosaicos 3.42): grupo de paletas «De época, con fuentes» (`g: 'epoca'`): seis paletas de 2 a 5 tintas con los colores que citan estudios y museos (la fuente, en el consejo `d`); tonos aproximados, de claro a oscuro y con al menos 15 de claridad entre tintas.
- 1.10 (Mosaicos 3.36): paletas de una sola pintura (`ACUARELA.aguadas`, `aguada`, `oscura`), recetas de mezcla (`ACUARELA.receta`, `recetaTxt`), «Mis pinturas» (`prefs.mias`), color dominante y acento, comparar dos paletas, color de la cinta de cada paleta (`JUNTAS_PAL`, `st.junta`, `reserva`), las paletas del dibujo en dos grupos (`original: true` y variantes), `st.palN` y `DIBUJO.pinturasDe` para la cartela.
- 1.9 (Mosaicos 3.21): `ACUARELA.describir`, `parecido` y `nombreLibre`; un color que no está en ninguna paleta ni carta sale con el nombre del más parecido (≈) o descrito por su tono y su claridad, nunca solo «color».
- 1.8 (Mosaicos 3.17): en «Orden para pintar», la cinta no se cuenta por piezas (si es del color del papel, se deja en blanco).
- 1.2 (Mosaicos 3.3): `propias` en Colorear, paletas del dibujo que se aplican tal cual (cada grupo de piezas con su color: los colores del alicatado original).

## Cómo se cambia

1. Cambiar `src/dibujo/…` y probar con `npm test` (pasan las pruebas de las tres colecciones).
2. `node herramientas/kit-dibujo.js sellar 1.2` (con la versión nueva del kit).
3. Sacar versión con `node herramientas/version.js`.
