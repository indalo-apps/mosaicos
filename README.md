# Mosaicos con regla y compás

© 2026 **Carlos Moreno Otto**. Todos los derechos reservados (ver [LICENSE](LICENSE)).

App de dibujo geométrico con regla y compás basada en el libro *El Real Alcázar de Sevilla con regla y compás*. Hasta la versión 1.6 se llamó «Lacería · Alicatados del Alcázar».

## Desde la 3.0: una sola app con todas las colecciones

Mosaicos es ahora la app unificada de patrones geométricos islámicos (plan «Lacería · plan de la app unificada», paso 3). Una sola instalación (`https://indalo-apps.github.io/mosaicos/`), un solo service worker y una sola versión para cuatro páginas:

| Página | Colección | Antes | Código |
| --- | --- | --- | --- |
| `index.html` | Real Alcázar de Sevilla y la Alhambra | Mosaicos 2.24 | `src/` (`src/js`, `src/css`, `src/cuerpo.html`) |
| `estrellas.html` | Estrellas de Eric Broug (dos libros) | app Estrellas 2.5 (`indalo-apps/estrellas`) | `src/estrellas/` (datos) y `src/patrones/` (motor común); su README antiguo en `src/estrellas/LEEME.md` |
| `alicatados.html` | Las etapas de los alicatados del Alcázar y la Alhambra (Empezar, Trazar, Teselar, Calcar, Pintar y Terminar o Enmarcar) | — | `src/alicatados/` y el motor común `src/patrones/`; desde la 5.0, también Trazar |
| `rosetas.html` | Rosetas de Samira Mian (Tutorial Packs) | app Rosetas 1.16 (`indalo-apps/rosetas`) | `src/rosetas/` (datos) y `src/patrones/` (motor común); su README antiguo en `src/rosetas/LEEME.md`; desde la 3.52, 10 patrones (con la estrella de ocho y Bayt Kritliya, pack de diciembre de 2026) |

- La portada de Mosaicos lleva a las cuatro colecciones; desde el inicio de Estrellas y de Rosetas, «‹ Mosaicos» vuelve a la portada.
- Todo está en `indalo-apps.github.io`, así que los colores y el progreso guardados en las apps viejas siguen (mismas claves).
- **Kit de dibujo** (`src/dibujo/`, versión 1.1, la de Rosetas 1.14 con `vecinas.js`): una sola copia para Estrellas y Rosetas; la fuente buena es esta. Ver `src/dibujo/LEEME.md`.
- **Kit de instalar** (`src/js/kit.js`, `src/css/kit.css`): uno solo para las tres páginas.
- Desde la 3.15, Estrellas, Rosetas y los alicatados también están en inglés (`src/patrones/ingles.js` y `ingles-textos.js`).
- **Motor común (3.1)**: Estrellas y Rosetas usan el mismo código de pantallas, `src/patrones/` (salido de Rosetas 1.16): el motor de pantallas, desde la 3.96 en cinco partes en `src/patrones/motor/` (antes `app.js`: base y pestañas, Trazar y Teselar, Pintar, Tu papel y Calcar, Obra; se juntan en `comun/motor.js`), `caras.js` (mosaico y piezas para colorear, con las figuras enteras), `caras-suelto.js` (piezas de un rosetón suelto), `modulos.js` (módulo mínimo, bloque, «Cómo se forma» y simetrías; las de las losetas de Broug se calculan solas) y `recorte.js` (rosetas en rombo). Cada página define antes su `COLECCION` (`src/estrellas/js/coleccion.js`, `src/rosetas/js/coleccion.js`): nombre, clave de guardado, patrones, libros y textos.
- **Formato común de patrón**: `borde` (la pieza, `{t:'p', v, z}`), `rep` (red de repetición `v1`, `v2` y, si las hay, `copias` reflejadas), `pieza`, `vista` y `vistaRep`; opcionales `roseta`, `sinRombo` y `carasLoseta`. Los patrones sin `rep` son rosetones sueltos (las siete estrellas de Broug y Chella): cinco etapas (Tu papel, Trazar, Calcar, Pintar y Obra), sin Teselar; los textos de Obra numeran las etapas según el patrón (`renumEt`, 5.8.2). Las losetas de Broug se pasan a este formato al cargar (`ESTRELLAS_COL.convertir`), sin tocar sus datos.
- Al abrir una loseta de Estrellas guardada con la 3.0 o antes, sus colores pasan a las figuras enteras (cada figura toma el color de la pieza vieja donde cae su centro; lo viejo queda en `coloresV1`) y columnas × filas de Teselar pasan a `tsC`/`tsF`.
- Hecho: los alicatados del Alcázar y la Alhambra en el motor común (5.0), inglés en Estrellas y Rosetas (3.15) y un solo «Mis dibujos» con «Seguir donde lo dejaste» (6.2).


Desde la versión 2.0 se organiza así (rutas con `#` en el enlace):

- **Inicio** (`#inicio`): seguir donde se dejó, Aprender a trazar, Alicatados del Alcázar y Mis dibujos. El glosario y los ajustes están en la cabecera.
- **Aprender a trazar** (`#aprender`, cada una en `#c/<id>`): las 23 construcciones básicas de las págs. 164 a 175 (objeto `CONS`), agrupadas, paso a paso. El glosario de la pág. 176 está en `GLOSARIO`, con definiciones propias. Desde la 3.48, 25 de sus 34 términos llevan dibujo (`GLO_IMG` en `src/js/vistas.js`): las piezas y líneas de la rueda, resaltadas sobre un alicatado de la app; el alicatado, el mosaico, la tesela, teselar y la lacería, con alicatados de la app; y los términos de arquitectura y técnica (alfarje, artesonado, armadura, alhanía, qubba, iwán, mocárabe, azulejo de arista, ataujerado, sebka y yesería), con esquemas propios en `src/js/glosario-dibujos.js`. Lo resaltado va en oscuro sobre claro (no depende del color). Prueba: `pruebas/glosario.js`.
- **Alicatados del Alcázar** (`#alicatados`, cada uno en `#a/<id>/<etapa>`): seis etapas en el orden del trabajo en papel, Tu papel → Trazar → Teselar → Calcar → Pintar → Obra (todas en `alicatados.html`: desde la 3.18 todas menos Trazar, y desde la 5.0 también Trazar).
- **6 · Obra** (3.21, motor común): componer la obra para exponerla (hoja, corte por los centros, marco y aire), su plantilla en PDF, la imagen, las medidas del paspartú y la cartela.
- **Empezar por la obra** (3.22): en «1 · Empezar» se elige «En un papel» o «En un marco» (7.2) y después, cuántas repeticiones (`tarjetaRep` en `motor-7-pulir.js`); lo demás va plegado en «Ajustar». Con la obra, la hoja, el corte, el marco y las repeticiones dan el tamaño de la pieza, y esas medidas valen para Trazar, Teselar, Calcar y Pintar.
- **La obra compuesta** (3.24, `src/patrones/obra-formas.js`): con «Una obra para colgar», la forma del corte (rectángulo, cuadrado, tondo, octógono o arco), el zócalo con remate de almenillas, la cenefa de cinta entrelazada, el díptico y el tríptico y la banda para rotular; y, para decidir antes de empezar, «Verla colgada» (pared a escala y comparación de dos hojas), «Prueba de valores» (la obra en grises y las piezas vecinas de la misma claridad) y «Medidas de control» (ejes de centros y diagonales).
- **Mis dibujos** (`#mis`): lo coloreado o repasado a mano.
- **Buscar un patrón** (`#buscar`, 3.98): los 55 patrones de las cuatro colecciones (datos de `src/js/indice.js`), por nombre, lugar o ciudad, con filtros «Quiero dibujar · Sin empezar · A medias · Terminados». El marcapáginas de cada patrón lo aparta en «Quiero dibujar» (`mosaicos-quiero-v1`, entra en la copia), que sale también en «Mis dibujos». Prueba: `pruebas/buscador.js`.

Cada dibujo empieza por la figura terminada (paso ★), para que se vea el objetivo. Cada alicatado tiene su trazado paso a paso, que se puede repasar a mano con el dedo o el lápiz, y una pestaña para colorearlo como un alicatado y exportarlo: SVG en color, imagen PNG, lámina para pintar en PDF (A4 o A3, solo en línea) y archivos para corte láser (piezas del mosaico o celosía), con tantas repeticiones del módulo como se quiera.

Con «Carta de acuarela» se pinta con los colores de Van Gogh (Royal Talens), Daniel Smith o Cotman (Winsor & Newton), con su nombre y número, y la app dice qué pintura va en cada pieza; los colores están en `CARTAS` y para añadir otra marca basta con otra entrada.

Está en español y en inglés (Ajustes › Idioma; «Automático» sigue al idioma del móvil). Los textos en inglés de cada alicatado están en `PAT_EN` y los de la página, en `ES_EN`.

Alicatados de *El Real Alcázar de Sevilla con regla y compás* (colección `alcazar`, `#alicatados`):

| Alicatado | Lugar | Páginas del libro |
| --- | --- | --- |
| Lazo de 8 | Patio de las Muñecas | 133 a 136 |
| Cuadrados y cintas | Zaguán | 29 a 31 |
| Hexágonos y triángulos | Salas de Toledanos y Sevillanos | 75 a 77 |
| Estrellas de seis | Cenador de Carlos V | 145 y 146 |
| Octógonos y cuadrados | Patio de las Muñecas | 123 a 125 |
| Cubos | Cenador de Carlos V | 143 y 144 |
| Estrellas de ocho alargadas | Cenador de Carlos V | 147 a 149 |
| Estrellas de cuatro y alfardones | Patio de las Muñecas | 138 a 141 |
| Octógonos y estrellas de cuatro | Rodapié de los zócalos | 158 y 159 |
| Estrellas de seis y de ocho | Zaguán, segunda sala | 32 a 35 |
| Rueda de ocho sesgada | Salón del techo de Felipe II | 110 a 114 |

Alicatados de *La Alhambra con regla y compás* (colección `alhambra`, `#alhambra`):

| Alicatado | Lugar | N.º en el libro |
| --- | --- | --- |
| Estrellas de ocho y llaves nazaríes (yesería) | Portada del Mexuar, paños a los lados de la puerta (págs. 36 a 39) | 1 |
| Estrellas de doce (yesería) | Acceso al Patio de los Arrayanes, zaguán | 7 |
| Estrellas de ocho y piezas en Y | Sala de la Barca (Palacio de Comares) | 16 |
| Estrellas de ocho y zafates | Tacas de la Torre de Comares | 15 |
| Ruedas de zafates y estrellas meladas | Sala de los Reyes, muro occidental | 28 |
| Ruedas de doce zafates | Sala de los Reyes, zócalos | 29 |
| Ruedas de dieciséis y de ocho | Jambas (Palacio de los Leones) | 31 |
| Cintas verdes y azules | Torre de las Damas, alicatado A (El Partal) | 36 |
| Rueda de doce | Torre de las Damas, alicatado B (El Partal) | 37 |

El lazo de 8 lleva sus piezas calculadas de antemano. Los demás se describen en el `index.html` (objeto `PATRONES`) solo con las líneas de un módulo; el motor (`MOTOR`) corta las líneas en sus cruces, saca las piezas, encadena las cintas y, en los de cinta, decide qué cinta pasa por encima en cada cruce. Para añadir un alicatado basta con sus líneas, los nombres de sus piezas, sus paletas y los pasos del trazado. Si las cintas son de varios colores (n.º 36), el patrón dice de qué tipo es cada tramo con `cinta(tramo)` y esos tipos van al final de `nombres` y de las paletas, como las piezas (`cintas` lista sus índices). Con `#a/<id>/trazado` en el enlace se abre directamente uno de ellos (el antiguo `?patron=<id>` sigue funcionando).

Se publica con GitHub Pages: https://indalo-apps.github.io/mosaicos/  
Enlace para instalarla en el móvil: https://indalo-apps.github.io/mosaicos/?instalar

Sigue la «Guía común para nuestras apps» (proyecto APPS de Claude): se instala como app, funciona sin conexión, se actualiza sola y enseña sus novedades.

## Cómo sacar una versión nueva

Desde la 2.19, en un paso:

```
node herramientas/version.js 3.1 --es "✨ Novedad" "🔧 Otra" --en "✨ What’s new" "🔧 Another"
```

Cambia `<meta name="app-version">` en las cuatro plantillas (src/plantilla.html, src/estrellas/plantilla.html, src/rosetas/plantilla.html, src/alicatados/plantilla.html), `CACHE` (sw.js) y `NOVEDADES` (src/js/novedades.js, una sola lista en los dos idiomas para las cuatro páginas) y reconstruye las páginas. El mensaje del commit empieza por la versión: `v2.20: …`.

Al subir a `main`, GitHub Actions (`.github/workflows/publicar.yml`) pasa todas las pruebas y solo publica si salen bien; si alguna falla, la web sigue con la versión anterior. En Settings › Pages la fuente debe ser «GitHub Actions».

La app comprueba la versión al abrirse, al volver a ella y cada 90 segundos, y se recarga sola cuando no hay ninguna ventana abierta. Los datos se guardan con claves `laceria-…` (se mantienen de la 1.x). El coloreado, el paso del trazado y lo repasado a mano se guardan en el móvil, así que no se pierden al actualizar.

## Autor
Carlos Moreno Otto.

## Licencia
Todos los derechos reservados. Se permite usar la app publicada con fines personales y educativos; no se permite copiar, modificar ni distribuir el código o los contenidos sin autorización de los autores. Texto completo en [LICENSE](LICENSE).

## Aviso
Esta app es una ayuda para practicar el dibujo geométrico y puede contener errores. En caso de error o duda, la fuente fiable son los libros «El Real Alcázar de Sevilla con regla y compás» y «La Alhambra con regla y compás», los libros de Eric Broug y los Tutorial Packs de Samira Mian.

## Cómo está hecho el código (desde la 2.7)

La app se publica en un solo `index.html`, pero se escribe por partes en `src/`:

- `src/plantilla.html`: la página, con marcas `@incluir` donde va cada parte.
- `src/cuerpo.html`, `src/css/` y `src/js/` (motor de lacería, patrones, construcciones, vistas, ajustes, iconos, textos en inglés…).

Después de cambiar algo en `src/`:

```
node herramientas/construir.js        # junta las partes en index.html
node pruebas/geometria.js             # más de 1.000 comprobaciones de los alicatados con las medidas del libro
node pruebas/con-servidor.js pruebas/navegador.js   # todas las pantallas de index.html (Trazar, portada, Saber más…), accesibilidad y errores (necesita Playwright y axe-core)
node pruebas/con-servidor.js pruebas/taller.js      # el taller (desde 2.17): progreso, Tu papel en Trazar, pantalla encendida, comprobaciones, tinta y recorrido
node pruebas/con-servidor.js pruebas/usabilidad.js  # usabilidad en el móvil (desde 2.15): lo fijo arriba, Siguiente, cabecera, 44 px, desbordes, Mis dibujos…
```

Y para las colecciones de la 3.0:

```
node pruebas/estrellas/geometria.js   # Estrellas: geometría de los dos libros de Eric Broug
node pruebas/estrellas/formato.js     # las pruebas del motor común con las losetas de Broug (repetición, colorear, módulos, rombo, simetrías)
node pruebas/rosetas/geometria.js     # Rosetas: geometría, módulos, recortes y colores de los packs de Samira Mian
node pruebas/con-servidor.js pruebas/estrellas/navegador.js pruebas/estrellas/motor.js pruebas/estrellas/usabilidad.js
node pruebas/con-servidor.js pruebas/rosetas/navegador.js pruebas/rosetas/usabilidad.js
node pruebas/con-servidor.js pruebas/colecciones.js  # la app unificada: misma versión, caché completa, ir y volver entre colecciones y cada página sin conexión
```

`npm test` hace todo eso y además avisa si las páginas no están al día con `src/` y si el kit de dibujo se ha tocado sin sellar (`npm run test-mosaicos`, `test-estrellas` y `test-rosetas` prueban una sola colección). En el móvil, `src/js/movil.js` mide lo que se queda fijo arriba y coloca los botones de Colorear (v2.15).

## El taller (2.17 a 2.19)

Lo que acompaña mientras se dibuja en papel:

- **Pantalla encendida** en Trazar (`src/js/taller.js`, Wake Lock; se puede quitar con su casilla).
- **Progreso** de cada alicatado (`src/js/progreso.js`): trazado completo, coloreado y dibujado en papel, con icono y texto. Se guarda en `mosaicos-hecho-v1`.
- **«Comprueba antes de seguir»** (`src/js/comprobar.js`): una comprobación con regla o compás en los pasos de construcción (`COMPROBAR`), más el recuento de piezas, el ancho de la cinta y los cruces. **No vienen de los libros**: salen de la propia construcción.
- **Entintar** (`PATRONES.dibujarTinta`): el dibujo definitivo en trazo grueso y el lápiz que se borra, fino y a rayas.
- **Recorrido para empezar** (`#recorrido`, `RECORRIDO` en `src/js/vistas.js`): siete alicatados del más fácil al más difícil.
- **Plantilla en hojas A4** (`plantillaHojas`): la plantilla a tamaño real troceada para papeles mayores que la impresora, con 1 cm de solape.

Arranque: medido el 27-11-2026 con un procesador cuatro veces más lento, la app abre en unos 0,4 s (1,1 s la primera vez, por calcular las portadas, que luego quedan guardadas). Cargar cada alicatado por separado ahorraría poco y obligaría a dejar el archivo único, así que no se ha hecho.

## Marcapáginas para Cricut (2.23)

En Exportar, «🔖 Marcapáginas (Cricut)» saca un SVG de 4,5 × 15 cm (el ancho que corta la Cricut Joy) con el alicatado calado: marco, cabecera maciza y agujero de 5 mm para la borla. Los huecos son las piezas encogidas media cinta, así que el papel que queda es la cinta, de una sola pieza. Se elige el tamaño del dibujo (½, 1 o 2 módulos a lo ancho) y el ancho de la cinta (1,2, 1,5 o 2 mm). Los huecos de menos de 4 mm² o más estrechos de 0,8 mm se dejan macizos, porque la cuchilla los rompe. El dibujo se centra solo: se prueban 16 × 16 desplazamientos del módulo y se elige el que deja el eje del marcapáginas sobre una rueda o estrella y el dibujo simétrico a izquierda y derecha (`marcaCentrada` en `src/js/app.js`).

## Dibujo con rotulador para Cricut (2.24)

En Exportar, «🖊️ Dibujo con rotulador (Cricut)» saca solo las líneas del alicatado para que la Cricut las dibuje con rotulador permanente sobre papel de acuarela y luego se pinte a mano. Papel: postal de acuarela A6 (10,5 × 14,8 cm, como las de Van Gogh), tarjeta de acuarela de Cricut (10,7 × 13,9 cm), tapete pequeño de la Joy (11,4 × 16,5 cm) o tapete largo (11,4 × 30,5 cm), con 6 mm de margen. En los mosaicos se dibuja el contorno de cada pieza; en los de cinta, los dos bordes de la cinta (las piezas encogidas media cinta), sin los cruces. Cada lado se dibuja una vez y el dibujo se centra con la misma búsqueda que el marcapáginas (`zonaCentrada` en `src/js/app.js`).

## Fuentes

Los pasos, las medidas y los colores siguen los libros de **Manuel Martínez Vela**:

- *El Real Alcázar de Sevilla con regla y compás. El trazado paso a paso de los alicatados.* Editorial Almizate, 2019.
- *La Alhambra con regla y compás. El trazado paso a paso de alicatados y yeserías.* Editorial Almizate y Patronato de la Alhambra y Generalife, 2017.

Los dibujos y los textos de la app están rehechos a partir de las construcciones de los libros.

Colección Estrellas:

- Eric Broug, *Draw Islamic Geometric Star Patterns*. Edición del autor, 2014 (edición revisada de 2015). School of Islamic Geometric Design: https://www.sigd.org
- Eric Broug, *Islamic Geometric Patterns*. Thames & Hudson, Londres, 2019 (edición revisada y ampliada; primera edición de 2008).

Colección Rosetas:

- Samira Mian, «Tutorial Packs» de Islamic Geometry with Samira Mian (https://www.samiramian.uk).

En las dos, los dibujos y textos están rehechos a partir de las construcciones; no se ha copiado ninguna imagen ni texto. Aún no se ha pedido permiso a los autores para la salida pública.

Tipos de letra: Alegreya y Alegreya Sans (Huerta Tipográfica), incluidos en `fonts/` con licencia SIL Open Font License (`fonts/OFL.txt`).

## Desde la 3.35

- **Pruebas**: `pruebas/con-servidor.js` toma un puerto libre (varios grupos pueden correr a la vez) y pasa la dirección a cada prueba en `BASE` (127.0.0.1) y `BASE_L` (localhost, donde la app registra el service worker). Al final saca un resumen: cuenta los «✗» y el código de salida de cada prueba. Las tarjetas secundarias de las etapas salen plegadas; las pruebas que tocan lo de dentro empiezan con `require('./abrir-plegables')(chromium)`.
- **Inglés aparte**: `herramientas/construir.js` saca `en-textos.js` (desde `src/patrones/ingles-textos.js`); Estrellas, Rosetas y los alicatados solo lo piden con el idioma en inglés, y `sw.js` lo guarda para usarlo sin conexión.
- **Un solo `ajustes.js` e `idioma.js`** para Estrellas, Rosetas y los alicatados, en `src/patrones/` (la portada sigue con `src/js/ajustes.js`). Cada colección dice dónde guarda letra y tema con `COLECCION.pref`.
- **Código común aparte (3.42)**: `herramientas/construir.js` escribe `comun/` (`cabeza.js`, `inicio.js`, `kit.js`, `motor.js`, `libro.js`, `ajustes.js`, `mapa.js`, `novedades.js`, `estilos.css`) con el código que comparten Estrellas, Rosetas y los alicatados, y en sus plantillas cambia cada `<!--@comun comun/x.js-->` por su `<script src>` (o `<link>`) con `?r=versión`. `sw.js` lo guarda con esa dirección exacta. `index.html` sigue en un solo archivo.
- **Para terminar la obra (3.42)**: `src/patrones/terminar.js` (`TERMINAR`: plantilla en SVG con la forma de los documentos PDF, mesa de luz y hoja de práctica); el «Paso a paso» y «Lo que necesitas» de Obra, en `src/patrones/motor/motor-5-obra.js` (`caminoObra`, `materialesObra`).
- **Pruebas por tema (3.42)**: `npm run test-obra`, `test-pintar`, `test-pantallas` y `test-auditoria`; en GitHub, siete trabajos en paralelo (`ci-*`).
- **Copia de seguridad**: `src/js/copia.js` (Ajustes de la portada) guarda en un archivo las claves `laceria-…`, `mosaicos-…`, `alicatados-…`, `estrellas-…` y `rosetas-…` y las fotos de IndexedDB, y las recupera.

## Desde la 3.92

- **Más sitio para el dibujo (3.92)**: «Empezar de cero» solo en «1 · Tu papel › Más»; los botones del dibujo, todos a la izquierda; dibujo fijo del móvil hasta el 42 % de la pantalla; las pestañas de cada etapa, pegadas al dibujo. Aviso «No se ha podido guardar» si el almacenamiento está lleno (`src/js/kit.js` envuelve `localStorage.setItem`).
- **Obra en cuatro pestañas (3.93)**: Paso a paso · Verla · Exponer · Exportar. El diseño y las medidas de la obra están solo en «1 · Tu papel»; en Obra sus tarjetas quedan ocultas (`oculto` en `PESTANAS.obra`). Vista apaisada compacta.
- **Barra de cuatro apartados (3.94)** en la portada y sus pantallas (`#barra-inf`): Colecciones (`#inicio`), Mis dibujos (`#mis`), Aprender (`#aprende`) y Herramientas (`#herramientas`). Por familias y Saber más, plegados; Estrellas y Rosetas, en lista o cuadrícula (`EST.vistaLista`).
- **Escala común (3.95)**: radios `--r-xs` a `--r-xl` y letra de 13 px como mínimo; los iconos de trazo (`src/js/iconos.js`) también en enlaces con forma de botón y pestañas.
- **Técnica (3.96)**: colores guardados también por un punto dentro de cada pieza (`st.ptos`, `porPuntos()`); caché fija `mosaicos-fijos-1` en `sw.js` para letras, miniaturas e iconos; CSS común de las colecciones en `src/css/coleccion.css` (cada colección guarda solo lo suyo); motor en cinco partes.
- **Hecho en la 5.0**: Trazar de los alicatados ya está en el motor común (`alicatados.html`); en `index.html` el reproductor viejo solo sirve a «Aprender a trazar».

## Desde la 5.8.2

- **Medidas en centímetros** en pantalla (ancho de la cinta, tolerancias, sello, almenas, pauta de la cartela). Los grosores de rotulador siguen en mm, que es como se venden.
- **Familia fijada a mano** (`familia` en el patrón, `src/patrones/familias.js`) cuando la estrella que da nombre al patrón no es la de su división o su red no es la típica: Al Fahidi (`f8`) y la rueda de doce de la Torre de las Damas (`f6`).
- **Papel vegetal** en todas las colecciones (antes, «papel cebolla» en unas y «papel vegetal» en otras).
- **Orden de las etapas (6.0)** (`src/patrones/motor/motor-6-orden.js`): todas con el mismo esqueleto. Una frase arriba con lo que se hace (`.que-haces`), como mucho cuatro pestañas y un pie común «‹ Anterior · ☐ Hecho · Siguiente ›» (`#pie-etapa`; «Hecho» se guarda en `hechoEt` y en Calcar es `enPapel`); los botones de avanzar de cada etapa quedan ocultos (`.nav-vieja`). «Tu papel» pasa a «1 · Empezar» (pestaña «Decidir»), con todas las decisiones: pieza u obra, papel, alicatado o lazo (`#acabado-emp`, antes en «El objetivo» de Trazar) y, en una obra, el marco; un dibujo sin empezar se abre allí (`empezado`). La última etapa es «Terminar» con una pieza (Fotos · Verla · Exportar) y «Enmarcar» con una obra (Material · Verla · Exponer · Exportar). Los doce pasos de la obra salen arriba de cada etapa, los suyos para marcar allí (`CAMINO_ET`); ya no hay lista con «Ir ›». «Exportar» solo en la última etapa: la imagen de Pintar va a «Más» (con «Afinar los colores», `#tarj-afinar`), y la obra terminada de Empezar, a «Más». Nombres sin repetir: Calcar › «Cómo calcar», Teselar › «Mosaico», Pintar › «Acuarela». Trazar ya no va en una columna en el iPad vertical.

## Desde la 6.3

- **Ayudas de Trazar (7.1)**: `src/patrones/motor/motor-2c-ayudas.js` (va después de `motor-2b-libro.js`): «Línea a línea» (`lineasPaso`, `lineasLibro`), los números de los puntos (`numerosSvg`) y «Cómo hacer la red» (`REDES`, `redHTML`). «Ajustar» en Empezar y Cricut: `plegarAjustes`, en `motor-7-pulir.js`.
- **Alicatado o lazo en la obra (7.1.2)**: `obraSVG(…, { acabado: true })` (motor-5) enseña en Empezar lo elegido en «¿Cómo la quieres terminar?»; en Rosetas y losetas la cinta sale de `cintaEnCaja` (motor-4). Las cruces A-D de las medidas de control van en su propio dibujo (`controlDibujo`). Prueba: `pruebas/obra-acabado-712.js`.
- **No perder trabajo (7.1.1)**: `src/js/nube.js` parte los datos de `TIPOS` (cada dibujo, cada entrada del diario…) y los fusiona por partes, con la hora de cada una (`partes` en el documento del servidor, que no cambia). `NUBE.recuperada()` marca como lo último lo que trae una copia. La copia no lleva `mosaicos-nube-v1`. En `motor-1-base.js`, `recoger()` toma de lo guardado lo que haya cambiado otra ventana. Prueba: `pruebas/datos-711.js`.
- **Motor en siete partes**: `src/patrones/motor/motor-7-pulir.js` (va después de la 6 y antes de la 5, en `comun/motor.js`) remata cada etapa con `pulirEtapa`: explicaciones plegadas en Pintar › Acuarela (`details.expl`), «Sobre este patrón» debajo en Trazar, Teselar más corto (grupo de simetría en «Por qué así», casillas en `details#ts-mas`), la obra para colgar en cuatro pasos (`#po-nav`, `st.pasoObra`; `localStorage['mosaicos-obra-todo'] = '1'` los enseña juntos, y así lo ponen las pruebas de la obra), medidas en cm con «− +» (`.cm-paso`) y versiones de un dibujo (`EST.p[id].versiones`, `verNombre`; el resumen de «Mis dibujos» lleva `ver`).
- **Kit de dibujo 1.26**: bandeja de colores junto al dibujo en Pintar (`#bandeja`): el primer toque la abre y espera el color; el choque se marca solo en la copia tocada (`toque`). Ya no se cambia a la pestaña Retocar al tocar.
- El reloj va en la cabecera (`#crono` antes de la casa); «Tu obra» va plegada (`details.ob-arriba-d`, `EST.obArribaAb`); Terminar acaba en `#fin-obra` y el pie de la última etapa lleva «Otro patrón ›» (`parecido`).
- El aviso de copia sale con alguna etapa hecha o tras una semana de uso (`mosaicos-primer-uso`), en una línea. Prueba: `pruebas/mejoras-63.js`.

## Desde la 8.0: pantallas sencillas

- **Pantallas sencillas (8.0)** (`src/patrones/motor/motor-8-sencilla.js`, después de `motor-7-pulir.js`): es lo que se ve si no se elige otra cosa. Dentro de un patrón hay **cuatro pasos** (Empezar · Trazar · Pasar al papel · Pintar), en cada etapa se ve **una sola parte** (la barra de pestañas `.pp-pest` queda oculta) y el pie «‹ Anterior · Hecho · Siguiente ›» se queda siempre abajo. En la cabecera, un solo botón **«Más»** (`#v8-mas`, ventana `#dlg-mas`) abre las demás pestañas de la etapa, «Repetir la pieza», Terminar o Enmarcar, Descargas, el reloj, el Glosario, los Ajustes y el inicio. Al abrir algo que no es lo principal sale arriba «‹ Volver» con su nombre (`#v8-fuera`).
- **No se quita ninguna función ni cambia lo guardado.** Es una capa sobre las etapas de siempre (`proyecto`, `trazar`, `teselar`, `papel`, `cricut`, `colorear`, `obra`, que siguen siendo las rutas). Lo único nuevo que se guarda es `paso3` en cada dibujo (`hecho`, `calco` o `cricut`): la respuesta a «¿Cómo lo pasas a la hoja buena?».
- **Pantallas completas**: Ajustes › Apariencia › «Pantallas de los patrones» › Completas (`localStorage` «mosaicos-vista» = «completa») deja las seis etapas, las pestañas y los iconos de la cabecera como en la 7.3. En el código, `SENC` (en `motor-1-base.js`) dice cuál está puesta.
- **Pruebas**: las de antes de la 8.0 se pasan con las pantallas completas (`pruebas/con-servidor.js` les carga `pruebas/vista-completa.js`, que pone `window.MOSAICOS_VISTA = 'completa'`): comprueban que cada función sigue donde estaba. `pruebas/sencilla-80.js` (las que lleven «sencilla» en el nombre no cargan ese archivo) comprueba las pantallas sencillas: que a todas las pestañas de todas las etapas se llega desde «Más», «Pasar al papel», «Terminado», «Mis dibujos» (4 de 4), lo guardado con la 7.3, inglés, axe y que nada se corta de 320 px al iPad.
- **Pendiente:** el texto «≈ Blanco del papel» sale sin traducir en inglés en Enmarcar › Material de Damas 36 (ya pasaba en la 7.3; `motor-5-obra.js`, lista de acuarelas).

## Desde la 8.1: arreglos de la auditoría de la 8.0

- **El pie fijo no tapa nada** (`motor-8-sencilla.js`, `sencMedir`, y el bloque «8.1» de `src/css/comun.css`): el alto del pie va a `--v8-pie` (`scroll-padding-bottom`, para el foco del teclado); en dos columnas, si el dibujo no cabe entre su sitio y el pie, se encoge lo justo (`--v8-libre`, clase `v8-libre`); en Pintar, al abrirse la bandeja de colores de una pieza, la página sube lo justo para que se vea. Con un paso de Trazar abierto, el pie sigue abajo en el iPad y el ordenador; en el iPhone apaisado no es fijo.
- **«Terminado» deja hechos los cuatro pasos** (`sencTodoHecho`); al desmarcarlo solo se desmarca Pintar.
- **Trazar:** el botón verde es «Ver el paso 1 ›»; el último paso lleva a «Pasar al papel» y ofrece «Repetir la pieza» (`sencRepNota`).
- **Nombres:** con las pantallas sencillas, los textos dicen «Pasar al papel», «Más» › … y «pasos»; con una obra, lo de la barra son «tareas» y va en la columna de los mandos. Todo va con `SENC ? … : …`: las pantallas completas no cambian.
- **Portada:** `ETQ` de «Seguir donde lo dejaste» (`src/js/vistas.js`), «Pantallas de los patrones» en sus Ajustes (`src/js/ajustes.js`) y la vuelta del glosario al dibujo (`sessionStorage` «mosaicos-vuelve», `gloVuelve`).
- **Pruebas:** `pruebas/sencilla-81.js` (en `ci-colecciones`). Mira, entre otras cosas, que nada que se toque quede detrás del pie.
