/* Mosaicos · comun/kit.js · © 2026 Carlos Moreno Otto. Se construye desde src/ (dibujo/acuarela.js, dibujo/caja.js, dibujo/pdf.js, dibujo/dibujo.js, dibujo/paletas.js, dibujo/vecinas.js, dibujo/colorear.js, patrones/caras-suelto.js, patrones/caras.js, patrones/modulos.js, patrones/obra-formas.js, patrones/recorte.js, patrones/familias.js, patrones/comparar.js, patrones/zip.js): no se edita a mano. */
/* ===== Kit de dibujo · cartas de acuarela (las mismas de Mosaicos 2.22 · © 2026 Carlos Moreno Otto) ===== */
// [número, nombre en español, nombre en inglés, color aproximado]. Colores tomados de las cartas publicadas por cada marca; en pantalla son aproximados.
const CARTAS={
 vg:{nombre:'Van Gogh',marca:'Royal Talens',colores:[["108", "Blanco de China", "Chinese white", "#fbfaf6"], ["106", "Blanco opaco", "Opaque white", "#ffffff"], ["291", "Buff titanio", "Titanium buff", "#e6dacc"], ["254", "Amarillo limón perm.", "Permanent lemon yellow", "#f6e66c"], ["272", "Amarillo transparente medio", "Transparent yellow medium", "#f9e152"], ["268", "Amarillo azo claro", "Azo yellow light", "#ffdc00"], ["269", "Amarillo azo medio", "Azo yellow medium", "#feca00"], ["270", "Amarillo azo oscuro", "Azo yellow deep", "#fbb900"], ["238", "Gomaguta", "Gamboge", "#feca0e"], ["244", "Amarillo indio", "Indian yellow", "#fbbb00"], ["224", "Amarillo Nápoles rojo", "Naples yellow red", "#fcd7b0"], ["266", "Anaranjado permanente", "Permanent orange", "#f5a002"], ["278", "Anaranjado pyrrole", "Pyrrole orange", "#e95208"], ["311", "Bermellón", "Vermilion", "#e7450b"], ["370", "Rojo permanente claro", "Permanent red light", "#e4130f"], ["371", "Rojo permanente oscuro", "Permanent red deep", "#e30a12"], ["327", "Laca granza clara", "Madder lake light", "#e94762"], ["331", "Laca granza oscura", "Madder lake deep", "#e3032a"], ["318", "Carmín", "Carmine", "#e40231"], ["366", "Rosa quinacridona", "Quinacridone rose", "#e60b72"], ["357", "Rosa", "Pink", "#e35a9c"], ["567", "Violeta rojizo permanente", "Permanent red violet", "#e30057"], ["568", "Violeta azulado perm.", "Permanent blue violet", "#5f2483"], ["592", "Púrpura rojo quinacridona", "Quinacridone purple red", "#b80173"], ["593", "Púrpura azul quinacridona", "Quinacridone purple blue", "#a6076d"], ["525", "Lavanda", "Lavender", "#8a92c8"], ["506", "Azul ultramar oscuro", "Ultramarine deep", "#342c86"], ["512", "Azul cobalto (ultram.)", "Cobalt blue (ultram.)", "#4b6fb4"], ["535", "Azul cerúleo (ftalo)", "Cerulean blue (phthalo)", "#257ec2"], ["570", "Azul ftalo", "Phthalo blue", "#2b4698"], ["508", "Azul de Prusia", "Prussian blue", "#262c80"], ["533", "Índigo", "Indigo", "#214062"], ["522", "Azul turquesa", "Turquoise blue", "#0081b7"], ["661", "Verde turquesa", "Turquoise green", "#4fbbba"], ["633", "Verde amarillento perm.", "Permanent yellowish green", "#84bb22"], ["644", "Verde Hooker claro", "Hooker’s green light", "#1e9d34"], ["645", "Verde Hooker oscuro", "Hooker’s green deep", "#007a36"], ["662", "Verde permanente", "Permanent green", "#009c37"], ["616", "Verde esmeralda", "Viridian", "#01a889"], ["675", "Verde ftalo", "Phthalo green", "#007f7c"], ["623", "Verde vejiga", "Sap green", "#6fa424"], ["620", "Verde oliva", "Olive green", "#aea73f"], ["296", "Azometino verde amarillo", "Azomethine green yellow", "#daac00"], ["227", "Ocre amarillo", "Yellow ochre", "#f9b622"], ["234", "Tierra de Siena natural", "Raw sienna", "#f0a40b"], ["408", "Tierra sombra natural", "Raw umber", "#6c4f20"], ["411", "Tierra de Siena tostada", "Burnt sienna", "#b63915"], ["339", "Rojo inglés", "English red", "#bd3318"], ["409", "Tierra sombra tostada", "Burnt umber", "#693316"], ["416", "Sepia", "Sepia", "#8c6e46"], ["403", "Pardo Van Dyck", "Van Dyck brown", "#846a52"], ["708", "Gris Payne", "Payne’s grey", "#303540"], ["748", "Gris Davy", "Davy’s grey", "#7b7e56"], ["715", "Color neutro", "Neutral tint", "#61595a"], ["735", "Negro óxido", "Oxide black", "#3a3734"], ["701", "Negro marfil", "Ivory black", "#2a2522"], ["230", "Crepúsculo amarillo", "Twilight yellow", "#aea162"], ["373", "Crepúsculo rosa", "Twilight pink", "#923b68"], ["560", "Crepúsculo violeta", "Twilight violet", "#6d566d"], ["630", "Crepúsculo verde", "Twilight green", "#30776b"]]},
 ds:{nombre:'Daniel Smith',marca:'Daniel Smith',colores:[["", "Buff Titanium", "Buff Titanium", "#ede1c0"], ["", "Nickel Titanate Yellow", "Nickel Titanate Yellow", "#fbe97e"], ["", "Bismuth Vanadate Yellow", "Bismuth Vanadate Yellow", "#fef32c"], ["", "Hansa Yellow Light", "Hansa Yellow Light", "#feeb3d"], ["", "Azo Yellow", "Azo Yellow", "#f9eb14"], ["", "Quinophthalone Yellow", "Quinophthalone Yellow", "#f7ed45"], ["", "Cadmium Yellow Light Hue", "Cadmium Yellow Light Hue", "#feed11"], ["", "Cadmium Yellow Medium Hue", "Cadmium Yellow Medium Hue", "#f9ec0e"], ["", "Aureolin (Cobalt Yellow)", "Aureolin (Cobalt Yellow)", "#fde23d"], ["", "Cadmium Yellow Deep Hue", "Cadmium Yellow Deep Hue", "#fdbe2a"], ["", "Hansa Yellow Medium", "Hansa Yellow Medium", "#fed51b"], ["", "Mayan Yellow", "Mayan Yellow", "#f9e710"], ["", "Lemon Yellow", "Lemon Yellow", "#f1d612"], ["", "Indian Yellow", "Indian Yellow", "#fdb724"], ["", "Jaune Brilliant No. 1", "Jaune Brilliant No. 1", "#d6c386"], ["", "Naples Yellow", "Naples Yellow", "#fbc36f"], ["", "Jaune Brilliant No. 2", "Jaune Brilliant No. 2", "#fdce76"], ["", "Hansa Yellow Deep", "Hansa Yellow Deep", "#fdb329"], ["", "New Gamboge", "New Gamboge", "#fa9c2c"], ["", "Isoindoline Yellow", "Isoindoline Yellow", "#f9c015"], ["", "Permanent Yellow Deep", "Permanent Yellow Deep", "#f79528"], ["", "Aussie Red Gold", "Aussie Red Gold", "#d1832f"], ["", "Pyrrol Orange", "Pyrrol Orange", "#f57725"], ["", "Permanent Orange", "Permanent Orange", "#e8915e"], ["", "Cadmium Orange Hue", "Cadmium Orange Hue", "#f25a25"], ["", "Perinone Orange", "Perinone Orange", "#e84d2e"], ["", "Cadmium Red Scarlet Hue", "Cadmium Red Scarlet Hue", "#e98273"], ["", "Transparent Pyrrol Orange", "Transparent Pyrrol Orange", "#e94e30"], ["", "Organic Vermilion", "Organic Vermilion", "#e76a63"], ["", "Mayan Orange", "Mayan Orange", "#f16249"], ["", "Quinacridone Coral", "Quinacridone Coral", "#e85258"], ["", "Pyrrol Scarlet", "Pyrrol Scarlet", "#e64e3c"], ["", "Perylene Scarlet", "Perylene Scarlet", "#da4338"], ["", "Anthraquinoid Scarlet", "Anthraquinoid Scarlet", "#f3826b"], ["", "Cadmium Red Medium Hue", "Cadmium Red Medium Hue", "#f04836"], ["", "Pyrrol Red", "Pyrrol Red", "#e27a7e"], ["", "Perylene Red", "Perylene Red", "#e24e47"], ["", "Permanent Red", "Permanent Red", "#d13031"], ["", "Permanent Red Deep", "Permanent Red Deep", "#dd4249"], ["", "Quinacridone Red", "Quinacridone Red", "#d3353f"], ["", "Anthraquinoid Red", "Anthraquinoid Red", "#d33942"], ["", "Mayan Red", "Mayan Red", "#c3362a"], ["", "Alizarin Crimson", "Alizarin Crimson", "#b62f34"], ["", "Perm. Alizarin Crimson", "Perm. Alizarin Crimson", "#ea6181"], ["", "Rhodonite Genuine", "Rhodonite Genuine", "#dc566c"], ["", "Carmine", "Carmine", "#c73041"], ["", "Rose Madder Permanent", "Rose Madder Permanent", "#ad383f"], ["", "Opera Pink", "Opera Pink", "#ec559c"], ["", "Potters Pink", "Potters Pink", "#dd7c90"], ["", "Quinacridone Pink", "Quinacridone Pink", "#d53454"], ["", "Quinacridone Rose", "Quinacridone Rose", "#d93e54"], ["", "Quinacridone Lilac", "Quinacridone Lilac", "#a42e6a"], ["", "Quinacridone Magenta", "Quinacridone Magenta", "#cc4e6a"], ["", "Pyrrol Crimson", "Pyrrol Crimson", "#aa2d3d"], ["", "Quinacridone Fuchsia", "Quinacridone Fuchsia", "#bb2a48"], ["", "Mayan Violet", "Mayan Violet", "#c2517d"], ["", "Bordeaux", "Bordeaux", "#c06585"], ["", "Permanent Violet", "Permanent Violet", "#934668"], ["", "Quinacridone Violet", "Quinacridone Violet", "#ad4465"], ["", "Perylene Violet", "Perylene Violet", "#5c3241"], ["", "Cobalt Violet", "Cobalt Violet", "#c375b1"], ["", "Cobalt Violet Deep", "Cobalt Violet Deep", "#7e569b"], ["", "Wisteria", "Wisteria", "#cda0cb"], ["", "Ultramarine Red", "Ultramarine Red", "#9a69a9"], ["", "Rose of Ultramarine", "Rose of Ultramarine", "#794f7d"], ["", "Quinacridone Purple", "Quinacridone Purple", "#652b68"], ["", "Imperial Purple", "Imperial Purple", "#7e5ea9"], ["", "Purpurite Genuine", "Purpurite Genuine", "#5f4155"], ["", "Ultramarine Violet", "Ultramarine Violet", "#6864a9"], ["", "Amethyst Genuine", "Amethyst Genuine", "#8065a9"], ["", "Manganese Violet", "Manganese Violet", "#9b52b0"], ["", "Carbazole Violet", "Carbazole Violet", "#706aa4"], ["", "Cobalt Blue Violet", "Cobalt Blue Violet", "#727fba"], ["", "Moonglow", "Moonglow", "#656178"], ["", "Shadow Violet", "Shadow Violet", "#464754"], ["", "Sugilite Genuine", "Sugilite Genuine", "#a1a3b3"], ["", "Kyanite Genuine", "Kyanite Genuine", "#638fb2"], ["", "Indigo", "Indigo", "#45536a"], ["", "Mayan Dark Blue", "Mayan Dark Blue", "#0f5278"], ["", "Indanthrone Blue", "Indanthrone Blue", "#3c79ac"], ["", "Sodalite Genuine", "Sodalite Genuine", "#456783"], ["", "Lapis Lazuli Genuine", "Lapis Lazuli Genuine", "#7391c3"], ["", "French Ultramarine", "French Ultramarine", "#225caa"], ["", "Ultramarine Blue", "Ultramarine Blue", "#0833c7"], ["", "Cobalt Blue", "Cobalt Blue", "#187ec4"], ["", "Phthalo Blue (Green Shade)", "Phthalo Blue (Green Shade)", "#0876b7"], ["", "Lavender", "Lavender", "#7891c3"], ["", "King's Royal Blue", "King's Royal Blue", "#a8c7f9"], ["", "Verditer Blue", "Verditer Blue", "#69a3d7"], ["", "Phthalo Blue (Red Shade)", "Phthalo Blue (Red Shade)", "#0b96cc"], ["", "Prussian Blue", "Prussian Blue", "#1a7eb4"], ["", "Mayan Blue Genuine", "Mayan Blue Genuine", "#06415d"], ["", "Cerulean Blue", "Cerulean Blue", "#3daee3"], ["", "Cerulean Blue, Chromium", "Cerulean Blue, Chromium", "#0587be"], ["", "Manganese Blue Hue", "Manganese Blue Hue", "#0db9e5"], ["", "Phthalo Blue Turquoise", "Phthalo Blue Turquoise", "#1b7689"], ["", "Cobalt Teal Blue", "Cobalt Teal Blue", "#64cad3"], ["", "Phthalo Turquoise", "Phthalo Turquoise", "#098c96"], ["", "Kingman Green Turq. Gen.", "Kingman Green Turq. Gen.", "#83d0c8"], ["", "Ultramarine Turquoise", "Ultramarine Turquoise", "#06898f"], ["", "Sleeping Beauty Turq. Gen.", "Sleeping Beauty Turq. Gen.", "#51c4de"], ["", "Cobalt Turquoise", "Cobalt Turquoise", "#079697"], ["", "Amazonite Genuine", "Amazonite Genuine", "#0bb1a8"], ["", "Blue Apatite Genuine", "Blue Apatite Genuine", "#3a6877"], ["", "Lunar Blue", "Lunar Blue", "#547c8f"], ["", "Cobalt Green Pale", "Cobalt Green Pale", "#3ca498"], ["", "Cobalt Green Deep", "Cobalt Green Deep", "#3b7258"], ["", "Fuchsite Genuine", "Fuchsite Genuine", "#95d3c0"], ["", "Viridian", "Viridian", "#22a186"], ["", "Diopside Genuine", "Diopside Genuine", "#197745"], ["", "Phthalo Green (Blue Shade)", "Phthalo Green (Blue Shade)", "#149578"], ["", "Cascade Green", "Cascade Green", "#2f9e70"], ["", "Jadeite Genuine", "Jadeite Genuine", "#257a53"], ["", "Cobalt Green", "Cobalt Green", "#37a676"], ["", "Spring Green", "Spring Green", "#58bb59"], ["", "Permanent Green Light", "Permanent Green Light", "#07a54e"], ["", "Phthalo Yellow Green", "Phthalo Yellow Green", "#cfe289"], ["", "Permanent Green", "Permanent Green", "#74bd8d"], ["", "Phthalo Green (Yellow Shade)", "Phthalo Green (Yellow Shade)", "#18a26e"], ["", "Hooker's Green", "Hooker's Green", "#4da965"], ["", "Sap Green", "Sap Green", "#799d57"], ["", "Serpentine Genuine", "Serpentine Genuine", "#768f3b"], ["", "Chromium Green Oxide", "Chromium Green Oxide", "#637f5f"], ["", "Green Apatite Genuine", "Green Apatite Genuine", "#50713c"], ["", "Terre Verte", "Terre Verte", "#51826d"], ["", "Deep Sap Green", "Deep Sap Green", "#155248"], ["", "Perylene Green", "Perylene Green", "#1e2a2a"], ["", "Prussian Green", "Prussian Green", "#2c6262"], ["", "Rare Green Earth", "Rare Green Earth", "#4f6b5c"], ["", "Undersea Green", "Undersea Green", "#8a8f65"], ["", "Zoisite Genuine", "Zoisite Genuine", "#49604b"], ["", "Olive Green", "Olive Green", "#b4a25c"], ["", "Green Gold", "Green Gold", "#c3c32e"], ["", "Rich Green Gold", "Rich Green Gold", "#bea32e"], ["", "Nickel Azo Yellow", "Nickel Azo Yellow", "#f7d45b"], ["", "Bronzite Genuine", "Bronzite Genuine", "#dea974"], ["", "Verona Gold Ochre", "Verona Gold Ochre", "#e9c38d"], ["", "Burnt Bronzite Genuine", "Burnt Bronzite Genuine", "#b6786b"], ["", "French Ochre", "French Ochre", "#f7b049"], ["", "Raw Sienna Light", "Raw Sienna Light", "#e4bf4e"], ["", "Burgundy Yellow Ochre", "Burgundy Yellow Ochre", "#f39e3a"], ["", "Chrome Titanate Yellow", "Chrome Titanate Yellow", "#fabc50"], ["", "Yellow Ochre", "Yellow Ochre", "#ebb56a"], ["", "Mars Yellow", "Mars Yellow", "#d69147"], ["", "Yavapai Genuine", "Yavapai Genuine", "#c28868"], ["", "Raw Sienna", "Raw Sienna", "#ce834e"], ["", "Transparent Yellow Oxide", "Transparent Yellow Oxide", "#bc7939"], ["", "Monte Amiata Natural Sienna", "Monte Amiata Natural Sienna", "#eac56d"], ["", "Enviro-Friendly Red Iron Oxide", "Enviro-Friendly Red Iron Oxide", "#a9513a"], ["", "Goethite (Brown Ochre)", "Goethite (Brown Ochre)", "#de9560"], ["", "Quinacridone Deep Gold", "Quinacridone Deep Gold", "#d75229"], ["", "Italian Deep Ochre", "Italian Deep Ochre", "#c6693d"], ["", "Lunar Earth", "Lunar Earth", "#cf8764"], ["", "Burnt Yellow Ochre", "Burnt Yellow Ochre", "#af4a34"], ["", "Garnet Genuine", "Garnet Genuine", "#bc563c"], ["", "Roasted French Ochre", "Roasted French Ochre", "#a04529"], ["", "Burgundy Red Ochre", "Burgundy Red Ochre", "#c54c3e"], ["", "Indian Red", "Indian Red", "#ac6c5a"], ["", "Venetian Red", "Venetian Red", "#cc6f55"], ["", "Italian Burnt Sienna", "Italian Burnt Sienna", "#cd6139"], ["", "Quinacridone Burnt Orange", "Quinacridone Burnt Orange", "#da6638"], ["", "Quinacridone Sienna", "Quinacridone Sienna", "#e05a37"], ["", "Pompeii Red", "Pompeii Red", "#da795d"], ["", "Red Fuchsite Genuine", "Red Fuchsite Genuine", "#b56c6d"], ["", "Terre Ercolano", "Terre Ercolano", "#e6826e"], ["", "Earthy Light Red", "Earthy Light Red", "#c56830"], ["", "Coral Reef", "Coral Reef", "#e38074"], ["", "Minnesota Pipestone Genuine", "Minnesota Pipestone Genuine", "#dd9083"], ["", "Italian Venetian Red", "Italian Venetian Red", "#e2958e"], ["", "English Red Earth", "English Red Earth", "#b77269"], ["", "Red Jasper Genuine", "Red Jasper Genuine", "#bc6c57"], ["", "Hematite Burnt Scarlet Genuine", "Hematite Burnt Scarlet Genuine", "#9a5956"], ["", "Quinacridone Burnt Scarlet", "Quinacridone Burnt Scarlet", "#d26247"], ["", "Perylene Maroon", "Perylene Maroon", "#df6351"], ["", "Sedona Genuine", "Sedona Genuine", "#e77f69"], ["", "Deep Scarlet", "Deep Scarlet", "#e45c49"], ["", "Naphthamide Maroon", "Naphthamide Maroon", "#854339"], ["", "Lunar Red Rock", "Lunar Red Rock", "#986768"], ["", "Piemontite Genuine", "Piemontite Genuine", "#8b4a50"], ["", "Tiger's Eye Genuine", "Tiger's Eye Genuine", "#998260"], ["", "Burnt Tiger's Eye Genuine", "Burnt Tiger's Eye Genuine", "#a37c68"], ["", "Hematite Genuine", "Hematite Genuine", "#947970"], ["", "German Greenish Raw Umber", "German Greenish Raw Umber", "#c6aa91"], ["", "Hematite Violet Genuine", "Hematite Violet Genuine", "#6d464e"], ["", "Mummy Bauxite", "Mummy Bauxite", "#b06c53"], ["", "Permanent Brown", "Permanent Brown", "#ae5f4d"], ["", "Quinacridone Gold", "Quinacridone Gold", "#e3833b"], ["", "Raw Umber Violet", "Raw Umber Violet", "#9d695c"], ["", "Transparent Brown Oxide", "Transparent Brown Oxide", "#864a32"], ["", "Transparent Red Oxide", "Transparent Red Oxide", "#a7563b"], ["", "Fired Gold Ochre", "Fired Gold Ochre", "#a9482e"], ["", "Burnt Sienna Light", "Burnt Sienna Light", "#b76d44"], ["", "Enviro-Friendly Brown Iron Oxide", "Enviro-Friendly Brown Iron Oxide", "#6a4c3a"], ["", "Burnt Sienna", "Burnt Sienna", "#d38b67"], ["", "English Red Ochre", "English Red Ochre", "#b96e4c"], ["", "Burnt Umber", "Burnt Umber", "#785140"], ["", "Enviro-Friendly Yellow Iron Oxide", "Enviro-Friendly Yellow Iron Oxide", "#c67a47"], ["", "Raw Umber", "Raw Umber", "#53473a"], ["", "Sepia", "Sepia", "#91827a"], ["", "Sickerlite Genuine", "Sickerlite Genuine", "#3d3233"], ["", "Van Dyck Brown", "Van Dyck Brown", "#4b453c"], ["", "Bloodstone Genuine", "Bloodstone Genuine", "#403337"], ["", "Lunar Violet", "Lunar Violet", "#434954"], ["", "Neutral Tint", "Neutral Tint", "#554746"], ["", "Graphite Gray", "Graphite Gray", "#6f716d"], ["", "Jane's Grey", "Jane's Grey", "#605a6c"], ["", "Payne's Blue Gray", "Payne's Blue Gray", "#2c3740"], ["", "Payne's Gray", "Payne's Gray", "#566265"], ["", "Alvaro's Caliente Grey", "Alvaro's Caliente Grey", "#8b877d"], ["", "Alvaro's Fresco Grey", "Alvaro's Fresco Grey", "#605f6b"], ["", "Joseph Z's Warm Grey", "Joseph Z's Warm Grey", "#878379"], ["", "Joseph Z's Neutral Grey", "Joseph Z's Neutral Grey", "#7c7f7a"], ["", "Joseph Z's Cool Grey", "Joseph Z's Cool Grey", "#94979b"], ["", "McCracken Black", "McCracken Black", "#6b6a6f"], ["", "Jane's Black (Red/Green)", "Jane's Black (Red/Green)", "#434248"], ["", "Jane's Black (Blue/Orange)", "Jane's Black (Blue/Orange)", "#373037"], ["", "Ivory Black", "Ivory Black", "#56524d"], ["", "Lamp Black", "Lamp Black", "#5f615c"], ["", "Lunar Black", "Lunar Black", "#656562"], ["", "Black Tourmaline Genuine", "Black Tourmaline Genuine", "#415759"], ["", "Gray Titanium", "Gray Titanium", "#aca08a"], ["", "Chinese White", "Chinese White", "#fdfdfb"], ["", "Titanium White", "Titanium White", "#fdfdfb"]]},
 wn:{nombre:'Cotman',marca:'Winsor & Newton',colores:[["346", "Tono de Amarillo Limón", "Lemon Yellow Hue", "#fcf178"], ["119", "Tono Amarillo de Cadmio Pálido", "Cadmium Yellow Pale Hue", "#fee700"], ["266", "Tono de Gutagamba", "Gamboge Hue", "#fed500"], ["109", "Tono Amarillo de Cadmio", "Cadmium Yellow Hue", "#febc3b"], ["090", "Tono de Cadmio Naranja", "Cadmium Orange Hue", "#f58220"], ["103", "Tono Rojo de Cadmio Pálido", "Cadmium Red Pale Hue", "#f48052"], ["095", "Tono Rojo de Cadmio", "Cadmium Red Hue", "#f04938"], ["098", "Tono Rojo de Cadmio Oscuro", "Cadmium Red Deep Hue", "#dc1e33"], ["003", "Tono de Carmesí Alizarina", "Alizarin Crimson Hue", "#ae1e2c"], ["502", "Rosa Permanente", "Permanent Rose", "#ef528b"], ["580", "Tono de Granza Rosa", "Rose Madder Hue", "#f05675"], ["544", "Laca Púrpura", "Purple Lake", "#831b57"], ["398", "Malva", "Mauve", "#9f258e"], ["231", "Violeta Dioxacina", "Dioxazine Violet", "#4e2d83"], ["660", "Ultramar", "Ultramarine", "#1e4498"], ["179", "Tono de Azul de Cobalto", "Cobalt Blue Hue", "#0377be"], ["139", "Tono de Azul Cerúleo", "Cerulean Blue Hue", "#1da8e0"], ["654", "Turquesa", "Turquoise", "#00aab8"], ["327", "Azul Intenso (Azul Ftalo)", "Intense Blue (Phthalo Blue)", "#243b7b"], ["538", "Azul de Prusia", "Prussian Blue", "#184479"], ["329", "Verde Intenso (Verde Ftalo)", "Intense Green (Phthalo Green)", "#008553"], ["696", "Tono de Viridiano", "Viridian Hue", "#008169"], ["235", "Esmeralda", "Emerald", "#7ac79b"], ["312", "Verde de Hooker Oscuro", "Hooker’s Green Dark", "#1f3d2c"], ["314", "Verde de Hooker Claro", "Hooker’s Green Light", "#068643"], ["599", "Verde Vejiga", "Sap Green", "#539542"], ["552", "Tierra de Siena Natural", "Raw Sienna", "#dc8326"], ["744", "Ocre Amarillo", "Yellow Ochre", "#c7912b"], ["554", "Tierra de Sombra Natural", "Raw Umber", "#4b351c"], ["074", "Tierra de Siena Tostada", "Burnt Sienna", "#741915"], ["362", "Rojo Claro", "Light Red", "#9c3320"], ["317", "Rojo Indio", "Indian Red", "#712228"], ["676", "Pardo Van Dyck", "Vandyke Brown", "#55240e"], ["076", "Tierra de Sombra Tostada", "Burnt Umber", "#562c0d"], ["609", "Sepia", "Sepia", "#211409"], ["322", "Índigo", "Indigo", "#041b31"], ["465", "Gris de Payne", "Payne’s Gray", "#1a2a38"], ["331", "Negro de Marfil", "Ivory Black", "#1b1a19"], ["337", "Negro de Humo", "Lamp Black", "#0e0e0e"], ["150", "Blanco de China", "Chinese White", "#fbfbf8"]]}
};
const ACUARELA = (function () {
  const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  function lab(h) {
    const [r, g, b] = hexRgb(h).map(v => { v /= 255; return v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92; });
    const f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
    const x = f((r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047), y = f(r * 0.2126 + g * 0.7152 + b * 0.0722), z = f((r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  const C = new Map(), labc = h => { h = h.toLowerCase(); let v = C.get(h); if (!v) { v = lab(h); C.set(h, v); } return v; };
  const nombre = c => (c[0] ? c[0] + ' · ' : '') + c[1];
  // La pintura de la carta más parecida a un color: [pintura, exacta]
  function pintura(carta, h) {
    if (!CARTAS[carta] || !/^#[0-9a-f]{6}$/i.test(h || '')) return null;
    const L = CARTAS[carta].colores, ex = L.find(c => c[3].toLowerCase() === h.toLowerCase()); if (ex) return [ex, true];
    const a = labc(h); let mejor = null, d0 = 1e9;
    for (const c of L) { if (/^Crep/.test(c[1])) continue; const b = labc(c[3]), d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; if (d < d0) { d0 = d; mejor = c; } }
    return [mejor, d0 < 1];
  }
  // Colores de la carta ordenados de claro a oscuro
  const ordenada = carta => [...CARTAS[carta].colores].sort((x, y) => labc(y[3])[0] - labc(x[3])[0]);
  // Kit 1.9 (Mosaicos 3.21): nombre de un color que no está en ninguna paleta ni carta («Otro color», colores viejos):
  // el más parecido de una lista [[nombre, hex]] si se le parece (≈), y si no, una descripción por su tono y su claridad
  const en = () => typeof INGLES !== 'undefined' && !!INGLES;
  function describir(h) {
    if (!/^#[0-9a-f]{6}$/i.test(h || '')) return en() ? 'colour' : 'color';
    const [L, a, b] = labc(h), C = Math.hypot(a, b), H = (Math.atan2(b, a) * 180 / Math.PI + 360) % 360;
    const E = en();
    if (C < 10) return L > 90 ? (E ? 'white' : 'blanco') : L < 22 ? (E ? 'black' : 'negro') : (E ? (L > 65 ? 'light grey' : L < 40 ? 'dark grey' : 'grey') : (L > 65 ? 'gris claro' : L < 40 ? 'gris oscuro' : 'gris'));
    // Tonos (ángulo en Lab): marrón y ocre son naranjas y amarillos oscuros o apagados
    const T = [[20, 'rosa', 'pink'], [45, 'rojo', 'red'], [70, 'naranja', 'orange'], [100, 'amarillo', 'yellow'], [135, 'verde amarillento', 'yellow-green'], [175, 'verde', 'green'], [215, 'verde turquesa', 'turquoise green'], [250, 'azul turquesa', 'turquoise blue'], [300, 'azul', 'blue'], [330, 'violeta', 'violet'], [361, 'rosa', 'pink']];
    let k = T.findIndex(t => H < t[0]); let n = T[k][E ? 2 : 1];
    if (H >= 45 && H < 100 && L < 55) n = E ? 'brown' : 'marrón';
    else if (H >= 70 && H < 100 && C < 45) n = E ? 'ochre' : 'ocre';
    if (n === 'rosa' && L < 45) n = E ? 'crimson' : 'granate';
    const mod = L > 75 ? (E ? 'light ' : ' claro') : L < 35 ? (E ? 'dark ' : ' oscuro') : '';
    return E ? mod + n : n + mod;
  }
  function parecido(h, lista) {
    if (!/^#[0-9a-f]{6}$/i.test(h || '')) return null;
    const x = lista.find(c => String(c[1]).toLowerCase() === h.toLowerCase()); if (x) return x[0];
    const A = labc(h); let m = null, d0 = 1e9;
    for (const [n, c] of lista) { if (!/^#[0-9a-f]{6}$/i.test(c || '')) continue; const B = labc(c), d = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); if (d < d0) { d0 = d; m = n; } }
    return m && d0 < 12 ? '≈ ' + m : null;
  }
  // El nombre que se enseña: exacto en la lista, el más parecido (≈) o la descripción; nunca solo «color»
  const nombreLibre = (h, lista) => parecido(h, lista || []) || describir(h);
  // ---- Kit 1.10 (Mosaicos 3.36) · Aguadas de una sola pintura y recetas de mezcla ----
  // Una pintura con más o menos agua sobre el papel blanco: de la pintura tal cual (w = 0) al blanco del papel (w = 1).
  // Es un modelo sencillo (la capa deja pasar más luz cuanta más agua lleva); en el papel hay que probarlo.
  const PAPEL = '#fffdf8';
  const lin = h => hexRgb(h).map(v => { v /= 255; return v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92; });
  const hexDe = L => '#' + L.map(v => { v = Math.max(0, Math.min(1, v)); v = v > 0.0031308 ? 1.055 * Math.pow(v, 1 / 2.4) - 0.055 : 12.92 * v; return Math.round(v * 255).toString(16).padStart(2, '0'); }).join('');
  const PL = lin(PAPEL), piso = v => Math.max(v, 0.002);
  const aguar = (L, w) => L.map((v, i) => Math.pow(piso(v), 1 - w) * Math.pow(PL[i], w));
  const labLin = ([r, g, b]) => { const f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; const x = f((r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047), y = f(r * 0.2126 + g * 0.7152 + b * 0.0722), z = f((r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  const AGUAS = [[0.78, 'con mucha agua'], [0.5, 'a media agua'], [0, 'con poca agua']];
  const AG = new Map([[PAPEL, { papel: true, n: 'Blanco del papel' }]]);
  // Las cuatro aguadas de una pintura, de clara a oscura: [nombre, color]. La primera es el blanco del papel (no se pinta).
  function aguadas(nombre, hex) {
    hex = hex.toLowerCase(); const L = lin(hex), o = [['Blanco del papel', PAPEL]];
    // Las tres aguadas quedan a la misma distancia de claridad entre el papel y la pintura (así se distinguen en el papel)
    const L0 = labc(hex)[0], Lp = labc(PAPEL)[0], conL = Lt => { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (labLin(aguar(L, m))[0] < Lt) a = m; else b = m; } return (a + b) / 2; };
    AGUAS.forEach(([, t], i) => { const h = i < 2 ? hexDe(aguar(L, conL(L0 + (Lp - L0) * (2 - i) / 3))) : hex, n = `${nombre}, ${t}`; if (h !== PAPEL) AG.set(h, { base: hex, n, agua: t }); o.push([n, h]); });
    return o;
  }
  // La pintura oscura de una carta que más se parece a un color (para las paletas de una sola pintura): lo bastante oscura
  // para que sus aguadas se distingan, y contando más el tono que la claridad
  function oscura(carta, h) {
    if (!CARTAS[carta]) return null; const a = labc(h); let m = null, d0 = 1e9;
    for (const c of CARTAS[carta].colores) { if (/^Crep/.test(c[1])) continue; const b = labc(c[3]); if (b[0] > 54) continue; const Ca = Math.hypot(a[1], a[2]), Cb = Math.hypot(b[1], b[2]), dH = Math.sqrt(Math.max(0, (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 - (Ca - Cb) ** 2)), d = Math.hypot(0.3 * (a[0] - b[0]), 0.5 * (Ca - Cb), dH); if (d < d0) { d0 = d; m = c; } }
    return m || pintura(carta, h)[0];
  }
  // Si un color es una aguada de las de arriba: { base, n, agua } o { papel }; si no, null
  const aguada = h => AG.get(String(h || '').toLowerCase()) || null;
  // El nombre de una aguada: el suyo o, con una carta, el de su pintura («≈» si es la más parecida) y el agua; null si no es una aguada
  function nombreAguada(carta, h) { const a = aguada(h); if (!a) return null; if (a.papel || !CARTAS[carta]) return a.n; const q = pintura(carta, a.base); return `${q[1] ? '' : '≈ '}${nombre(q[0])}, ${a.agua}`; }
  // ---- Kit 1.25 (Mosaicos 6.1) · Pigmentos: qué hay dentro de cada pintura ----
  // Sale del nombre de la pintura (en inglés), no de la etiqueta del tubo: es una orientación. Cada regla da el código del
  // Colour Index (PB29…), si es transparente (T), semitransparente (S) u opaca (O), si mancha el papel (m: 0 se levanta,
  // 1 algo, 2 mancha), si granula (g: 0 no, 1 algo, 2 mucho) y si la pintura lleva varios pigmentos (v). La primera que encaja manda.
  const REGLAS_PIG = [
    [/genuine|\bgen\.|lapis/, { t: 'S', m: 0, g: 2, cod: 'mineral' }],
    [/twilight|moonglow|shadow violet|lunar (blue|violet)/, { v: 1, g: 2 }],
    [/\bhue\b|jane's|joseph z|alvaro|payne|neutral tint|davy|sepia|van ?dyc?ke?|indigo|hooker|sap green|olive green|undersea|shadow violet|moonglow|lunar (blue|violet)|naples|jaune|lavender|wisteria|^pink$|opera|mauve|purple lake|bordeaux|rose madder perm|perm(\.|anent) alizarin|prussian green|cascade green|green gold|deep sap|king's royal|^turquoise|turquoise (blue|green)$|spring green|permanent green|yellowish green|phthalo yellow green|imperial purple|quinacridone gold/, { v: 1 }],
    [/\(phthalo\)/, { cod: 'PB15', t: 'T', m: 2, g: 0 }],
    [/rose of ultram|ultramarine (red|violet)/, { cod: 'PV15', t: 'T', m: 0, g: 2 }],
    [/ultram/, { cod: 'PB29', t: 'T', m: 0, g: 2 }],
    [/cerulean/, { cod: 'PB35', t: 'O', m: 0, g: 2 }],
    [/cobalt (blue violet|violet)/, { cod: 'PV14', t: 'S', m: 0, g: 2 }],
    [/cobalt (teal|turquoise|green)/, { cod: 'PG50', t: 'S', m: 0, g: 1 }],
    [/cobalt blue/, { cod: 'PB28', t: 'T', m: 0, g: 1 }],
    [/aureolin/, { cod: 'PY40', t: 'T', m: 0, g: 1 }],
    [/manganese violet/, { cod: 'PV16', t: 'S', m: 0, g: 1 }],
    [/phthalo|intense (blue|green)/, { cod: /green/, t: 'T', m: 2, g: 0 }],
    [/prussian/, { cod: 'PB27', t: 'T', m: 2, g: 0 }],
    [/indanthrone/, { cod: 'PB60', t: 'T', m: 1, g: 0 }],
    [/quinacridone|permanent rose/, { cod: 'PV19', t: 'T', m: 2, g: 0 }],
    [/perylene/, { cod: 'PR179', t: 'T', m: 2, g: 0 }],
    [/transparent pyrrol/, { cod: 'PO71', t: 'T', m: 1, g: 0 }],
    [/pyrrol/, { cod: 'PR254', t: 'S', m: 1, g: 0 }],
    [/anthraquin|naphthamide/, { cod: 'PR177', t: 'T', m: 1, g: 0 }],
    [/dioxazine|carbazole|blue violet/, { cod: 'PV23', t: 'T', m: 2, g: 0 }],
    [/potter/, { cod: 'PR233', t: 'S', m: 0, g: 2 }],
    [/bismuth/, { cod: 'PY184', t: 'O', m: 0, g: 0 }],
    [/nickel titanate/, { cod: 'PY53', t: 'O', m: 0, g: 0 }],
    [/chrome titanate/, { cod: 'PBr24', t: 'O', m: 0, g: 0 }],
    [/buff/, { cod: 'PW6', t: 'O', m: 0, g: 0 }],
    [/white/, { cod: 'PW6', t: 'O', m: 0, g: 0 }],
    [/transparent (yellow|red|brown) oxide/, { cod: 'PR101', t: 'T', m: 1, g: 0 }],
    [/sienna|umber/, { cod: 'PBr7', t: 'S', m: 0, g: 1 }],
    [/ochre|yellow iron oxide|mars yellow|goethite|verona/, { cod: 'PY42', t: 'S', m: 0, g: 1 }],
    [/iron oxide|english red|light red|indian red|venetian|pompeii|terre ercolano|earth|red oxide/, { cod: 'PR101', t: 'S', m: 0, g: 1 }],
    [/viridian/, { cod: 'PG18', t: 'T', m: 0, g: 1 }],
    [/terre verte/, { cod: 'PG23', t: 'T', m: 0, g: 1 }],
    [/chromium green/, { cod: 'PG17', t: 'O', m: 0, g: 1 }],
    [/graphite/, { cod: 'PBk10', t: 'O', m: 0, g: 2 }],
    [/lamp black/, { cod: 'PBk6', t: 'O', m: 1, g: 0 }],
    [/ivory black/, { cod: 'PBk9', t: 'S', m: 0, g: 1 }],
    [/oxide black|lunar black/, { cod: 'PBk11', t: 'O', m: 0, g: 2 }],
    [/hansa|azo yellow|lemon|transparent yellow|permanent yellow|isoindoline|quinophthalone|new gamboge|nickel azo|indian yellow|gamboge/, { t: 'T', m: 1, g: 0 }],
    [/alizarin/, { cod: 'PR83', t: 'T', m: 2, g: 0 }]
  ];
  const PG = new Map();
  // Lo que se sabe de una pintura [número, nombre, nombre en inglés, color]: { cod, t, m, g, v }; los campos que faltan no se saben
  function pigmento(c) {
    if (!c) return {}; const k = String(c[2] || c[1]); if (PG.has(k)) return PG.get(k);
    const n = k.toLowerCase(); let r = {};
    for (const [re, p] of REGLAS_PIG) if (re.test(n)) { r = Object.assign({}, p); break; }
    if (r.cod instanceof RegExp) r.cod = r.cod.test(n) ? 'PG7' : 'PB15';
    PG.set(k, r); return r;
  }
  // En palabras, sin depender del color: «PB29 · transparente · granula · se levanta»
  function pigmentoTxt(c, en) {
    const p = pigmento(c), o = [], E = (es, ing) => en ? ing : es;
    if (p.cod === 'mineral') o.push(E('mineral natural', 'natural mineral')); else if (p.cod) o.push(p.cod);
    if (p.v) o.push(E('varios pigmentos', 'several pigments'));
    if (p.t) o.push({ T: E('transparente', 'transparent'), S: E('semitransparente', 'semi-transparent'), O: E('opaca', 'opaque') }[p.t]);
    if (p.g === 2) o.push(E('granula mucho', 'granulates strongly')); else if (p.g === 1) o.push(E('granula algo', 'granulates a little'));
    if (p.m === 2) o.push(E('mancha: no se corrige', 'staining: cannot be lifted')); else if (p.m === 0) o.push(E('se levanta', 'lifts'));
    return o.join(' · ');
  }
  // Las pinturas de una carta que granulan (para el aspecto de azulejo), de más a menos
  const granulan = carta => CARTAS[carta] ? CARTAS[carta].colores.filter(c => (pigmento(c).g || 0) > 0 && !/^Crep/.test(c[1])).sort((a, b) => pigmento(b).g - pigmento(a).g) : [];
  // Penalización de una pintura con varios pigmentos en las recetas (más de dos o tres pigmentos en el pocillo ensucian la mezcla)
  const PEN = c => pigmento(c).v ? 2.5 : 0;
  // Receta de un color con las pinturas de una carta (o solo con las de «mias», si hay al menos dos):
  // una pintura con más o menos agua o, si no llega, dos pinturas mezcladas (las partes) y el agua.
  // La mezcla se calcula como la de dos filtros (lo que deja pasar una por lo que deja pasar la otra): es una orientación.
  const DIL = [[0, 'con poca agua'], [0.3, 'con algo de agua'], [0.55, 'con bastante agua'], [0.78, 'con mucha agua']];
  const RC = new Map();
  function receta(carta, h, mias) {
    if (!CARTAS[carta] || !/^#[0-9a-f]{6}$/i.test(h || '')) return null;
    const ag = aguada(h);
    if (ag) { if (ag.papel) return { t: 'papel' }; const r = pintura(carta, ag.base); return { t: 'una', a: r[0], d: r[1] ? 0 : 10, agua: ag.agua }; }
    let P = CARTAS[carta].colores.filter(c => !/^Crep/.test(c[1]) && labc(c[3])[0] < 93);
    const M = mias && mias.size >= 2 ? P.filter(c => mias.has(c[3].toLowerCase())) : [];
    if (M.length >= 2) P = M;
    const k = [carta, h.toLowerCase(), M.length >= 2 ? M.map(c => c[3]).join() : ''].join('|'); if (RC.has(k)) return RC.get(k);
    const T = labc(h), dE = A => Math.hypot(A[0] - T[0], A[1] - T[1], A[2] - T[2]);
    const prueba = Lm => { let m = null; for (const [w, t] of DIL) { const d = dE(labLin(aguar(Lm, w))); if (!m || d < m.d) m = { d, agua: t }; } return m; };
    const S = P.map(c => { const L = lin(c[3]), q = prueba(L); return Object.assign({ c, L, s: q.d + PEN(c) }, q); }).sort((x, y) => x.s - y.s);   // kit 1.25: mejor una pintura de un solo pigmento
    let r = { t: 'una', a: S[0].c, d: S[0].d, agua: S[0].agua, s: S[0].s };
    if (r.d > 5) {
      const C = S.slice(0, 20); let m = null;
      for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) for (const [pa, pb] of [[1, 1], [2, 1], [1, 2], [3, 1], [1, 3]]) {
        const q = pa / (pa + pb), e = prueba(C[i].L.map((v, n) => Math.pow(piso(v), q) * Math.pow(piso(C[j].L[n]), 1 - q)));
        const sc = e.d + PEN(C[i].c) + PEN(C[j].c);
        if (!m || sc < m.s) m = pa >= pb ? { t: 'mezcla', a: C[i].c, b: C[j].c, pa, pb, d: e.d, agua: e.agua, s: sc } : { t: 'mezcla', a: C[j].c, b: C[i].c, pa: pb, pb: pa, d: e.d, agua: e.agua, s: sc };
      }
      if (m && m.s < r.s - 2.5) r = m;
    }
    RC.set(k, r); return r;
  }
  // La receta en palabras («≈» si se queda lejos del color)
  function recetaTxt(r) {
    if (!r) return '';
    if (r.t === 'papel') return 'el blanco del papel (no se pinta)';
    const lejos = r.d > 9 ? '≈ ' : '';
    if (r.t === 'una') return `${lejos}${nombre(r.a)}, ${r.agua}`;
    return `${lejos}${nombre(r.a)} + ${nombre(r.b)} (${r.pa === r.pb ? 'a partes iguales' : `${r.pa} partes y ${r.pb === 1 ? '1 parte' : r.pb + ' partes'}`}), ${r.agua}`;
  }
  return { pintura, nombre, ordenada, claridad: h => labc(h)[0], n9: h => Math.max(1, Math.min(9, Math.round(1 + (100 - labc(h)[0]) * 8 / 100))), describir, parecido, nombreLibre, PAPEL, aguadas, aguada, nombreAguada, oscura, receta, recetaTxt, pigmento, pigmentoTxt, granulan };
})();
if (typeof module !== 'undefined') module.exports = { CARTAS, ACUARELA };
/* ===== Kit de dibujo · Mi caja de pinturas (kit 1.18, Mosaicos 3.90 · © 2026 Carlos Moreno Otto) =====
   La marca de acuarela y las pinturas que tienes son tuyas, no de un dibujo: se guardan una sola vez para toda la app
   (mosaicos-pinturas-v1: { carta, mias: { carta: [colores] } }) y se cambian en Ajustes › Mi caja de pinturas.
   Antes (kit 1.10 a 1.17) iban en el estado de cada colección (estrellas-v1, rosetas-v1, alicatados-v1: carta y mias);
   la primera vez se juntan aquí.
   CAJA.carta(), CAJA.mias(carta) (Set), CAJA.poner({ carta, mias }) y CAJA.enlazar(EST): EST.carta y EST.mias pasan
   a leer y escribir la caja (no se guardan ya en la colección). CAJA.montar(caja) pone el apartado de Ajustes.
   Al cambiar, avisa con el evento «mosaicos-caja» (detalle: { antes, carta }). Necesita CARTAS y ACUARELA (acuarela.js). */
const CAJA = (function () {
  const CLAVE = 'mosaicos-pinturas-v1', VIEJAS = ['alicatados-v1', 'estrellas-v1', 'rosetas-v1'];
  const leer = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  let C = null;
  function cargar() {
    if (C) return C;
    C = leer(CLAVE);
    if (!C || typeof C !== 'object') {
      // Primera vez: se juntan la marca y las pinturas que hubiera en cada colección
      C = { carta: '', mias: {} };
      for (const k of VIEJAS) {
        const e = leer(k); if (!e || typeof e !== 'object') continue;
        if (!C.carta && typeof CARTAS !== 'undefined' && CARTAS[e.carta]) C.carta = e.carta;
        for (const [c, L] of Object.entries(e.mias || {})) if (Array.isArray(L)) C.mias[c] = [...new Set((C.mias[c] || []).concat(L.map(h => String(h).toLowerCase())))];
      }
      guardar();
    }
    C.mias = C.mias && typeof C.mias === 'object' ? C.mias : {};
    return C;
  }
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(C)); } catch (e) { } }
  const carta = () => { const k = cargar().carta; return typeof CARTAS !== 'undefined' && CARTAS[k] ? k : ''; };
  const mias = k => new Set(((cargar().mias || {})[k == null ? carta() : k] || []).map(h => String(h).toLowerCase()));
  function poner(o) {
    cargar(); const antes = carta();
    if (o.carta != null) C.carta = typeof CARTAS !== 'undefined' && CARTAS[o.carta] ? o.carta : '';
    if (o.mias) C.mias = Object.assign({}, o.mias);
    guardar();
    try { window.dispatchEvent(new CustomEvent('mosaicos-caja', { detail: { antes, carta: carta() } })); } catch (e) { }
  }
  // Otra pestaña o la portada cambian la caja: se vuelve a leer
  try { window.addEventListener('storage', e => { if (e.key === CLAVE) { C = null; const k = carta(); window.dispatchEvent(new CustomEvent('mosaicos-caja', { detail: { antes: k, carta: k } })); } }); } catch (e) { }
  // EST.carta y EST.mias de una colección pasan a ser los de la caja (sin guardarse en la colección)
  function enlazar(EST) {
    if (!EST || typeof EST !== 'object') return EST;
    cargar(); delete EST.carta; delete EST.mias;
    Object.defineProperty(EST, 'carta', { get: carta, set: v => poner({ carta: v }), enumerable: false, configurable: true });
    Object.defineProperty(EST, 'mias', { get: () => cargar().mias, set: v => poner({ mias: v || {} }), enumerable: false, configurable: true });
    return EST;
  }

  // ---- Ajustes › Mi caja de pinturas ----
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Bilingüe con tr(es, en) de la página (en las colecciones, INGLES no toca lo que ya está en inglés)
  const L = (es, en) => typeof tr === 'function' ? tr(es, en) : es;
  function montar(caja) {
    if (!caja || typeof CARTAS === 'undefined') return;
    caja.innerHTML = `<p class="muted" style="margin:0 0 6px">${L('La marca de acuarela con la que pintas y las pinturas que tienes. Valen para todos los dibujos: en Pintar, la paleta «Con mis pinturas», el pincel, las mezclas y la lista de la compra usan las tuyas.', 'The watercolour brand you paint with and the paints you own. They apply to every drawing: in Paint, the «With my paints» palette, the brush, the mixes and the shopping list use yours.')}</p>
      <p style="margin:0 0 4px" id="caja-h">${L('Marca', 'Brand')}</p>
      <div class="ops" role="group" aria-labelledby="caja-h" id="caja-cartas"><button data-cv="">${L('Ninguna', 'None')}</button>${Object.entries(CARTAS).map(([k, v]) => `<button data-cv="${k}">${esc(v.nombre)}${k === 'wn' ? ' (W&amp;N)' : ''}</button>`).join('')}</div>
      <div id="caja-pint" hidden>
        <p class="mt" style="margin-bottom:4px" id="caja-n"></p>
        <label class="kit-campo caja-buscar"><span>${L('Buscar una pintura', 'Find a paint')}</span><input type="search" id="caja-q" autocomplete="off" enterkeyhint="search"></label>
        <label class="fila"><input type="checkbox" id="caja-solo"> ${L('Ver solo las que tengo', 'Show only the ones I own')}</label>
        <p class="muted" style="margin:0 0 4px">${L('De claro a oscuro. El número es la claridad: 1, muy clara; 9, muy oscura.', 'From light to dark. The number is the lightness: 1, very light; 9, very dark.')}</p>
        <div class="caja-l" id="caja-l" role="group" aria-labelledby="caja-n"></div>
        <p class="muted" id="caja-vacia" hidden></p>
        <div class="ops mt"><button id="caja-nada">${L('Quitar todas', 'Untick all')}</button></div>
      </div>
      <p class="muted" id="caja-msg" role="status" aria-live="polite" style="margin:4px 0 0"></p>`;
    const $ = id => caja.querySelector('#' + id);
    let hecha = null;
    function pintar() {
      const k = carta(), M = mias(k);
      $('caja-cartas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cv === k));
      $('caja-pint').hidden = !k; if (!k) return;
      const K = CARTAS[k], n = K.colores.length;
      $('caja-n').textContent = M.size ? L(`Tus pinturas de ${K.nombre}: ${M.size} de ${n}`, `Your ${K.nombre} paints: ${M.size} of ${n}`) : L(`Marca las pinturas de ${K.nombre} que tienes (${n})`, `Tick the ${K.nombre} paints you own (${n})`);
      if (hecha !== k) {
        hecha = k;
        $('caja-l').innerHTML = ACUARELA.ordenada(k).map(c => { const nm = ACUARELA.nombre(c), h = c[3].toLowerCase(), v = ACUARELA.n9(h);
          return `<label class="fila" data-q="${esc(nm.toLowerCase())}"><input type="checkbox" data-h="${h}" aria-label="${esc(nm)}, ${L('claridad', 'lightness')} ${v}"><i style="background:${h}" aria-hidden="true"></i><span translate="no">${esc(nm)}</span><b class="cl" aria-hidden="true">${v}</b></label>`; }).join('');
      }
      $('caja-l').querySelectorAll('input').forEach(x => { x.checked = M.has(x.dataset.h); });
      $('caja-nada').disabled = !M.size; filtrar();
    }
    function filtrar() {
      const q = $('caja-q').value.trim().toLowerCase(), solo = $('caja-solo').checked; let n = 0;
      $('caja-l').querySelectorAll('label').forEach(l => { const v = (!q || l.dataset.q.includes(q)) && (!solo || l.querySelector('input').checked); l.hidden = !v; if (v) n++; });
      $('caja-vacia').hidden = n > 0; $('caja-vacia').textContent = solo && !q ? L('Aún no has marcado ninguna pintura.', 'You have not ticked any paint yet.') : L('Ninguna pintura con ese nombre.', 'No paint with that name.');
    }
    const decir = t => { $('caja-msg').textContent = t; };
    $('caja-cartas').onclick = e => { const b = e.target.closest('button'); if (!b) return; poner({ carta: b.dataset.cv }); pintar(); decir(b.dataset.cv ? L(`Marca elegida: ${CARTAS[b.dataset.cv].nombre}.`, `Brand chosen: ${CARTAS[b.dataset.cv].nombre}.`) : L('Sin marca de acuarela.', 'No watercolour brand.')); };
    $('caja-l').onchange = e => { const x = e.target; if (!x.dataset || !x.dataset.h) return; const k = carta(), M = mias(k); if (x.checked) M.add(x.dataset.h); else M.delete(x.dataset.h);
      poner({ mias: Object.assign({}, cargar().mias, { [k]: [...M] }) }); pintar(); decir(M.size === 1 ? L('1 pintura marcada.', '1 paint ticked.') : L(`${M.size} pinturas marcadas.`, `${M.size} paints ticked.`)); };
    $('caja-nada').onclick = () => { const k = carta(); poner({ mias: Object.assign({}, cargar().mias, { [k]: [] }) }); pintar(); decir(L('Ninguna pintura marcada.', 'No paint ticked.')); };
    $('caja-q').oninput = filtrar; $('caja-solo').onchange = filtrar;
    window.addEventListener('mosaicos-caja', () => pintar());
    pintar();
  }
  return { carta, mias, poner, enlazar, montar, CLAVE };
})();
if (typeof module !== 'undefined') module.exports = { CAJA };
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
/* ===== Kit de dibujo · lo común de las apps de dibujo geométrico (© 2026 Carlos Moreno Otto) =====
   Un solo código para Estrellas y Rosetas (y la app que las una): dibujar en SVG, guardar la imagen, el dibujo fijo
   arriba en el móvil, la pantalla encendida, el zoom, «Tu papel», la plantilla en PDF (también en hojas A4).
   La fuente buena está en estrellas/src/dibujo; las demás apps llevan una copia (ver LEEME.md). */
const DIBUJO = (function () {
  const $ = id => document.getElementById(id);
  const REDUCIR = matchMedia('(prefers-reduced-motion: reduce)');
  const TACTIL = matchMedia('(pointer: coarse)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cm = v => v.toFixed(1).replace('.', ',') + ' cm';
  const anunciar = t => { const a = $('anuncio'); if (!a) return; a.textContent = ''; setTimeout(() => a.textContent = t, 40); };

  // ---------- Dibujo en SVG (coordenadas matemáticas: la y hacia arriba) ----------
  const f = v => (+v).toFixed(4);
  function el(e, cls, extra) {
    extra = extra || '';
    if (e.t === 'l') return `<line class="${cls}" x1="${f(e.a.x)}" y1="${f(-e.a.y)}" x2="${f(e.b.x)}" y2="${f(-e.b.y)}"${extra}/>`;
    if (e.t === 'c') return `<circle class="${cls}" cx="${f(e.c.x)}" cy="${f(-e.c.y)}" r="${f(e.r)}"${extra}/>`;
    if (e.t === 'k') { const p1 = GEO.pol(e.r, e.a1), p2 = GEO.pol(e.r, e.a2); return `<path class="${cls}" d="M${f(e.c.x + p1.x)} ${f(-(e.c.y + p1.y))}A${f(e.r)} ${f(e.r)} 0 ${e.a2 - e.a1 > 180 ? 1 : 0} 0 ${f(e.c.x + p2.x)} ${f(-(e.c.y + p2.y))}"${extra}/>`; }
    if (e.t === 'x') { const q = GEO.add(e.p, GEO.pol(0.1, e.d)); return `<text class="rot" x="${f(q.x)}" y="${f(-q.y + 0.04)}" font-size=".11" text-anchor="middle">${e.s}</text>`; }
    return `<${e.z ? 'polygon' : 'polyline'} class="${cls}" points="${e.v.map(p => f(p.x) + ',' + f(-p.y)).join(' ')}"${extra}/>`;
  }
  // Los pasos hasta el i: lápiz y rotulador ya hechos (c0, t0), lo de este paso (c1, t1) y sus marcas.
  // o.anim: dibujar lo nuevo poco a poco; o.lapiz === false: sin las líneas de lápiz; o.rotulosAntes === false: las letras solo en su paso
  function capasDe(pasos, i, o) {
    o = o || {};
    const cur = pasos[i] || {}, anim = o.anim && !REDUCIR.matches ? ' pathLength="1"' : '';
    let c = '', t = '';
    for (let k = 0; k < i; k++) { if (o.lapiz !== false) (pasos[k].cons || []).forEach(e => { if (e.t !== 'x' || o.rotulosAntes !== false) c += el(e, 'c0'); }); (pasos[k].tinta || []).forEach(e => t += el(e, 't0')); }
    if (cur.fin) { if (o.lapiz === false) c = ''; return c + t; }
    let c1 = '', t1 = '';
    (cur.cons || []).forEach(e => c1 += el(e, 'c1' + (anim ? ' nuevo' : ''), anim));
    (cur.tinta || []).forEach(e => t1 += el(e, 't1' + (anim ? ' nuevo' : ''), anim));
    let m = '';
    // Dónde empieza y acaba cada tramo de rotulador de este paso (extremos que no siguen en otro tramo del mismo paso)
    const ext = [], extK = e => [GEO.add(e.c, GEO.pol(e.r, e.a1)), GEO.add(e.c, GEO.pol(e.r, e.a2))];
    (cur.tinta || []).forEach(e => { if (e.t === 'l') ext.push(e.a, e.b); else if (e.t === 'k') ext.push(...extK(e)); else if (e.t === 'p' && !e.z) ext.push(e.v[0], e.v[e.v.length - 1]); });
    const usos = q => (cur.tinta || []).reduce((n, e) => n + (e.t === 'l' ? [e.a, e.b] : e.t === 'k' ? extK(e) : e.t === 'p' ? (e.z ? e.v.concat(e.v) : e.v.slice(1, -1).concat(e.v.slice(1, -1), [e.v[0], e.v[e.v.length - 1]])) : []).filter(p => GEO.dist(p, q) < 1e-4).length, 0);
    const vistos = [];
    ext.forEach(q => { if (vistos.some(v => GEO.dist(v, q) < 1e-4)) return; vistos.push(q); if (usos(q) === 1) m += `<rect class="mt" x="${f(q.x - .02)}" y="${f(-q.y - .02)}" width=".04" height=".04"/>`; });
    (cur.cuadros || []).forEach(q => m += `<rect class="mc" x="${f(q.x - .028)}" y="${f(-q.y - .028)}" width=".056" height=".056"/>`);
    (cur.compas || []).forEach(q => m += `<circle class="mc" cx="${f(q.x)}" cy="${f(-q.y)}" r=".04"/><circle class="mp" cx="${f(q.x)}" cy="${f(-q.y)}" r=".012"/>`);
    return c + c1 + t + t1 + m;
  }
  const tintaFinal = pat => { let t = ''; pat.pasos.forEach(p => (p.tinta || []).forEach(e => t += el(e, 't0'))); return t; };

  // ---------- Guardar la imagen: SVG → PNG de 2000 px por el lado largo, con los colores escritos ----------
  // o.trazo: grosor de las líneas de rotulador en unidades del dibujo (por defecto, proporcional a la vista)
  // kit 1.14 · o.transparente: PNG sin fondo (para pegarlo sobre otra cosa); o.jpg: JPG (siempre con el fondo del papel, el JPG no tiene transparencia)
  function imagen(cuerpo, vb, o) {
    o = o || {};
    const css = getComputedStyle(document.documentElement), v = n => css.getPropertyValue(n).trim();
    const [bx, by, bw, bh] = vb.split(' ').map(Number), k = (o.px || 2000) / Math.max(bw, bh), W = Math.round(bw * k), H = Math.round(bh * k);
    const trazo = o.trazo || 0.012 * Math.max(bw, bh) / 2.34;
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bx} ${by} ${bw} ${bh}" width="${W}" height="${H}"><style>.cinta-g .t0{stroke:var(--d-tinta);stroke-width:var(--cw);stroke-linecap:var(--cap,round);stroke-linejoin:var(--jun,round);stroke-miterlimit:12}</style>${o.transparente && !o.jpg ? '' : `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${o.fondo || '#fffdf8'}"/>`}` +
      cuerpo.replace(/var\(--d-tinta\)/g, v('--d-tinta')).replace(/class="t0"/g, `fill="none" stroke-width="${f(trazo)}" stroke-linejoin="round" stroke-linecap="round" stroke="currentColor" class="t0"`)
        .replace(/<g style="--d-tinta:([^"]+)">/g, '<g style="color:$1">').replace(/stroke-width="([\d.]+)" vector-effect="non-scaling-stroke"/g, (_, n) => `stroke-width="${f(n * trazo * 4 / 9)}"`).replace(/vector-effect="non-scaling-stroke"/g, '').replace(/stroke-width="1.5"/g, `stroke-width="${f(trazo * 2 / 3)}"`) + '</svg>';
    return new Promise((ok, mal) => {
      const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H); if (o.jpg) c.toBlob(b => b ? ok(b) : mal(), 'image/jpeg', 0.92); else c.toBlob(b => b ? ok(b) : mal(), 'image/png'); };
      img.onerror = mal; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    });
  }
  // kit 1.14 · Formato de la imagen guardada: PNG o JPG, con el fondo del papel o transparente (solo PNG). Se recuerda entre visitas.
  const IMG_CLAVE = 'mosaicos-imagen-v1';
  function imgPref() { try { const p = JSON.parse(localStorage.getItem(IMG_CLAVE) || '{}'); return { jpg: !!p.jpg, transparente: !!p.transparente && !p.jpg }; } catch (e) { return { jpg: false, transparente: false }; } }
  function imgOpcionesHTML(id) {
    const p = imgPref();
    return `<div class="ops mt" role="group" aria-label="Formato de la imagen" id="${id}"><label class="campo"><span>Formato</span><select id="${id}-f"><option value="png"${p.jpg ? '' : ' selected'}>PNG</option><option value="jpg"${p.jpg ? ' selected' : ''}>JPG (más ligero)</option></select></label>` +
      `<label class="campo"><span>Fondo</span><select id="${id}-t"${p.jpg ? ' disabled' : ''}><option value="papel"${p.transparente ? '' : ' selected'}>Papel (crema)</option><option value="transparente"${p.transparente ? ' selected' : ''}>Transparente</option></select></label></div>` +
      `<p class="muted" id="${id}-n" style="margin:4px 0 0">${p.jpg ? 'El JPG no admite transparencia: sale con el fondo de papel.' : p.transparente ? 'Sin fondo, para ponerla sobre otra imagen. En un fondo oscuro las líneas oscuras se pierden.' : 'PNG con el fondo de papel.'}</p>`;
  }
  // Enlaza las dos listas (llamar tras poner el HTML en la página) y devuelve una función que da { jpg, transparente, ext } al guardar
  function imgOpciones(id) {
    const F = document.getElementById(id + '-f'), T = document.getElementById(id + '-t'), N = document.getElementById(id + '-n');
    const leer = () => { const jpg = !!F && F.value === 'jpg'; return { jpg, transparente: !jpg && !!T && T.value === 'transparente' }; };
    const poner = () => { const o = leer(); if (T) T.disabled = o.jpg; if (N) N.textContent = o.jpg ? 'El JPG no admite transparencia: sale con el fondo de papel.' : o.transparente ? 'Sin fondo, para ponerla sobre otra imagen. En un fondo oscuro las líneas oscuras se pierden.' : 'PNG con el fondo de papel.'; try { localStorage.setItem(IMG_CLAVE, JSON.stringify(o)); } catch (e) { } };
    [F, T].forEach(e => e && e.addEventListener('change', poner));
    return () => { const o = leer(); return { jpg: o.jpg, transparente: o.transparente, ext: o.jpg ? 'jpg' : 'png' }; };
  }
  // Un archivo para el usuario: en el móvil se comparte; en el ordenador se descarga
  async function entregar(blob, nombre) {
    const file = new File([blob], nombre, { type: blob.type });
    if (TACTIL && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return 'Listo.'; } catch (e) { if (e.name === 'AbortError') return ''; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.textContent = nombre; a.hidden = true; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    return 'Descargado: ' + nombre;
  }
  // Un texto para el usuario (la lista de la compra): en el móvil se comparte; si no, se copia
  async function compartirTexto(titulo, t) {
    if (TACTIL && navigator.share) { try { await navigator.share({ title: titulo, text: t }); return 'Listo.'; } catch (err) { if (err.name === 'AbortError') return ''; } }
    try { await navigator.clipboard.writeText(t); return 'Lista copiada: pégala en una nota o un mensaje.'; } catch (err) { return 'No se ha podido copiar la lista.'; }
  }

  // ---------- Dibujo fijo arriba en el móvil (como mucho un tercio de la pantalla) ----------
  function fijar(lz) {
    const poner = () => document.documentElement.style.setProperty('--fijo', (lz.classList.contains('fijo') && getComputedStyle(lz).position === 'sticky' ? lz.offsetHeight : 0) + 'px');
    try { new ResizeObserver(poner).observe(lz); } catch (e) { } poner();
    encoger(lz);
  }
  // 6.7 · Al deslizar hacia abajo, el dibujo pegado arriba se encoge (unos 190 px en el iPhone) para dejar sitio a los mandos;
  // vuelve a su tamaño al subir o con su botón (tocar el dibujo sigue pintando). Solo cuando de verdad está pegado (móvil en vertical).
  const ENC = new Set(); let encY = 0, encSube = 0, encQuieto = 0;
  function encoger(lz) {
    if (lz.dataset.enc) return; lz.dataset.enc = '1'; ENC.add(lz);
    // un botón pequeño lo devuelve a su tamaño (tocar el dibujo sigue pintando o pasando de paso, como siempre)
    const b = document.createElement('button'); b.type = 'button'; b.className = 'enc-b'; b.setAttribute('aria-label', 'Agrandar el dibujo'); b.title = 'Agrandar el dibujo';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>'; b.onclick = () => ponerEnc(lz, false); lz.appendChild(b);
  }
  function ponerEnc(lz, v) { if (lz.classList.contains('encogido') === v) return; lz.classList.toggle('encogido', v);
    // encogido, el dibujo no se toca con el teclado (queda bajo lo pegado arriba); al agrandarlo, vuelve
    lz.querySelectorAll(v ? '[tabindex="0"]' : '[data-tab-enc]').forEach(e => { if (v) { e.dataset.tabEnc = '1'; e.tabIndex = -1; } else { delete e.dataset.tabEnc; e.tabIndex = 0; } }); encQuieto = Date.now() + 450; requestAnimationFrame(() => { encY = scrollY; }); }
  document.addEventListener('dibujo-quieto', () => { encQuieto = Date.now() + 600; });   // 1.27: un desplazamiento hecho por la app (cambiar de pestaña) no encoge ni agranda el dibujo
  addEventListener('scroll', () => {
    const y = scrollY, dy = y - encY; encY = y; if (Date.now() < encQuieto) return;
    for (const lz of ENC) {
      if (!lz.isConnected) { ENC.delete(lz); continue; }
      if (getComputedStyle(lz).position !== 'sticky' || lz.closest('.taller')) { lz.classList.remove('encogido'); continue; }
      if (y < 80) { encSube = 0; ponerEnc(lz, false); }
      else if (dy > 6) { encSube = 0; ponerEnc(lz, true); }
      else if (dy < 0) { encSube -= dy; if (encSube > 60) { encSube = 0; ponerEnc(lz, false); } }
    }
  }, { passive: true });

  // ---------- Pantalla encendida mientras se traza (Wake Lock), si el navegador lo permite ----------
  // DIBUJO.encendida.iniciar({ quiere: () => si ahora debe estar encendida }) una vez; luego .aplicar() al cambiar de pantalla
  // y .casilla(input, { valor, poner }) para la casilla «Mantener la pantalla encendida mientras trazo».
  const encendida = (function () {
    let bloqueo = null, quiere = () => false;
    const disponible = 'wakeLock' in navigator;
    async function encender(si) {
      try {
        if (!disponible) return;
        if (si && !bloqueo && document.visibilityState === 'visible') { bloqueo = await navigator.wakeLock.request('screen'); bloqueo.addEventListener('release', () => { bloqueo = null; }); }
        else if (!si && bloqueo) { const b = bloqueo; bloqueo = null; await b.release(); }
      } catch (e) { bloqueo = null; }
    }
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') encender(quiere()); });
    return {
      disponible,
      html: '<label class="fila mt" id="fila-enc" hidden><input type="checkbox" id="encendida"> Mantener la pantalla encendida mientras trazo</label>',
      iniciar(o) { quiere = o.quiere; },
      aplicar() { encender(quiere()); },
      casilla(input, o) {
        const fila = input.closest('label'); if (fila) fila.hidden = !disponible;
        input.checked = !!o.valor();
        input.onchange = e => { o.poner(e.target.checked); encender(quiere()); anunciar(e.target.checked ? 'La pantalla se queda encendida mientras trazas' : 'La pantalla se apaga como siempre'); };
      }
    };
  })();

  // ---------- Zoom (de Mosaicos 2.8): ampliar el dibujo con dos dedos, Ctrl + rueda (o pellizco en el panel táctil) o los botones ----------
  // Dos dedos amplían y mueven; ya ampliado, un dedo mueve el dibujo (y deslizar no cambia de paso). Un toque sigue pintando.
  // Se amplía el svg.dib que hay dentro de «caja» (el lienzo); los botones van en la esquina de abajo. «Tamaño normal» lo devuelve a su sitio.
  const zooms = new Set();
  function zoomable(caja, o) {
    o = o || {}; const activo = o.activo || (() => true), MAX = 5;
    let s = 1, tx = 0, ty = 0; const P = new Map(); let ini = null, movido = false, ultimo = 0;
    const dib = () => caja.querySelector('svg.dib'), rect = () => caja.getBoundingClientRect();
    const barra = document.createElement('div'); barra.className = 'zoom-ui';
    barra.innerHTML = '<button type="button" data-z="mas" aria-label="Ampliar el dibujo">+</button><button type="button" data-z="menos" aria-label="Reducir el dibujo" hidden>−</button><button type="button" data-z="normal" hidden>Tamaño normal</button>';
    caja.appendChild(barra);
    const ui = { mas: barra.querySelector('[data-z=mas]'), menos: barra.querySelector('[data-z=menos]'), normal: barra.querySelector('[data-z=normal]') };
    function aplicar() {
      const d = dib(); if (!d) return; const r = rect(), w = r.width, h = r.height;
      s = Math.min(MAX, Math.max(1, s)); tx = Math.min(0, Math.max(w - w * s, tx)); ty = Math.min(0, Math.max(h - h * s, ty));
      if (s < 1.01) { s = 1; tx = 0; ty = 0; }
      // el svg se mueve dentro del lienzo: el origen es la esquina del lienzo, no la del svg
      // 6.7 · un <svg> no tiene offsetLeft ni offsetTop (salían undefined y el origen quedaba en el centro del dibujo):
      // se mide la posición del svg sin transformar respecto a la esquina del lienzo
      const t0 = d.style.transform; d.style.transform = ''; const rd = d.getBoundingClientRect(); d.style.transform = t0;
      const ox = rd.left - r.left, oy = rd.top - r.top;
      d.style.transformOrigin = `${-ox}px ${-oy}px`; d.style.transform = s === 1 ? '' : `translate(${tx}px,${ty}px) scale(${s})`;
      caja.dataset.zoom = s > 1 ? s.toFixed(2) : ''; caja.classList.toggle('ampliado', s > 1);
      ui.normal.hidden = s === 1; ui.menos.hidden = s === 1;
    }
    function zoomEn(k, cx, cy) { const r = rect(), x = cx - r.left, y = cy - r.top, s1 = Math.min(MAX, Math.max(1, s * k)), q = s1 / s; tx = x - (x - tx) * q; ty = y - (y - ty) * q; s = s1; aplicar(); }
    function reset() { s = 1; tx = 0; ty = 0; aplicar(); }
    barra.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const r = rect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (b.dataset.z === 'mas') zoomEn(1.6, cx, cy); else if (b.dataset.z === 'menos') zoomEn(1 / 1.6, cx, cy); else { reset(); ui.mas.focus(); }
      anunciar(s > 1 ? `Dibujo ampliado ${s.toFixed(1).replace('.', ',')} veces` : 'Dibujo a tamaño normal');
    });
    const enBarra = e => e.target.closest && e.target.closest('.zoom-ui, .sobre');
    caja.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch' || !activo() || enBarra(e)) return; P.set(e.pointerId, [e.clientX, e.clientY]); movido = false;
      if (P.size === 2) { const [a, b] = [...P.values()]; ini = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s, tx, ty }; }
      else if (P.size === 1) ini = { p: [e.clientX, e.clientY], tx, ty };
    });
    caja.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId) || !ini) return; P.set(e.pointerId, [e.clientX, e.clientY]);
      if (P.size >= 2 && ini.d) {
        const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], r = rect();
        const s1 = Math.min(MAX, Math.max(1, ini.s * d / ini.d)), k = s1 / ini.s, x = ini.m[0] - r.left, y = ini.m[1] - r.top;
        s = s1; tx = x - (x - ini.tx) * k + (m[0] - ini.m[0]); ty = y - (y - ini.ty) * k + (m[1] - ini.m[1]); movido = true; aplicar(); e.preventDefault();
      } else if (P.size === 1 && s > 1 && ini.p) {
        const dx = e.clientX - ini.p[0], dy = e.clientY - ini.p[1]; if (Math.hypot(dx, dy) > 6) movido = true;
        if (movido) { tx = ini.tx + dx; ty = ini.ty + dy; aplicar(); e.preventDefault(); }
      }
    });
    const fin = e => { if (!P.has(e.pointerId)) return; P.delete(e.pointerId); if (movido) ultimo = Date.now(); if (P.size === 1) { const p = [...P.values()][0]; ini = { p, tx, ty }; } else if (!P.size) ini = null; };
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => caja.addEventListener(t, fin));
    // después de mover o pellizcar, el dedo al soltarse no pinta
    caja.addEventListener('click', e => { if (Date.now() - ultimo < 350 && !enBarra(e)) { e.stopPropagation(); e.preventDefault(); } }, true);
    caja.addEventListener('wheel', e => { if (!e.ctrlKey || !activo()) return; e.preventDefault(); zoomEn(Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY); }, { passive: false });
    // el dibujo se rehace a menudo (cada paso, cada pieza pintada): se le vuelve a aplicar el zoom
    const obs = new MutationObserver(() => { if (s > 1) aplicar(); }); const d0 = dib(); if (d0) obs.observe(d0, { childList: true, attributes: true, attributeFilter: ['viewBox'] });
    const z = { caja, reset, aplicar, ampliado: () => s > 1 };
    for (const v of zooms) if (!v.caja.isConnected) zooms.delete(v);
    zooms.add(z); return z;
  }
  addEventListener('hashchange', () => { zooms.forEach(z => z.reset()); zooms.clear(); });
  addEventListener('resize', () => zooms.forEach(z => z.ampliado() && z.aplicar()));

  // ---------- En papel ----------
  const PAPELES = { A5: [14.8, 21], A4: [21, 29.7], A3: [29.7, 42] };
  const papelElegido = prefs => Object.assign({ p: 'A4', o: 'v', m: 2, w: 30, h: 30 }, prefs.papel || {});
  // Ancho, alto y margen (cm) del papel elegido
  function tamPapel(P) {
    let [w, h] = P.p === 'medida' ? [+P.w || 30, +P.h || 30] : PAPELES[P.p] || PAPELES.A4;
    if (P.p !== 'medida' && P.o === 'h') [w, h] = [h, w];
    return { w, h, m: Math.max(0, +P.m || 0) };
  }
  const nombrePapel = (P, w, h) => P.p === 'medida' ? `papel de ${String(+w.toFixed(1)).replace('.', ',')} × ${cm(h)}` : `${P.p} ${P.o === 'h' ? 'horizontal' : 'vertical'}`;
  // Tarjeta «Tu papel» (tamaño, a medida, orientación y margen); «extra»: lo que la app quiera poner debajo
  const tarjetaPapel = extra => `<section class="tarj"><h2 style="margin-top:0">Tu papel</h2>
            <p style="margin:0 0 4px">Tamaño</p><div class="ops" role="group" aria-label="Tamaño del papel" id="pp">${['A5', 'A4', 'A3', 'medida'].map(k => `<button data-v="${k}">${k === 'medida' ? 'A medida' : k}</button>`).join('')}</div>
            <div class="campos mt" id="pmed"><label class="campo">Ancho (cm)<input type="number" id="pw" min="5" max="200" step="0.1" inputmode="decimal"></label><label class="campo">Alto (cm)<input type="number" id="ph" min="5" max="200" step="0.1" inputmode="decimal"></label></div>
            <div id="pori"><p class="mt" style="margin-bottom:4px">Orientación</p><div class="ops" role="group" aria-label="Orientación" id="po"><button data-v="v">Vertical</button><button data-v="h">Horizontal</button></div></div>
            <label class="campo mt">Margen alrededor (cm)<input type="number" id="pm" min="0" max="20" step="0.5" inputmode="decimal"></label>
            ${extra || ''}
          </section>`;
  // Los botones y campos de «Tu papel»: cada cambio se guarda en prefs.papel y llama a alCambiar()
  function enlazarPapel(prefs, guardar, alCambiar) {
    const P = papelElegido(prefs);
    $('pw').value = P.w; $('ph').value = P.h; $('pm').value = P.m;
    const cambiar = (k, v) => { prefs.papel = Object.assign(papelElegido(prefs), { [k]: v }); guardar(); alCambiar(); };
    $('pp').onclick = e => { const b = e.target.closest('button'); if (b) cambiar('p', b.dataset.v); };
    $('po').onclick = e => { const b = e.target.closest('button'); if (b) cambiar('o', b.dataset.v); };
    [['pw', 'w'], ['ph', 'h'], ['pm', 'm']].forEach(([id, k]) => $(id).oninput = e => { const v = parseFloat(String(e.target.value).replace(',', '.')); if (!isNaN(v)) cambiar(k, v); });
  }
  function pintarPapel(P) {
    $('pp').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === P.p));
    $('po').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === P.o));
    $('pmed').hidden = P.p !== 'medida'; $('pori').hidden = P.p === 'medida';
  }
  // Tarjeta «Plantilla a tamaño real»: opciones [[valor, texto]], una nota y el botón de las hojas A4
  const tarjetaPlantilla = (opciones, nota, extra) => `<section class="tarj"><h2 style="margin-top:0">Plantilla a tamaño real</h2>
            <p class="muted" style="margin-top:0">Un PDF de tu papel para imprimir al 100 % (sin «ajustar a la página»). Lleva una raya de 5 cm para comprobar la escala${nota || ''}.</p>
            <div class="ops" role="group" aria-label="Qué lleva la plantilla" id="pq">${opciones.map(([v, t]) => `<button data-v="${v}">${t}</button>`).join('')}</div>
            ${extra || ''}
            <div class="ops mt"><button class="prim" id="pdf">📄 Descargar el PDF</button><button id="pdf-a4" hidden>🧩 En hojas A4 para pegar</button></div>
            <p class="muted" id="a4-nota" hidden style="margin:6px 0 0"></p>
            <p class="msg" id="pdf-msg" role="status" aria-live="polite"></p>
            <label class="fila"><input type="checkbox" id="hecho"> Lo he dibujado en papel</label>
          </section>`;
  // Vista del papel a escala (300 px por el lado largo): el papel, el margen a rayas y lo que dibuje la app (en px, con s px por cm)
  function vistaPapel(M, aria, dentro) {
    const s = 300 / Math.max(M.w, M.h), W = M.w * s, H = M.h * s;
    return `<svg viewBox="-4 -4 ${W + 8} ${H + 8}" width="${W + 8}" height="${H + 8}" role="img" aria-label="${esc(aria)}">
        <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" stroke="#8a8478"/>
        <rect x="${M.m * s}" y="${M.m * s}" width="${Math.max(0, W - 2 * M.m * s)}" height="${Math.max(0, H - 2 * M.m * s)}" fill="none" stroke="#b9b2a5" stroke-dasharray="4 3"/>
        ${dentro(s)}</svg>`;
  }
  // La circunferencia de partida en la vista: el radio en rojo con su medida
  const radioEnVista = (cx, cy, R, texto) => `<line x1="${cx}" y1="${cy}" x2="${cx - R * 0.7071}" y2="${cy - R * 0.7071}" stroke="#a8742a" stroke-width="1.5"/>
        <text x="${cx - R * 0.36}" y="${cy - R * 0.36 - 8}" font-size="13" font-family="'Alegreya Sans',sans-serif" fill="#8a5c1c" text-anchor="middle" transform="rotate(45 ${cx - R * 0.36} ${cy - R * 0.36 - 8})" paint-order="stroke" stroke="#fff" stroke-width="4">${texto}</text>`;
  // Un elemento del dibujo en el PDF (cm del papel): X, Y pasan de unidades del dibujo a cm
  function poner(doc, e, X, Y, R, g, w, rayas) {
    if (e.t === 'l') doc.linea(X(e.a), Y(e.a), X(e.b), Y(e.b), g, w, rayas);
    else if (e.t === 'c') doc.circulo(X(e.c), Y(e.c), e.r * R, g, w, rayas);
    else if (e.t === 'k') { const n = 24; for (let i = 0; i < n; i++) { const a = GEO.add(e.c, GEO.pol(e.r, e.a1 + (e.a2 - e.a1) * i / n)), b = GEO.add(e.c, GEO.pol(e.r, e.a1 + (e.a2 - e.a1) * (i + 1) / n)); doc.linea(X(a), Y(a), X(b), Y(b), g, w); } }
    else if (e.t === 'x') return;
    else for (let i = 0; i < e.v.length - (e.z ? 0 : 1); i++) { const a = e.v[i], b = e.v[(i + 1) % e.v.length]; doc.linea(X(a), Y(a), X(b), Y(b), g, w, rayas); }
  }
  // La raya de 5 cm para comprobar la escala (abajo a la izquierda)
  function raya5(doc, M) {
    const yb = M.h - Math.max(0.6, Math.min(M.m, 2) / 2);
    doc.linea(1, yb, 6, yb, 0, 0.4); doc.linea(1, yb - 0.15, 1, yb + 0.15, 0, 0.4); doc.linea(6, yb - 0.15, 6, yb + 0.15, 0, 0.4);
    doc.texto(6.3, yb + 0.12, '5 cm', 8);
  }
  // ¿Cabe el papel en una hoja A4? Si no, la plantilla se puede trocear en hojas A4
  const cabeEnA4 = M => (M.w <= 21.05 && M.h <= 29.75) || (M.w <= 29.75 && M.h <= 21.05);
  // Hojas A4 (en la orientación que necesite menos hojas): zona útil uw × uh y paso px, py (con 1 cm de solape)
  function hojasA4(M) {
    const prueba = (sw, sh) => { const uw = sw - 2, uh = sh - 2, px = uw - 1, py = uh - 1, nx = M.w <= uw ? 1 : Math.ceil((M.w - uw) / px) + 1, ny = M.h <= uh ? 1 : Math.ceil((M.h - uh) / py) + 1; return { sw, sh, uw, uh, px, py, nx, ny }; };
    const a = prueba(21, 29.7), b = prueba(29.7, 21);
    return a.nx * a.ny <= b.nx * b.ny ? a : b;
  }
  // El botón «En hojas A4» y su nota, según el papel
  function avisoA4(M, ok) {
    const a4 = ok && !cabeEnA4(M); $('pdf-a4').hidden = !a4; $('a4-nota').hidden = !a4;
    if (a4) { const H = hojasA4(M); $('a4-nota').textContent = `Tu papel no cabe en una hoja A4: la plantilla se puede imprimir en ${H.nx * H.ny} hojas A4 (${H.ny} ${H.ny === 1 ? 'fila' : 'filas'} × ${H.nx} ${H.nx === 1 ? 'columna' : 'columnas'}), con 1 cm de solape para pegarlas.`; }
  }
  // La plantilla en PDF del tamaño del papel. dibujar(doc) dibuja en cm del papel; titulo va arriba
  function pdfPapel(M, dibujar, titulo) {
    const doc = PDFS.pagina(M.w, M.h);
    dibujar(doc); raya5(doc, M);
    doc.texto(1, Math.max(0.7, Math.min(M.m, 2) / 2 + 0.2), titulo, 8);
    return doc.blob();
  }
  // La misma plantilla troceada en hojas A4 (1 cm de margen en cada hoja y 1 cm de solape entre hojas)
  // Kit 1.25 · Primero una página de montaje (el papel con las hojas, A1, A2, B1…, y cómo pegarlas); en cada hoja, su nombre en
  // grande y, en el centímetro de solape, cruces cada 5 cm que salen en las dos hojas: se pegan haciéndolas coincidir.
  function pdfA4(M, dibujar, titulo) {
    const H = hojasA4(M), doc = PDFS.pagina(H.sw, H.sh), letra = j => String.fromCharCode(65 + j), nom = (i, j) => letra(j) + (i + 1);
    const hoja = (i, j) => { const X = i * H.px, Y = j * H.py; return { X, Y, w: Math.min(H.uw, M.w - X), h: Math.min(H.uh, M.h - Y) }; };
    // Página de montaje: el papel a escala, con el sitio de cada hoja
    { const W = H.sw - 3, Hh = H.sh - 9, k = Math.min(W / M.w, Hh / M.h), ox = (H.sw - M.w * k) / 2, oy = 4;
      doc.texto(1.5, 1.6, `Cómo montar las hojas · ${titulo}`, 11, 0.1);
      doc.texto(1.5, 2.3, `${H.nx * H.ny} hojas A4 (${H.ny} ${H.ny === 1 ? 'fila' : 'filas'}, de la A a la ${letra(H.ny - 1)}, y ${H.nx} ${H.nx === 1 ? 'columna' : 'columnas'}). Imprime al 100 %.`, 8, 0.3);
      doc.texto(1.5, 2.8, 'Recorta cada hoja por la raya de puntos de la izquierda y de arriba y pégala sobre la anterior haciendo coincidir las cruces del solape.', 8, 0.3);
      doc.linea(ox, oy, ox + M.w * k, oy, 0, 0.4); doc.linea(ox, oy + M.h * k, ox + M.w * k, oy + M.h * k, 0, 0.4); doc.linea(ox, oy, ox, oy + M.h * k, 0, 0.4); doc.linea(ox + M.w * k, oy, ox + M.w * k, oy + M.h * k, 0, 0.4);
      for (let j = 0; j < H.ny; j++) for (let i = 0; i < H.nx; i++) { const q = hoja(i, j), x0 = ox + q.X * k, y0 = oy + q.Y * k, x1 = x0 + q.w * k, y1 = y0 + q.h * k;
        doc.linea(x0, y0, x1, y0, 0.5, 0.2, [1, 1]); doc.linea(x0, y1, x1, y1, 0.5, 0.2, [1, 1]); doc.linea(x0, y0, x0, y1, 0.5, 0.2, [1, 1]); doc.linea(x1, y0, x1, y1, 0.5, 0.2, [1, 1]);
        doc.texto((x0 + x1) / 2 - 0.4, (y0 + y1) / 2 + 0.3, nom(i, j), 16, 0.2); }
    }
    // Cruces del solape (en cm del papel grande): a media altura del centímetro que comparten dos hojas, cada 5 cm
    const cruces = d => {
      const c = (x, y) => { d.linea(x - 0.3, y, x + 0.3, y, 0, 0.3); d.linea(x, y - 0.3, x, y + 0.3, 0, 0.3); d.circulo(x, y, 0.15, 0, 0.2); };
      for (let i = 1; i < H.nx; i++) { const x = i * H.px + (H.uw - H.px) / 2; for (let y = 2.5; y < M.h; y += 5) c(x, y); }
      for (let j = 1; j < H.ny; j++) { const y = j * H.py + (H.uh - H.py) / 2; for (let x = 2.5; x < M.w; x += 5) c(x, y); }
    };
    for (let j = 0; j < H.ny; j++) for (let i = 0; i < H.nx; i++) {
      doc.nuevaPagina();
      const { X, Y, w, h } = hoja(i, j);
      doc.recortar(1, 1, w, h, 1 - X, 1 - Y);
      dibujar(doc);
      cruces(doc);
      // bordes del papel grande
      doc.linea(0, 0, M.w, 0, 0.5, 0.2); doc.linea(0, M.h, M.w, M.h, 0.5, 0.2); doc.linea(0, 0, 0, M.h, 0.5, 0.2); doc.linea(M.w, 0, M.w, M.h, 0.5, 0.2);
      if (i === 0 && j === H.ny - 1) raya5(doc, M);
      doc.finRecorte();
      doc.linea(1, 1, 1 + w, 1, 0.75, 0.15, [1, 1]); doc.linea(1, 1 + h, 1 + w, 1 + h, 0.75, 0.15, [1, 1]); doc.linea(1, 1, 1, 1 + h, 0.75, 0.15, [1, 1]); doc.linea(1 + w, 1, 1 + w, 1 + h, 0.75, 0.15, [1, 1]);
      doc.texto(H.sw - 2.2, 0.8, nom(i, j), 16, 0.1);
      doc.texto(1, 0.7, `Hoja ${nom(i, j)} (fila ${letra(j)}, columna ${i + 1}; de ${H.ny} × ${H.nx}) · ${titulo}`, 7);
      doc.texto(1, H.sh - 0.4, i < H.nx - 1 || j < H.ny - 1 ? 'Recorta por la línea de puntos y pega cada hoja sobre el centímetro de solape de la siguiente (a la derecha y abajo), con las cruces una encima de otra.' : 'Última hoja.', 7);
    }
    return doc.blob();
  }

  return {
    REDUCIR, TACTIL, esc, cm, anunciar, f, el, capasDe, tintaFinal, imagen, imgOpcionesHTML, imgOpciones, entregar, compartirTexto, fijar, encendida, zoomable,
    PAPELES, papelElegido, tamPapel, nombrePapel, tarjetaPapel, enlazarPapel, pintarPapel, tarjetaPlantilla, vistaPapel, radioEnVista,
    poner, raya5, cabeEnA4, hojasA4, avisoA4, pdfPapel, pdfA4
  };
})();
/* ===== Kit de dibujo · paletas para colorear, en grupos (© 2026 Carlos Moreno Otto) =====
   Cada paleta: grupo (g), nombre (n), consejo (d, si lo tiene) y colores [nombre, color]. El primer color va a las piezas más grandes.
   Kit 1.15 (Mosaicos 3.81): menos paletas y sin nombres repetidos. Las que se retiran NO se borran de la lista (hay dibujos
   guardados por número): llevan «oculta» (no se enseñan) y «en», el nombre de la paleta que queda en su lugar. Los grupos dicen
   de dónde sale cada una; «libros» son las de los libros de Manuel Martínez Vela (Alcázar y Alhambra), que se conservan. */
const GRUPOS_PAL = [
  ['historicas', 'Históricas'],   // la primera paleta de la lista es la de partida en Pintar
  ['libros', 'Del Alcázar y la Alhambra (libros de Martínez Vela)'],
  ['epoca', 'De época, con fuentes'],
  ['sencillas', 'Sencillas'],
  ['una', 'De una sola pintura'],
  ['mias', 'De tu caja de pinturas']];   // kit 1.18: sale la primera, y solo con una marca y al menos 2 pinturas marcadas en la caja
const PALETAS = [
  // De los dos PDF del usuario: «Paletas de color para patrones geométricos islámicos» y «Paletas para patrones geométricos islámicos» (Estrellas 1.5 y 1.8)
  { oculta: true, en: 'Nazarí (siglo XIV)', g: 'historicas', n: 'Nazarí', d: 'Alicatados de la Alhambra. La que más encaja con la lacería andalusí: cinta en blanco y huecos en verde, azul, melado y negro.', c: [['Blanco cal', '#f2ebdd'], ['Negro manganeso', '#2b1e2a'], ['Verde', '#2e6e4e'], ['Azul cobalto', '#24418f'], ['Melado', '#c08a2e']] },
  { g: 'historicas', n: 'Otomana', d: 'Azulejo de İznik. Va mejor si el dibujo tiene también motivos vegetales; el rojo coral levanta cualquier composición.', c: [['Blanco', '#f7f5ef'], ['Cobalto', '#1f3f95'], ['Turquesa', '#2a9da0'], ['Rojo coral', '#b8322a'], ['Verde esmeralda', '#2f7a4a']] },
  { g: 'historicas', n: 'Persa', d: 'Isfahán y Mashhad. Luce en estrellas grandes y rosetones: fondo lapislázuli y la estrella central en turquesa u ocre.', c: [['Lapislázuli', '#1b2f6b'], ['Turquesa', '#2e8fa6'], ['Ocre amarillo', '#d9b15a'], ['Blanco', '#f1ecdf'], ['Verde', '#5e8c47']] },
  { g: 'historicas', n: 'Marroquí', d: 'Zellige de Fez.', c: [['Verde Fez', '#1f6b4f'], ['Azul', '#22408a'], ['Terracota', '#b6573a'], ['Amarillo', '#e0b53f'], ['Blanco', '#f2eee4'], ['Negro', '#1c1c1c']] },
  { g: 'historicas', n: 'Manuscrito', d: 'Corán mameluco iluminado. Oro sobre azul y negro; muy bien para piezas pequeñas y preciosistas, como un medallón.', c: [['Oro', '#c9a24a'], ['Lapislázuli', '#21367d'], ['Bermellón', '#a8322d'], ['Tinta negra', '#161616'], ['Pergamino', '#efe4c8']] },
  { g: 'historicas', n: 'Tierra', d: 'Yesería y taracea. La más fácil de dominar: elegante casi en monocromo y útil para estudiar claros y oscuros antes de meter color.', c: [['Estuco', '#eadbc0'], ['Ocre', '#c9a26b'], ['Siena tostada', '#9a5b34'], ['Nogal', '#5a3a26'], ['Ébano', '#2c2420']] },
  { g: 'historicas', n: 'Cobalto y turquesa', d: 'Empieza con estrellas cobalto sobre marfil y usa el turquesa en las piezas de enlace. Inspirada en el azulejo estrellado de Kashan.', c: [['Cobalto', '#234492'], ['Turquesa', '#168b87'], ['Marfil', '#f5efe1'], ['Marino', '#172946']] },
  { oculta: true, en: 'Alhambra', g: 'historicas', n: 'Alhambra (Sala de la Barca)', ant: ['Alhambra'], d: 'Para un aire nazarí: blanco cálido en la trama y alterna verde, azul y melado. Inspirada en los alicatados de la Sala de la Barca.', c: [['Verde', '#166b51'], ['Azul', '#2556a0'], ['Melado', '#c68b39'], ['Blanco cálido', '#f3ecdd'], ['Negro', '#242521']] },
  { g: 'historicas', n: 'Terracota y arena', d: 'Una combinación cálida y suave. Coloca el oliva en las piezas pequeñas.', c: [['Terracota', '#b35840'], ['Arena', '#e9d5b4'], ['Oliva', '#677048'], ['Marrón', '#523b32']] },
  { g: 'historicas', n: 'Añil y oro', d: 'Reserva el dorado para los perfiles y el centro de las estrellas.', c: [['Añil', '#304579'], ['Oro', '#d5ad56'], ['Azul noche', '#131c35'], ['Marfil', '#ede4ce']] },
  // Las de Mosaicos (con nombre para cada color): Alcázar y Alhambra son las de los libros de Martínez Vela
  { g: 'libros', n: 'Alcázar', d: 'Los colores de los alicatados del Real Alcázar de Sevilla, de «El Real Alcázar de Sevilla con regla y compás» (Manuel Martínez Vela).', c: [['Blanco roto', '#f6f3ec'], ['Negro', '#171615'], ['Verde azulado', '#2a5c62'], ['Melado', '#b8772f'], ['Verde', '#2d6a51'], ['Azul', '#2c55a8']] },
  { g: 'libros', n: 'Alhambra', ant: ['Alhambra (Mosaicos)'], d: 'Los colores de los alicatados de la Alhambra, de «La Alhambra con regla y compás» (Manuel Martínez Vela).', c: [['Blanco roto', '#f6f3ec'], ['Azul cobalto', '#2f4fa3'], ['Melado', '#c98b2b'], ['Negro', '#161616'], ['Verde', '#3d7a62']] },
  { oculta: true, en: 'Cobalto y turquesa', g: 'mosaicos', n: 'Cobalto', c: [['Blanco roto', '#f2efe8'], ['Azul noche', '#1d2a55'], ['Cobalto', '#2f4fa3'], ['Melado', '#c98b2b']] },
  { g: 'sencillas', n: 'Azul y blanco', c: [['Blanco', '#ffffff'], ['Azul oscuro', '#1e3a78'], ['Azul medio', '#3d63a8'], ['Azul claro', '#9ab6dc']] },
  { g: 'sencillas', n: 'Terracota', c: [['Crema', '#fbf4ec'], ['Terracota oscura', '#7a3b26'], ['Terracota', '#b8694d'], ['Rosa teja', '#d98e6e'], ['Salmón', '#e8b49a']] },
  { g: 'sencillas', n: 'Verde y oro', c: [['Crema', '#f8f3e6'], ['Verde botella', '#0f3b36'], ['Verde agua', '#2f7a6d'], ['Oro', '#d4a83c']] },
  { oculta: true, en: 'Alcázar', g: 'mosaicos', n: 'Verde y melado', c: [['Crema', '#fbf4ec'], ['Verde azulado', '#1f5f5b'], ['Negro', '#161616'], ['Melado', '#c98b2b']] },
  { oculta: true, en: 'Tierra', g: 'mosaicos', n: 'Yesería', c: [['Yeso', '#efe4cc'], ['Arena clara', '#e0cfa8'], ['Arena', '#d6c398'], ['Ocre claro', '#cdb88a']] },
  { g: 'sencillas', n: 'Grises', c: [['Blanco', '#ffffff'], ['Gris claro', '#e8e8e8'], ['Gris medio', '#9a9a9a'], ['Gris oscuro', '#555555']] },
  // Las primeras de Estrellas (Rosetas 1.5)
  { oculta: true, en: 'Otomana', g: 'sencillas', n: 'Azulejo', c: [['Blanco hueso', '#f4eddc'], ['Azul cobalto', '#1f4e9c'], ['Turquesa', '#2a9d8f'], ['Ocre', '#d9a441'], ['Verde', '#3f7d3a'], ['Negro', '#222120']] },
  { oculta: true, en: 'Terracota y arena', g: 'sencillas', n: 'Tierra y granate', c: [['Marfil', '#f2e8d0'], ['Arena', '#d8b98a'], ['Terracota', '#b85a35'], ['Oliva', '#7a7a3a'], ['Marrón', '#5b3a24'], ['Granate', '#7d2330']] },
  { oculta: true, en: 'Añil y oro', g: 'sencillas', n: 'Noche', c: [['Crema', '#efe3c2'], ['Oro', '#c9a13b'], ['Azul noche', '#1b2a4a'], ['Pizarra', '#4a5866'], ['Azul cielo', '#7fa7d6'], ['Granate', '#8a2a3a']] },
  { oculta: true, en: 'Grises', g: 'sencillas', n: 'Claros y oscuros', c: [['Blanco', '#ffffff'], ['Gris muy claro', '#dcdcdc'], ['Gris claro', '#b0b0b0'], ['Gris medio', '#7d7d7d'], ['Gris oscuro', '#4a4a4a'], ['Negro', '#1a1a1a']] },
  // Kit 1.10 (Mosaicos 3.36) · Una sola pintura en tres aguadas, más el blanco del papel: se distinguen por la claridad, no por el color.
  // «una» es el color de la pintura; los cuatro colores los pone ACUARELA.aguadas (con una carta elegida, los de su pintura más parecida).
  ...[['Añil', '#2c3e6b'], ['Sepia', '#4a3526'], ['Siena tostada', '#8a4526'], ['Gris de Payne', '#36414d'], ['Verde oscuro', '#3a5529'], ['Carmín', '#8c1f33']]
    .map(([n, h]) => ({ g: 'una', n, una: h, d: 'Una sola pintura: el blanco del papel y tres aguadas, de más a menos agua. La más fácil de pintar; se lee por el claro y el oscuro.', c: (typeof ACUARELA !== 'undefined' ? ACUARELA : require('./acuarela.js').ACUARELA).aguadas(n, h) })),
  // Kit 1.11 (Mosaicos 3.42), al final para no cambiar el número de las demás (hay paletas guardadas por número): de época, con los
  // colores que citan estudios y museos (la fuente va en el consejo de cada una). Los tonos exactos son aproximados: se han ajustado
  // para que vayan de claro a oscuro con al menos 15 de claridad L* entre una tinta y la siguiente.
  { g: 'epoca', n: 'Alicatado en blanco y negro', d: 'Hay alicatados de solo dos colores, y entonces son blanco y negro. Fuente: Junta de Andalucía, «Alicatados árabes» (Blog Averroes, 2018).', c: [['Blanco', '#f1eadb'], ['Negro manganeso', '#241c1f']] },
  { g: 'epoca', n: 'Almohade', d: 'Blanco y verde turquesa, como en los alminares de la Kutubiyya y de la alcazaba de Marrakech y en la Torre del Oro de Sevilla. Fuente: M. E. Díez Jorge, «Alicatados de la Alhambra» (Universidad de Granada).', c: [['Blanco', '#f1eadb'], ['Verde turquesa', '#2f7f78']] },
  { g: 'epoca', n: 'Fachada de Pedro I (Alcázar)', d: 'Negro, verde y azul: la gama austera de la cerámica de la fachada del palacio de Pedro I en el Alcázar de Sevilla (1364-65). Fuente: estudio en CORE (core.ac.uk/download/51386393.pdf).', c: [['Verde', '#5c9a72'], ['Azul cobalto', '#24418f'], ['Negro manganeso', '#241c1f']] },
  { g: 'epoca', n: 'Kashan (siglo XIII)', d: 'Los azulejos de Kashan: fondo blanco, turquesa y azul cobalto, y el reflejo dorado. Fuente: Victoria and Albert Museum, azulejos de Kashan del siglo XIII.', c: [['Blanco', '#f5efe1'], ['Turquesa', '#52b2ad'], ['Reflejo dorado', '#9a6a2e'], ['Azul cobalto', '#24418f']] },
  { g: 'epoca', n: 'Meriní (siglo XIV)', d: 'Los cinco esmaltes del zellige meriní: blanco, melado (hierro), verde (cobre), azul (cobalto) y negro (hierro y manganeso). Fuente: zelliges de las madrasas Filalia y Bou Inania de Mequinez, Journal de Physique IV (2005).', c: [['Blanco', '#f2eee4'], ['Melado', '#d6a852'], ['Verde', '#4a8f69'], ['Azul cobalto', '#2a4a94'], ['Negro manganeso', '#1f1a1c']] },
  { g: 'epoca', n: 'Nazarí (siglo XIV)', d: 'Los cinco colores de los alicatados nazaríes: blanco, melado, verde turquesa, azul y negro. Fuente: análisis arqueométrico de la cerámica arquitectónica nazarí, Boletín de la Sociedad Española de Cerámica y Vidrio (2025).', c: [['Blanco', '#f1eadb'], ['Melado', '#c58d3a'], ['Verde turquesa', '#337a71'], ['Azul cobalto', '#24418f'], ['Negro manganeso', '#241c1f']] },
  // Kit 1.18 (Mosaicos 3.90), al final para no cambiar el número de las demás: «Con mis pinturas». Sus colores los elige Colorear
  // (colorear.js) entre las pinturas de tu caja (Ajustes): el blanco del papel y las que más se distinguen en claridad.
  { g: 'mias', n: 'Con mis pinturas', mias: true, d: 'Solo con las pinturas de tu caja (Ajustes › Mi caja de pinturas): el blanco del papel y las tuyas que más se distinguen en claridad. «Otras de mis pinturas» elige otras.', c: [['Blanco del papel', '#fffdf8']] }
];
// Con cada carta, las aguadas de la pintura oscura que toca a cada una de esas paletas quedan apuntadas desde el principio
// (así su nombre y su mezcla salen bien en cualquier pantalla, no solo en Pintar)
{ const A = typeof ACUARELA !== 'undefined' ? ACUARELA : require('./acuarela.js').ACUARELA, C = typeof CARTAS !== 'undefined' ? CARTAS : require('./acuarela.js').CARTAS;
  for (const k of Object.keys(C)) for (const P of PALETAS) if (P.una) { const c = A.oscura(k, P.una); A.aguadas(A.nombre(c), c[3]); } }
// Color de la cinta o de las juntas con cada paleta (kit 1.10): el suyo si lo dice («j») y, si no, su color más claro
const JUNTAS_PAL = { 'Manuscrito': '#c9a24a', 'Añil y oro': '#d5ad56', 'Noche': '#c9a13b', 'Verde y oro': '#f8f3e6' };
// Colores de las líneas del dibujo terminado
const LINEAS = { tinta: ['Negras', '#1f1d1a'], blanca: ['Blancas', '#ffffff'], oro: ['Doradas', '#b8902f'] };
if (typeof module !== 'undefined') module.exports = { GRUPOS_PAL, PALETAS, LINEAS, JUNTAS_PAL };
/* ===== Kit de dibujo · piezas vecinas y colores sin choques (© 2026 Carlos Moreno Otto) =====
   «Dos piezas que se tocan no van del mismo color» (la regla del alicatado).
   pv[i] son las piezas que tocan la pieza i (comparten un lado). Si i está en pv[i], la pieza toca su propia copia
   (en un mosaico, todas las copias llevan el mismo color): ese choque no se puede evitar.
     VECINAS.deLados(caras)                 vecinas por lados iguales (si la app no da las suyas)
     VECINAS.unidades(caras, pv, regla)     lo que se pinta de un color: cada familia de piezas iguales ('familia')
                                            o, si piezas iguales se tocan, la familia partida en trozos que no se tocan ('vecinas')
     VECINAS.minimo(U)                      cuántos colores hacen falta como mínimo (k) y si es exacto
     VECINAS.repartir(U, colores, o)        un color por unidad sin choques (o.parecido: colores que no deben tocarse)
     VECINAS.choques(cols, pv)              parejas de piezas vecinas del mismo color
     VECINAS.arreglar(cols, pv, bloque, colores, parecido)   cambia los menos posibles para quitar los choques
   También en node, para las pruebas. */
const VECINAS = (function () {
  const PASOS = 6000;
  function deLados(caras) {
    const k = p => p.x.toFixed(4) + ',' + p.y.toFixed(4), lados = new Map(), pv = caras.map(() => new Set());
    caras.forEach((x, n) => x.v.forEach((p, i) => { const e = [k(p), k(x.v[(i + 1) % x.v.length])].sort().join('|'); (lados.get(e) || lados.set(e, []).get(e)).push(n); }));
    for (const l of lados.values()) for (const a of l) for (const b of l) if (a !== b) pv[a].add(b);
    return pv.map(s => [...s]);
  }
  // Colorear un grafo pequeño (DSATUR con vuelta atrás). nodos: lista; ady: Sets; prefs(n, usados) → colores a probar en orden;
  // vale(n, c, asig) → si el color c es posible. Devuelve la asignación o null (sin solución o demasiados pasos).
  function buscar(nodos, ady, prefs, vale, orden) {
    const asig = new Map(); let pasos = 0;
    const sat = n => new Set([...ady[n]].filter(m => asig.has(m)).map(m => asig.get(m))).size;
    function sig() {
      let mejor = null, bs = -1, bg = -1, bo = 1e9;
      for (const n of nodos) { if (asig.has(n)) continue; const s = sat(n), g = ady[n].size, o = orden(n); if (s > bs || (s === bs && (o < bo || (o === bo && g > bg)))) { mejor = n; bs = s; bg = g; bo = o; } }
      return mejor;
    }
    function r() {
      if (++pasos > PASOS) return false;
      const n = sig(); if (n === null) return true;
      for (const c of prefs(n, asig)) { if (!vale(n, c, asig)) continue; asig.set(n, c); if (r()) return true; if (pasos > PASOS) return false; asig.delete(n); }
      return false;
    }
    const ok = r(); buscar.cortado = !ok && pasos > PASOS;
    return ok ? asig : null;
  }
  // Partir un conjunto de piezas en trozos sin dos vecinas en el mismo trozo (coloreado voraz)
  function trozos(lista, pv) {
    const t = new Map(), en = new Set(lista);
    for (const i of [...lista].sort((a, b) => pv[b].length - pv[a].length)) {
      const usados = new Set(pv[i].filter(j => j !== i && en.has(j) && t.has(j)).map(j => t.get(j)));
      let c = 0; while (usados.has(c)) c++; t.set(i, c);
    }
    return t;
  }
  function unidades(caras, pv, regla) {
    const fam = new Map(); caras.forEach((c, i) => (fam.get(c.g) || fam.set(c.g, []).get(c.g)).push(i));
    const de = [], piezas = [], juntas = [];
    for (const [g, l] of fam) {
      const tocan = l.some(i => pv[i].some(j => j !== i && caras[j].g === g));
      if (tocan) juntas.push(g);
      if (tocan && regla === 'vecinas') {
        const t = trozos(l, pv), m = Math.max(...t.values()) + 1, base = piezas.length;
        for (let k = 0; k < m; k++) piezas.push([]);
        for (const i of l) { de[i] = base + t.get(i); piezas[de[i]].push(i); }
      } else { const u = piezas.length; piezas.push(l.slice()); for (const i of l) de[i] = u; }
    }
    const n = piezas.length, ady = piezas.map(() => new Set()), area = piezas.map(l => l.reduce((s, i) => s + (caras[i].A || 0), 0));
    // Choques que no se pueden evitar: una pieza que toca su copia y, con la regla de la familia, dos piezas iguales que se tocan
    const inevitables = [];
    pv.forEach((l, i) => l.forEach(j => { if (j < i) return; if (j === i || de[i] === de[j]) inevitables.push([i, j]); else { ady[de[i]].add(de[j]); ady[de[j]].add(de[i]); } }));
    const g = piezas.map(l => caras[l[0]].g);
    return { de, piezas, n, ady, area, g, juntas, inevitables, copia: pv.some((l, i) => l.includes(i)) };
  }
  function minimo(U) {
    const nodos = [...Array(U.n).keys()];
    for (let k = 1; k <= U.n; k++) {
      const r = buscar(nodos, U.ady, (n, asig) => [...Array(Math.min(k, Math.max(-1, ...asig.values()) + 2)).keys()], (n, c, asig) => ![...U.ady[n]].some(m => asig.get(m) === c), n => -U.area[n]);
      if (r) return { k, exacto: true };
      // Demasiados pasos: se da el número del reparto voraz (puede sobrar alguno)
      if (buscar.cortado) { const t = trozos(nodos, nodos.map(n => [...U.ady[n]])); return { k: Math.max(k, Math.max(...t.values()) + 1), exacto: false }; }
    }
    return { k: U.n, exacto: true };
  }
  // Un color por unidad, de las piezas más grandes a las más pequeñas, sin que dos unidades que se tocan lleven el mismo
  // (con o.parecido, tampoco colores parecidos). Entre los posibles, el menos usado; si empatan, el primero de la lista.
  function repartir(U, colores, o = {}) {
    const nodos = [...Array(U.n).keys()], cs = [...new Set(colores)], par = o.parecido || (() => false);
    const pos = new Map(cs.map((c, i) => [c, i]));
    const prefs = (n, asig) => { const usos = new Map(cs.map(c => [c, 0])); for (const c of asig.values()) usos.set(c, usos.get(c) + 1); return [...cs].sort((a, b) => usos.get(a) - usos.get(b) || pos.get(a) - pos.get(b)); };
    const vale = (n, c, asig) => ![...U.ady[n]].some(m => asig.has(m) && (asig.get(m) === c || (o.estricto && par(asig.get(m), c))));
    const r = buscar(nodos, U.ady, prefs, vale, n => -U.area[n]);
    return r ? nodos.map(n => r.get(n)) : null;
  }
  function choques(cols, pv) {
    const L = [];
    pv.forEach((l, i) => l.forEach(j => { if (j > i && cols[i] && cols[i] === cols[j]) L.push([i, j]); }));
    return L;
  }
  // Quitar choques cambiando de color los menos bloques posibles (un bloque: lo que se pinta a la vez).
  // 1) Reparación local: el bloque que más choca pasa al color con menos choques (sin colores parecidos si se puede).
  // 2) Si quedan choques, una búsqueda que deja a cada bloque su color si puede. Se queda la que cambia menos.
  function arreglar(cols, pv, bloque, colores, parecido) {
    const B = new Map(); pv.forEach((l, i) => { if (!cols[i]) return; const b = bloque(i); (B.get(b) || B.set(b, []).get(b)).push(i); });
    const nodos = [...B.keys()], ady = new Map(), color = new Map();
    for (const b of nodos) { ady.set(b, new Set()); const c = B.get(b).map(i => cols[i]); color.set(b, c.every(x => x === c[0]) ? c[0] : null); }
    for (const b of nodos) for (const i of B.get(b)) for (const j of pv[i]) { const bj = bloque(j); if (bj !== b && cols[j] && B.has(bj)) ady.get(b).add(bj); }
    const cs = [...new Set(colores.concat([...color.values()].filter(Boolean)))], par = parecido || (() => false);
    const final = asig => { const nuevo = Array.isArray(cols) ? cols.slice() : { ...cols }, cam = []; for (const b of nodos) { const c = asig.get(b); if (c && c !== color.get(b)) { cam.push(b); for (const i of B.get(b)) nuevo[i] = c; } } return { cols: nuevo, cambiados: cam.flatMap(b => B.get(b)), quedan: choques(nuevo, pv), n: cam.length }; };
    // 1) reparación local
    const a1 = new Map(nodos.map(b => [b, color.get(b) || cols[B.get(b)[0]]]));
    const coste = (b, c) => { let k = 0; for (const m of ady.get(b)) { const d = a1.get(m); if (d === c) k += 10; else if (par(d, c)) k += 1; } return k; };
    const malos = () => nodos.filter(b => [...ady.get(b)].some(m => a1.get(m) === a1.get(b)));
    const tabu = new Map();
    for (let it = 0; it < 30 * nodos.length + 50; it++) {
      const L = malos(); if (!L.length) break;
      // el que más choca; si empatan, el que menos piezas tiene y el que ya se ha cambiado
      L.sort((x, y) => coste(y, a1.get(y)) - coste(x, a1.get(x)) || (a1.get(x) !== color.get(x) ? -1 : 0) - (a1.get(y) !== color.get(y) ? -1 : 0) || B.get(x).length - B.get(y).length);
      const b = L.find(x => (tabu.get(x) || -1) < it) || L[0];
      let mc = null, mk = 1e9; for (const c of cs) { if (c === a1.get(b)) continue; const k = coste(b, c) + (c === color.get(b) ? -0.5 : 0); if (k < mk) { mk = k; mc = c; } }
      if (mc === null) break; a1.set(b, mc); tabu.set(b, it + 2);
    }
    const r1 = final(a1);
    if (!r1.quedan.length) return r1;
    // 2) búsqueda completa
    const prefs = b => { const l = cs.filter(c => c !== color.get(b)); return color.get(b) ? [color.get(b), ...l] : l; };
    const r = buscar(nodos, Object.fromEntries([...ady]), prefs, (b, c, asig) => ![...ady.get(b)].some(m => asig.get(m) === c), b => (color.get(b) ? 1 : 0));
    const r2 = r && final(r);
    return r2 && r2.quedan.length < r1.quedan.length ? r2 : r1;
  }
  return { deLados, unidades, minimo, repartir, choques, arreglar };
})();
if (typeof module !== 'undefined') module.exports = VECINAS;
/* ===== Kit de dibujo · la etapa Colorear (© 2026 Carlos Moreno Otto) =====
   Paletas en grupos que pintan todo el dibujo (y cambian los colores de sitio), retocar pieza a pieza, cartas de acuarela,
   «Con qué pintar» y la lista de la compra, color de las líneas, deshacer, teclado, zoom, guardar la imagen y, si la app
   lo quiere, «Otro color» con miniaturas para comparar.
   DIBUJO.colorear(o) pinta la etapa en o.cont. Lo que pone la app:
     st, prefs, guardar   estado del dibujo (colores, paleta, giro, color, igual, lineas), estado general (carta) y guardar()
     caras, ngrupos       las piezas para colorear ({ v, g, A }) y cuántos grupos de piezas iguales hay
     nombre, app          nombre del dibujo y { nombre, web } de la app (para la lista de la compra)
     textos               { todo: 'toda la estrella', pinta: 'Pinta la estrella', pintada: 'Estrella pintada' }
     aria                 descripción del dibujo para el lector de pantalla
     svg(cols, lineas, sel, aqui), vb()   el dibujo coloreado y su viewBox
     imagen()             { cuerpo, vb, nombre, trazo } para «Guardar imagen»
     papel                enlace de «Siguiente: en papel»
     nav                  (opcional) { inicio(), vecina(sel, aqui, [dx, dy]) } para ir con las flechas a la pieza de al lado
     vecinas              (opcional) vecinas[i]: piezas que tocan la i, también en otras copias del mosaico (si no, por lados iguales)
     otroColor, mini(cols) (opcional) el botón «Otro color» y la miniatura de cada opción
     masOpciones, alPintar (opcional) html al principio de «Líneas del dibujo» y lo que hacer cada vez que se repinta
     propias, tituloPropias (opcional, kit 1.2) paletas del dibujo, { n, d, c, porGrupo }: cada grupo de piezas lleva su color
                          tal cual (los colores del alicatado original); salen las primeras, en su propio grupo
   Piezas vecinas (kit 1.1): las paletas dicen si cumplen «dos piezas que se tocan no llevan el mismo color» y reparten
   sus colores sin choques; «Completar» añade los colores que faltan; al retocar, Permitir / Avisar / No dejar (prefs.vecinas),
   pincel con los colores que chocan tachados, «Ver choques» y «Arreglar choques». Ver vecinas.js.
   Kit 1.10 (Mosaicos 3.36): paletas de una sola pintura (aguadas), «Mis pinturas» (las que ya tienes de la carta),
   color dominante y acento, comparar dos paletas con la parte de cada color, el color de la cinta o de las juntas de
   cada paleta (st.junta), y las paletas del dibujo en dos grupos: la del original (original: true) y sus variantes.
     tituloOriginal       (opcional) título del grupo de la paleta del original
     reserva              (opcional) true: el color de la cinta de la paleta no se reparte entre las piezas (si quedan bastantes)
   Kit 1.15 (Mosaicos 3.81): Pintar más claro. Un solo botón «Barajar» (los colores de la paleta, de sitio); «Colores al azar»,
   las miniaturas, los grises, dominante y acento, comparar y las líneas van plegados bajo «Afinar»; «✓ Cumple» solo sale si
   alguna paleta no cumple; la regla de las vecinas, en «Más opciones» del pincel; «Guardar imagen», en su tarjeta (#tarj-img);
   las paletas retiradas («oculta») no se enseñan y dejan su sitio a la que queda («en»).
   Kit 1.17 (Mosaicos 3.89): «Otro color» pasa a ser «Variaciones», con su botón junto a «Barajar». Tres vistas: «Con esta
   paleta» (los repartos de la paleta y combinaciones al azar), «Con otras paletas» (lo de antes) y «Guardadas» (st.favs,
   hasta 12 por dibujo). Cada miniatura dice su contraste (claridad de los dos colores que más ocupan: alto, medio o bajo,
   con barras de distinta altura); «Fijar el color de las piezas más grandes» y «Ver en grises» dentro de la ventana.
   Kit 1.18 (Mosaicos 3.90): la marca y «Mis pinturas» son de la caja de pinturas (caja.js, Ajustes), para toda la app;
   prefs.carta y prefs.mias la leen y la escriben. En «En papel», el resumen de la caja con «Cambiar mi caja de pinturas».
   Paleta «Con mis pinturas» (la primera, con una marca y 2 pinturas o más): el blanco del papel y las tuyas que más se
   distinguen en claridad; «Otras de mis pinturas» (st.miasSem) elige otras. En Retocar, «Solo mis pinturas» (prefs.pincelMias)
   y en cada color del pincel su número de claridad (1, muy clara; 9, muy oscura). Si dos piezas vecinas quedan con la misma
   claridad, se avisa. «Hoja de pruebas» (PDF A4): los colores del dibujo y tus pinturas, con casillas para probarlas en papel.
   Devuelve { pintar, deseleccionar }. */
DIBUJO.colorear = function (o) {
  const EN_ = () => typeof INGLES !== 'undefined' && !!INGLES;   // kit 1.25
  const $ = id => document.getElementById(id), { esc, anunciar } = DIBUJO;
  // Paletas propias del dibujo (kit 1.2): se quitan las del dibujo anterior y se ponen las de este, al final de PALETAS
  const DEL_DIBUJO = ['propias', 'original'], delDibujo = p => DEL_DIBUJO.includes(p.g);
  for (let i = PALETAS.length - 1; i >= 0; i--) if (delDibujo(PALETAS[i])) PALETAS.splice(i, 1);
  for (let i = GRUPOS_PAL.length - 1; i >= 0; i--) if (DEL_DIBUJO.includes(GRUPOS_PAL[i][0])) GRUPOS_PAL.splice(i, 1);
  const N_KIT = PALETAS.length;
  if (o.propias && o.propias.length) {
    // kit 1.10: primero la paleta del original (si la hay), luego sus variantes; los índices siguen el orden de o.propias
    PALETAS.push(...o.propias.map(p => Object.assign({ g: p.original ? 'original' : 'propias' }, p)));
    if (o.propias.some(p => !p.original)) GRUPOS_PAL.unshift(['propias', o.propias.some(p => p.original) ? (o.tituloVariantes || 'Variantes') : (o.tituloPropias || 'Colores del original')]);
    if (o.propias.some(p => p.original)) GRUPOS_PAL.unshift(['original', o.tituloOriginal || 'Como el original']);
  }
  const st = o.st, prefs = o.prefs, caras = o.caras, ng = Math.max(1, o.ngrupos || 1), T = o.textos;
  st.colores = st.colores || {};
  // kit 1.10: la paleta se guarda también por su nombre (st.palN): las del dibujo van detrás de las del kit y cambian de
  // número cuando el kit añade paletas (en la 1.10, las de una sola pintura)
  // (kit 1.11: y las de época, que van justo después de las de una sola pintura)
  { const U0 = PALETAS.findIndex(p => p.una), nU = PALETAS.filter(p => p.una).length + PALETAS.filter(p => p.g === 'epoca').length + PALETAS.filter(p => p.mias).length;   // kit 1.18: y «Con mis pinturas»
    if (st.palN == null && U0 >= 0 && st.paleta >= U0 && st.paleta + nU < PALETAS.length) st.paleta += nU;
    else if (st.palN != null && !(PALETAS[st.paleta] && PALETAS[st.paleta].n === st.palN)) { let k = PALETAS.findIndex(p => p.n === st.palN && !p.oculta); if (k < 0) k = PALETAS.findIndex(p => (p.ant || []).includes(st.palN) && !p.oculta); if (k < 0) k = PALETAS.findIndex(p => p.n === st.palN || (p.ant || []).includes(st.palN)); if (k >= 0) st.paleta = k; }
    // kit 1.15: una paleta retirada deja su sitio a la que queda en su lugar (los colores del dibujo no se tocan)
    { const P = PALETAS[st.paleta]; if (P && P.oculta) { const k = PALETAS.findIndex(p => p.n === P.en && !p.oculta); if (k >= 0) st.paleta = k; } } }
  let pal = PALETAS[st.paleta] ? st.paleta : Math.max(0, PALETAS.findIndex(p => !p.oculta)), sel = -1, aqui = null, deshacer = [];
  if (PALETAS[st.paleta]) st.palN = PALETAS[st.paleta].n;
  const ponPal = p => { pal = st.paleta = p; st.palN = PALETAS[p].n; };
  st.extra = st.extra || {}; st.regla = st.regla === 'vecinas' ? 'vecinas' : 'familia';
  const PV = o.vecinas || VECINAS.deLados(caras);
  // Colores parecidos: con poca diferencia de claridad (L* < 15) no se distinguen bien en el papel
  const parecido = (a, b) => a !== b && Math.abs(ACUARELA.claridad(a) - ACUARELA.claridad(b)) < 15;
  const UC = {}, U = () => UC[st.regla] || (UC[st.regla] = VECINAS.unidades(caras, PV, st.regla));
  const MC = {}, minimo = () => MC[st.regla] || (MC[st.regla] = VECINAS.minimo(U()));
  const modo = () => ['permitir', 'avisar', 'no'].includes(prefs.vecinas) ? prefs.vecinas : 'avisar';
  let marca = new Set(), cambio = new Set(), verChoques = false, toque = null, pend = -1;   // kit 1.26: toque = la copia tocada ({ i, n }); pend = pieza que espera color en la bandeja
  const carta = () => (typeof CAJA !== 'undefined' ? CAJA.carta() : CARTAS[prefs.carta] ? prefs.carta : '');
  // kit 1.10 · Paletas de una sola pintura: sin carta, sus aguadas; con una carta, las de su pintura oscura más parecida
  const UNA = {}, pintUna = p => { const k = carta() + '|' + p; return UNA[k] || (UNA[k] = ACUARELA.oscura(carta(), PALETAS[p].una)); };
  const cDe = p => { const P = PALETAS[p]; if (P.mias) return cMias(); if (!P.una || !carta()) return P.c; const c = pintUna(p); return ACUARELA.aguadas(ACUARELA.nombre(c), c[3]); };
  const nomPal = p => PALETAS[p].una && carta() ? pintUna(p)[1] : PALETAS[p].n;
  // La pintura de un color: [pintura, exacta]. Una aguada es de su pintura; el blanco del papel no lleva pintura
  const pint = h => { const a = ACUARELA.aguada(h); return a ? (a.papel ? null : ACUARELA.pintura(carta(), a.base)) : ACUARELA.pintura(carta(), h); };
  const aPintura = h => { if (ACUARELA.aguada(h)) return h.toLowerCase(); const r = ACUARELA.pintura(carta(), h); return r ? r[0][3].toLowerCase() : h; };
  // kit 1.10 · Mis pinturas: las que ya tienes de la carta elegida (prefs.mias[carta], para todos los dibujos)
  const mias = () => typeof CAJA !== 'undefined' ? CAJA.mias(carta()) : new Set(((prefs.mias || {})[carta()] || []).map(h => String(h).toLowerCase()));
  // kit 1.18 · Tus pinturas (sin los blancos: el blanco es el del papel), de claro a oscuro
  const misPint = () => { const M = mias(); return carta() ? ACUARELA.ordenada(carta()).filter(c => M.has(c[3].toLowerCase()) && ACUARELA.claridad(c[3]) < 93) : []; };
  // La paleta «Con mis pinturas»: el blanco del papel y las tuyas que más se distinguen en claridad (con st.miasSem, otras)
  function cMias() {
    const L = misPint(), papel = ['Blanco del papel', ACUARELA.PAPEL]; if (!L.length) return [papel];
    const k = Math.min(L.length, Math.max(minimo().k - 1, 3)), sem = st.miasSem || 0;
    let x = 11 + sem * 7919; const azar = () => (x = (x * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 3; i++) azar();
    const cl = c => ACUARELA.claridad(c[3]), Lp = ACUARELA.claridad(ACUARELA.PAPEL);
    const el = [sem ? L[Math.floor(azar() * L.length)] : L[L.length - 1]];
    while (el.length < k) {
      let m = null, d0 = -1;
      for (const c of L) { if (el.includes(c)) continue; const d = Math.min(Lp - cl(c), ...el.map(e => Math.abs(cl(e) - cl(c)))) + (sem ? azar() * 14 : 0); if (d > d0) { d0 = d; m = c; } }
      if (!m) break; el.push(m);
    }
    return [papel].concat(el.sort((a, b) => cl(b) - cl(a)).map(c => [ACUARELA.nombre(c), c[3].toLowerCase()]));
  }
  const esMias = p => !!(PALETAS[p] && PALETAS[p].mias);
  // Las cachés de cada paleta llevan, en la de «Con mis pinturas», las pinturas y st.miasSem
  const kp = p => esMias(p) ? p + ':' + (st.miasSem || 0) + ':' + [...mias()].join() : p;
  // Colores del pincel: los de la paleta o, con una marca elegida, toda su carta de claro a oscuro (con una sola pintura, sus aguadas)
  // kit 1.18: con «Solo mis pinturas» (y alguna marcada), el blanco del papel y las tuyas
  const pincelMias = () => !!carta() && prefs.pincelMias !== false && misPint().length > 0 && !PALETAS[pal].una;
  const pincel = () => pincelMias() ? [['Blanco del papel', ACUARELA.PAPEL]].concat(misPint().map(c => [ACUARELA.nombre(c), c[3].toLowerCase()])) : carta() && !PALETAS[pal].una ? ACUARELA.ordenada(carta()).map(c => [ACUARELA.nombre(c), c[3].toLowerCase()]) : cDe(pal).concat(st.extra[pal] || []);
  let col = st.color || cDe(pal)[1][1];
  const igual = () => st.igual !== false;
  const tira = c => `<span class="pal-tira" aria-hidden="true">${c.map(x => `<i style="background:${x[1]}"></i>`).join('')}</span>`;
  const grupos = GRUPOS_PAL.filter(([g]) => PALETAS.some(p => p.g === g && !p.oculta)).map((x, i) => [x, x[0] === 'mias' ? -3 : o.propias && o.propias.length && x[0] === 'libros' ? -1 : DEL_DIBUJO.includes(x[0]) ? -2 : i]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  o.cont.innerHTML = `
      <div class="cz">
        <div class="lienzo fijo" id="lz"><svg class="dib" id="dib" viewBox="${o.vb()}" role="application" tabindex="0" aria-label="${esc(o.aria)}" aria-describedby="col-estado"></svg>
          <div class="sobre"><button class="redondo" id="desh" aria-label="Deshacer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg></button></div>
          <div class="bandeja" id="bandeja" hidden><p class="bandeja-t" id="bandeja-t"></p><div class="bandeja-av" id="bandeja-av" hidden><p id="bandeja-avt"></p><button type="button" id="bandeja-arr">${EN_() ? 'Fix clashes' : 'Arreglar choques'}</button></div><div class="bandeja-c" role="group" aria-labelledby="bandeja-t" id="bandeja-c"></div><button type="button" class="bandeja-x" id="bandeja-x" aria-label="${EN_() ? 'Close the colours' : 'Cerrar los colores'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div></div>
        <div class="panel">
          <section class="tarj"><h2 style="margin-top:0">Paletas</h2>
            <p class="muted" style="margin:0 0 6px">Toca una paleta para pintar ${T.todo}.</p>
            <p class="vec-nota" id="vec-nota" style="margin:0 0 6px" hidden></p>
            <div id="regla" hidden><p style="margin:0 0 4px" id="h-regla"></p><div class="ops" role="group" aria-labelledby="h-regla"><button data-r="familia">Cada familia, de un color</button><button data-r="vecinas">Que no se toquen</button></div></div>
            <label class="fila" id="fila-solo" hidden><input type="checkbox" id="solo"> Solo las que no juntan dos piezas del mismo color</label>
            <label class="fila" id="fila-mias" hidden><input type="checkbox" id="mias-solo"> Solo las paletas que salen con mis pinturas</label>
            <p class="muted" id="mias-nota" style="margin:0 0 6px" hidden>Ninguna paleta sale solo con las pinturas que has marcado: se enseñan todas, con las que faltan en cada una.</p>
            <div id="paletas"></div>
            <p class="muted mt" id="pal-nota" aria-live="polite" style="margin-bottom:0"></p>
            <div class="ops mt" id="pal-arreglo" hidden><button id="completar"></button><button id="quitar-extra">Quitar los colores añadidos</button></div>
            <div class="ops mt"><button id="girar">🎲 Barajar</button><button id="otras-mias" hidden>🎨 Otras de mis pinturas</button>${o.otroColor ? '<button id="otro">🔀 Variaciones</button>' : ''}<button id="borrar">Borrar colores</button></div>
            <h3 class="kit-afinar-t" id="h-afinar">Afinar los colores</h3>
            <details class="mt kit-mas kit-afinar"><summary>Consejos para elegir los colores</summary><ol class="consejos-color">
              <li>Empieza con un fondo claro, un color dominante y un acento, y repite el dominante siempre en las mismas piezas para que se lea el ritmo del patrón.</li>
              <li>Usa de 3 a 5 colores: la riqueza la pone la geometría.</li>
              <li>Que el color siga la simetría: cada familia de piezas, siempre del mismo color.</li>
              <li>Dos piezas que se tocan no van del mismo color (la regla del alicatado).</li>
              <li>Deja la cinta del lazo en blanco o muy clara.</li>
              <li>Mejor contraste de claro y oscuro que de color: si se lee en blanco y negro, funciona.</li>
              <li>Con acuarela, pinta primero los huecos más oscuros y reserva la cinta con el blanco del papel (o con líquido de enmascarar si es muy fina). El oro, al final.</li>
              <li>Al tocar una paleta, su primer color va a las piezas más grandes y dos piezas que se tocan no llevan el mismo color. «Barajar» (o volver a tocar la paleta) cambia esos mismos colores de sitio.</li></ol></details>
            <details class="mt kit-mas kit-afinar" id="mas-probar"><summary>🧪 Más maneras de probar</summary>
              <div class="ops"><button id="probar">Colores al azar</button></div>
              <p class="muted" style="margin:4px 0 0">«Colores al azar» usa solo algunos colores de la paleta, repartidos de otra manera.</p>
              <label class="fila mt"><input type="checkbox" id="grises"> Ver en claro y oscuro (en grises)</label>
              <p class="muted" style="margin:4px 0 0">Si dos piezas que se tocan se confunden en gris, también se confundirán en el papel: cambia una por un color más claro o más oscuro.</p></details>
            <details class="mt kit-mas kit-afinar" id="dya"><summary>🎯 Color dominante y acento</summary>
              <p class="muted" style="margin:0 0 6px">Elige qué color manda (irá a la mayor parte del dibujo) y cuál es el acento (solo a las piezas más pequeñas). Los demás se reparten entre el resto.</p>
              <div class="kit-dos"><label class="kit-campo"><span>Dominante</span><select id="dya-d"></select></label><label class="kit-campo"><span>Acento</span><select id="dya-a"></select></label></div>
              <div class="ops mt"><button id="dya-ok">Repartir así</button></div><p class="msg" id="dya-msg" role="status" aria-live="polite"></p></details>
            <details class="mt kit-mas kit-afinar" id="cmp2"><summary>🪞 Comparar dos paletas</summary>
              <p class="muted" style="margin:0 0 6px">El mismo dibujo con dos paletas, una al lado de la otra. Debajo, la parte del dibujo que lleva cada color, de claro a oscuro.</p>
              <div class="cmp2" id="cmp2-caja"></div><p class="msg" id="cmp2-msg" role="status" aria-live="polite"></p></details>
            <details class="mt kit-mas kit-afinar" id="lin-d"><summary>✒️ Líneas del dibujo</summary>
              ${o.masOpciones || ''}
              <p style="margin:0 0 4px">Líneas</p><div class="ops" role="group" aria-label="Color de las líneas" id="lineas">${Object.entries(LINEAS).map(([k, v]) => `<button data-l="${k}">${v[0]}</button>`).join('')}</div></details>
          </section>
          <section class="tarj"><h3 style="margin-top:0">Retocar pieza a pieza</h3>
            <p class="muted" id="col-estado" aria-live="polite" style="margin:0 0 8px"></p>
            <div class="muestras" role="group" aria-label="Colores del pincel" id="muestras"></div>
            <p class="muted" id="h-toque" style="margin:6px 0 0">Toca una pieza para pintarla del color elegido; tócala otra vez para quitarle el color.</p>
            <p class="muted" id="h-cl" style="margin:6px 0 0">El número de cada color es su claridad: 1, muy clara; 9, muy oscura.</p>
            <label class="fila mt" id="fila-pmias" hidden><input type="checkbox" id="pincel-mias"> Solo mis pinturas</label>
            <label class="fila mt"><input type="checkbox" id="igual"> Pintar a la vez todas las piezas iguales<span id="igual-nota"></span></label>
            <div class="ops mt"><button id="ver-choques" aria-pressed="false">Ver choques</button><button id="arreglar">🩹 Arreglar choques</button></div>
            <p class="msg" id="vec-msg" role="status" aria-live="polite"></p>
            <details class="mt kit-mas kit-afinar" id="vec-d"><summary>Más opciones</summary>
              <p style="margin:0 0 4px" id="h-vec">Si dos piezas que se tocan quedan del mismo color:</p>
              <div class="ops" role="group" aria-labelledby="h-vec" id="vec-modo"><button data-m="permitir">Permitir</button><button data-m="avisar">Avisar</button><button data-m="no">No dejar</button></div></details>
          </section>
          <section class="tarj"><h3 style="margin-top:0" id="h-carta">Carta de acuarela</h3>
            <div class="ops" role="group" aria-labelledby="h-carta" id="cartas"><button data-cv="">Ninguna</button>${Object.entries(CARTAS).map(([k, v]) => `<button data-cv="${k}">${v.nombre}${k === 'wn' ? ' (W&amp;N)' : ''}</button>`).join('')}</div>
            <p class="muted mt" style="margin-bottom:0">Elige la marca con la que vas a pintar: los colores del dibujo pasan a sus pinturas, con el nombre y la referencia de cada una, y el pincel muestra su carta. En pantalla los colores son aproximados.</p>
            <div class="caja-res mt" id="mias-d" hidden><p style="margin:0 0 6px"><b id="mias-s">🎨 Mis pinturas</b> · <span id="mias-r"></span></p>
              <p class="muted" style="margin:0 0 6px">Tu caja de pinturas vale para todos los dibujos: se cambia en Ajustes. Cada paleta dice si sale con tus pinturas, la lista de la compra lleva solo las que te faltan y las mezclas se calculan con las tuyas.</p>
              <div class="ops"><button id="caja-ir">🎨 Cambiar mi caja de pinturas</button><button id="mias-dib">Marcar las de este dibujo</button></div></div>
            <div class="ops mt"><button id="hoja-pr">🧪 Hoja de muestras (PDF)</button></div>
            <p class="muted" style="margin:4px 0 0">Una hoja A4 para pintar en tu mismo papel antes de empezar: cada color con el número de la plantilla numerada, una casilla sola, otra junto a su vecina y un renglón para apuntar la receta que funcionó. Al final, tus pinturas.</p>
            <p class="msg" id="hoja-msg" role="status" aria-live="polite"></p>
            <div id="con-que" hidden><h4 class="mt" style="margin-bottom:4px">Con qué pintar</h4><p class="muted" id="carta-marca" style="margin:0 0 6px"></p><ul class="pinturas" id="lista-pint"></ul>
              <p class="muted" style="margin:0 0 6px">Debajo de cada pintura, su pigmento (el código de la etiqueta, como PB29), si es transparente u opaca, si granula y si mancha el papel (no se puede corregir). Sale del nombre de la pintura: confírmalo en la etiqueta del tubo. Las mezclas prefieren pinturas de un solo pigmento, que ensucian menos.</p>
              <div class="ops"><button id="compra">🛒 Lista de la compra</button></div></div>
          </section>
          <section class="tarj" id="tarj-orden" hidden><h3 style="margin-top:0">Orden para pintar</h3>
            <p class="muted" style="margin:0 0 6px">De claro a oscuro, con la parte del dibujo que lleva cada color. Con acuarela, deja secar cada color antes del siguiente.</p>
            <ol class="orden-pintar" id="orden"></ol></section>
          <section class="tarj" id="tarj-img"><h3 style="margin-top:0">Guardar imagen</h3>
            ${DIBUJO.imgOpcionesHTML('img-op')}
            <div class="ops mt"><button id="bajar">⬇️ Guardar imagen</button><button class="prim" id="a-papel">Siguiente: en papel ›</button></div>
            <p class="msg" id="col-msg" role="status" aria-live="polite"></p>
          </section>
        </div>
      </div>`;
  // kit 1.10: con una carta, se guardan también las pinturas usadas (para la cartela de la obra)
  const guardar = () => { st.pinturas = carta() ? { carta: carta(), l: lista().map(e => (e.exacta ? '' : '≈ ') + ACUARELA.nombre(e.c)) } : null; o.guardar(); };
  const dib = $('dib'), lz = $('lz'); DIBUJO.fijar(lz); DIBUJO.zoomable(lz);
  $('grises').onchange = e => dib.classList.toggle('grises', e.target.checked);   // kit 1.3: el dibujo en grises, para juzgar el claro y el oscuro
  $('igual').checked = igual(); $('igual').onchange = e => { st.igual = e.target.checked; guardar(); };
  // kit 1.29 · En las paletas del dibujo los nombres son los de sus piezas («Zafate»): como nombre de un color confunden. Se da el del color
  const COLS_NOM = PALETAS.filter(p => !delDibujo(p)).flatMap(p => p.c);
  const nomCol = (n, h) => delDibujo(PALETAS[pal]) && PALETAS[pal].c.some(x => x[1] === h && x[0] === n) ? ACUARELA.nombreLibre(h, COLS_NOM) : n;
  const nombreDe = hex => {
    const a = ACUARELA.nombreAguada(carta(), hex); if (a) return a;
    const r = ACUARELA.pintura(carta(), hex); if (r) return (r[1] ? '' : '≈ ') + ACUARELA.nombre(r[0]);
    return ACUARELA.nombreLibre(hex, (delDibujo(PALETAS[pal]) ? [] : PALETAS[pal].c).concat(COLS_NOM));   // kit 1.9: exacto, ≈ el más parecido o su descripción, nunca solo «color»
  };
  // Pinturas que usa el coloreado: [pintura, exacta, piezas]
  function lista() {
    const M = new Map();
    for (const h of Object.values(st.colores)) { const r = pint(h); if (!r) continue; const e = M.get(r[0][3]) || { c: r[0], exacta: true, n: 0 }; e.n++; if (!r[1]) e.exacta = false; M.set(r[0][3], e); }
    const T = mias(); return [...M.values()].map(e => Object.assign(e, { tengo: T.has(e.c[3].toLowerCase()) })).sort((a, b) => b.n - a.n);
  }
  function muestras() {
    $('paletas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.p === pal && Object.keys(st.colores).length > 0));
    const P = pincel(); if (!P.some(x => x[1] === col)) col = st.color = P[Math.min(1, P.length - 1)][1];
    const caja = $('muestras'), sc = caja.scrollTop;
    caja.classList.toggle('carta', !!carta() && !PALETAS[pal].una);
    caja.setAttribute('aria-label', carta() && !PALETAS[pal].una ? 'Colores de la carta ' + CARTAS[carta()].nombre : 'Colores de la paleta ' + nomPal(pal));
    // kit 1.18: cada color con su número de claridad (1, muy clara; 9, muy oscura), que no depende de ver el color;
    // el nombre accesible sale del contenido («Ultramar, claridad 7»), sin aria-label (así coincide con lo que se ve)
    caja.innerHTML = P.map(([n, h]) => { const x = sel >= 0 && choca(sel, h), v = ACUARELA.n9(h); return `<button data-c="${h}" aria-pressed="${h === col}"${x ? ' class="choca"' : ''}><i style="background:${h}"></i><span>${esc(nomCol(n, h))}</span><b class="cl"><small class="sr-only">, claridad </small>${v}</b>${x ? '<small class="sr-only"> (choca con una pieza vecina)</small>' : ''}</button>`; }).join('');
    caja.scrollTop = sc; bandeja(P);
    $('lineas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === (st.lineas || 'tinta')));
    $('cartas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cv === carta()));
    $('vec-modo').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === modo()));
    $('regla').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === st.regla));
    $('ver-choques').hidden = modo() === 'permitir'; $('ver-choques').setAttribute('aria-pressed', verChoques && modo() !== 'permitir');
    $('igual-nota').textContent = st.regla === 'vecinas' && U().juntas.length ? ' (las que no se tocan)' : '';
    $('otras-mias').hidden = !esMias(pal) || misPint().length <= 3;
    $('fila-pmias').hidden = !(carta() && misPint().length && !PALETAS[pal].una); $('pincel-mias').checked = prefs.pincelMias !== false;
    notaPaleta(); llenarDya(); pintarMias();
  }
  function pintar() {
    if (!$('tarj-orden')) return;   // kit 1.28: un aviso que llega tarde, ya en otra etapa
    dib.setAttribute('viewBox', o.vb());
    dib.innerHTML = o.svg(st.colores, st.lineas, sel, aqui); const n = Object.keys(st.colores).length;
    // Orden para pintar: los colores usados, de claro a oscuro, con su parte de la superficie y cuántas piezas distintas llevan
    { const area = c => c.A != null ? c.A : Math.abs(c.v.reduce((s, p, i) => { const q = c.v[(i + 1) % c.v.length]; return s + p.x * q.y - q.x * p.y; }, 0) / 2);
      const tot = caras.reduce((s, c) => s + area(c), 0), por = new Map();
      caras.forEach((c, i) => { const h = st.colores[i]; if (!h) return; const k = h.toLowerCase(), e = por.get(k) || { h, a: 0, n: 0 }; e.a += area(c); e.n++; por.set(k, e); });
      const L = [...por.values()].sort((a, b) => ACUARELA.claridad(b.h) - ACUARELA.claridad(a.h)), pct = a => Math.max(1, Math.round(100 * a / tot));
      $('tarj-orden').hidden = !L.length;
      $('orden').innerHTML = L.map(e => `<li data-h="${e.h.toLowerCase()}" data-pct="${pct(e.a)}"><i style="background:${e.h}" aria-hidden="true"></i><span><b>${esc(nombreDe(e.h))}</b> · ${pct(e.a)} % del dibujo · ${/^cintas?\b/i.test(nombreDe(e.h)) ? 'la cinta entera (si es del color del papel, no se pinta: se deja en blanco)' : e.n === 1 ? '1 pieza distinta' : e.n + ' piezas distintas'}</span></li>`).join('')
        + (n < caras.length && L.length ? `<li class="sin"><i aria-hidden="true"></i><span>Sin pintar (el blanco del papel) · ${pct(tot - L.reduce((s, e) => s + e.a, 0))} % del dibujo</span></li>` : ''); }
    const todas = verChoques && modo() !== 'permitir' ? new Set(VECINAS.choques(st.colores, PV).flat()) : new Set();
    // Marcas encima de la pieza: un trazo blanco ancho y otro oscuro a rayas (choque) o a puntos (cambiada), que se ven sobre cualquier color
    const marcar = (x, c) => { for (const k of [c, 'm-claro']) { const a = x.cloneNode(); a.removeAttribute('data-i'); a.removeAttribute('style'); a.setAttribute('class', k); a.setAttribute('fill', 'none'); a.setAttribute('aria-hidden', 'true'); x.after(a); } };
    // kit 1.26 · Al tocar con el dedo, el choque se marca solo en la copia tocada (antes, en todas las copias de las piezas que chocan); el resto, con «Ver choques»
    const solo = toque && marca.size ? (E => E[toque.n] || E[0])(dib.querySelectorAll(`.cara[data-i="${toque.i}"]`)) : null;
    if (solo) { solo.classList.add('choque'); marcar(solo, 'm-choque'); }
    if (pend >= 0) dib.querySelectorAll(`.cara[data-i="${pend}"]`).forEach((x, k) => { if (!toque || k === toque.n) x.classList.add('sel', 'aqui'); });
    if ((marca.size && !solo) || cambio.size || todas.size) dib.querySelectorAll('.cara[data-i]').forEach(x => { const i = +x.dataset.i; if ((marca.has(i) && !solo) || todas.has(i)) { x.classList.add('choque'); marcar(x, 'm-choque'); } else if (cambio.has(i)) { x.classList.add('cambiada'); marcar(x, 'm-cambio'); } });
    if (verChoques && modo() !== 'permitir') { const L = VECINAS.choques(st.colores, PV), k = L.length, f = inevitables(L); $('vec-msg').textContent = k ? `${k === 1 ? 'Hay 1 sitio' : `Hay ${k} sitios`} con dos piezas vecinas del mismo color (borde grueso a rayas).${f ? ` ${f === k ? (k === 1 ? 'Es' : 'Son') : `${f} de ellos son`} piezas iguales que se tocan: para evitarlos, elige la regla «Que no se toquen».` : ''}` : 'No hay piezas vecinas del mismo color.'; }
    $('col-estado').textContent = `Pincel: ${nombreDe(col)}. ${n ? `Pintadas ${n} de ${caras.length} piezas.` : 'Aún no has pintado ninguna pieza.'}`; $('desh').disabled = !deshacer.length;
    $('con-que').hidden = !carta();
    if (carta()) {
      const K = CARTAS[carta()], L = lista();
      $('carta-marca').textContent = `${K.marca === K.nombre ? K.nombre : K.nombre + ' (' + K.marca + ')'} · ${K.colores.length} colores. ≈ quiere decir que es la pintura más parecida.`;
      $('lista-pint').innerHTML = L.length ? L.map(e => `<li><i style="background:${e.c[3]}" aria-hidden="true"></i><span>${e.exacta ? '' : '≈ '}<b>${esc(ACUARELA.nombre(e.c))}</b> · ${e.n} ${e.n === 1 ? 'pieza' : 'piezas'}${mias().size ? (e.tengo ? ' · ✓ la tienes' : ' · ☐ te falta') : ''}${(t => t ? `<small class="pig">${esc(t)}</small>` : '')(ACUARELA.pigmentoTxt(e.c, EN_()))}</span></li>`).join('') : `<li class="muted">${T.pinta} y aquí saldrán las pinturas que usas.</li>`;
      $('compra').disabled = !L.length;
    }
    avisoBandeja(); contorno();
    if (o.alPintar) o.alPintar();
  }
  const recordar = () => { deshacer.push(JSON.stringify(st.colores)); if (deshacer.length > 40) deshacer.shift(); };
  // Lo que se pinta a la vez al tocar la pieza i: ella sola o, con «todas las iguales», su familia (o el trozo de familia que no se toca)
  const aLaVez = i => igual() ? U().piezas[U().de[i]] : [i];
  // Piezas vecinas que quedarían del mismo color si se pinta la i con el color c
  function chocaCon(i, c) {
    const A = aLaVez(i), en = new Set(A), L = new Set();
    for (const k of A) for (const j of PV[k]) if (!en.has(j) && st.colores[j] === c) { L.add(j); L.add(k); }
    return L;
  }
  const choca = (i, c) => chocaCon(i, c).size > 0;
  // Choques entre piezas que se pintan a la vez (con la regla de la familia, piezas iguales que se tocan)
  const inevitables = L => igual() ? L.filter(([i, j]) => U().de[i] === U().de[j]).length : 0;
  // kit 1.13 · Tocar una pieza ya pintada del color del pincel le quita el color (y otro toque la vuelve a pintar)
  const quitarPieza = i => { recordar(); marca = new Set(); cambio = new Set(); st.giro = null; aLaVez(i).forEach(k => { delete st.colores[k]; }); $('vec-msg').textContent = verChoques ? $('vec-msg').textContent : ''; guardar(); pintar(); return true; };
  const yaPintada = i => (st.colores[i] || '').toLowerCase() === (col || '').toLowerCase();
  function pintarPieza(i) {
    if (yaPintada(i)) return quitarPieza(i);
    const L = modo() === 'permitir' ? new Set() : chocaCon(i, col);
    if (L.size && modo() === 'no') {
      sel = i; aqui = null; marca = L; cambio = new Set();
      $('vec-msg').textContent = `No se ha pintado: tocaría una pieza vecina pintada de ${nombreDe(col)}. Elige otro color (los que chocan salen tachados) o cambia a «Avisar».`;
      muestras(); pintar(); anunciar($('vec-msg').textContent); return false;
    }
    recordar(); marca = L; cambio = new Set();
    st.giro = null; aLaVez(i).forEach(k => { st.colores[k] = col; });
    // kit 1.18: si no choca de color pero sí de claridad (mismo número), también se avisa: en el papel se confundirán
    const v = ACUARELA.n9(col), igualCl = L.size ? null : (() => { const A = aLaVez(i), en = new Set(A); for (const k of A) for (const j of PV[k]) { const c = st.colores[j]; if (!en.has(j) && c && c.toLowerCase() !== col.toLowerCase() && ACUARELA.n9(c) === v) return c; } return null; })();
    $('vec-msg').textContent = L.size ? `Ojo: la pieza toca otra pintada de ${nombreDe(col)} (borde grueso a rayas). Puedes dejarla así, deshacer o pulsar «Arreglar choques».` : igualCl ? `Ojo: la pieza toca otra de ${nombreDe(igualCl)}, con la misma claridad (${v}). En el papel se confundirán: elige un color más claro o más oscuro.` : (verChoques ? $('vec-msg').textContent : '');
    guardar(); pintar(); if (L.size || igualCl) anunciar($('vec-msg').textContent); return true;
  }

  // ---- Repartir los colores de una paleta sin que dos piezas que se tocan lleven el mismo (vecinas.js) ----
  const colsPal = p => cDe(p).concat(st.extra[p] || []);
  // kit 1.10 · El color de la cinta o de las juntas con cada paleta: el que diga JUNTAS_PAL o su color más claro
  const juntaPal = p => { const P = PALETAS[p]; if (P.porGrupo) return null; const j = (typeof JUNTAS_PAL !== 'undefined' && !P.una && JUNTAS_PAL[P.n]) || [...cDe(p)].sort((x, y) => ACUARELA.claridad(y[1]) - ACUARELA.claridad(x[1]))[0][1]; return aPintura(j); };
  const ponJunta = p => { const j = p == null ? null : juntaPal(p); if (j) st.junta = j; else delete st.junta; };
  const unicos = p => {
    const c = [...new Set(colsPal(p).map(x => aPintura(x[1])))];
    // Con «reserva», el color de la cinta no va a las piezas (si quedan colores bastantes para que no se toquen dos iguales)
    if (o.reserva && !PALETAS[p].porGrupo) { const j = juntaPal(p), r = c.filter(x => x !== j); if (r.length >= Math.max(2, minimo().k)) return r; }
    return c;
  };
  // Las pinturas de una paleta y cuántas faltan entre las tuyas (los blancos no cuentan: son el blanco del papel)
  const pintsPal = p => [...new Set(colsPal(p).filter(x => ACUARELA.claridad(x[1]) < 93).map(x => pint(x[1])).filter(Boolean).map(r => r[0][3].toLowerCase()))];
  const FM = {}, faltanMias = p => { const M = mias(); if (!M.size) return 0; const k = [carta(), kp(p), JSON.stringify(st.extra[p] || []), M.size, [...M].join()].join('|'); return FM[k] != null ? FM[k] : (FM[k] = pintsPal(p).filter(h => !M.has(h)).length); };
  // Paletas que no se enseñan: las del kit que se llaman como una del dibujo (manda la del dibujo, con cada pieza en su color)
  // y, con una carta, las de una sola pintura que caen en la misma pintura que otra anterior
  const visible = i => { const P = PALETAS[i]; if (P.oculta) return false; if (P.mias) return misPint().length >= 2; if (!delDibujo(P) && PALETAS.some(q => delDibujo(q) && q.n === P.n)) return false; if (P.una && carta()) { const h = pintUna(i)[3]; for (let k = 0; k < i; k++) if (PALETAS[k].una && pintUna(k)[3] === h) return false; } return true; };
  const VIS = () => PALETAS.map((x, i) => i).filter(visible);
  // Reparto voraz por unidades (si la búsqueda no encuentra uno sin choques): el color menos usado entre los que no tienen las vecinas
  function voraz(c) {
    const u = U(), porU = [], usos = c.map(() => 0), orden = [...Array(u.n).keys()].sort((a, b) => u.area[b] - u.area[a]);
    for (const n of orden) {
      const cerca = new Set([...u.ady[n]].filter(m => porU[m] !== undefined).map(m => c.indexOf(porU[m])));
      let i = c.findIndex((x, j) => !cerca.has(j) && usos[j] === Math.min(...usos.filter((v, m) => !cerca.has(m))));
      if (i < 0) i = usos.indexOf(Math.min(...usos));
      porU[n] = c[i]; usos[i]++;
    }
    return porU;
  }
  const reparto = (c, estricto) => VECINAS.repartir(U(), c, { parecido, estricto });
  // Cómo queda cada paleta con este patrón: cumple, cumple con colores parecidos o le faltan colores
  const EC = {};
  function estado(p) {
    const k = [st.regla, carta(), kp(p), JSON.stringify(st.extra[p] || [])].join('|'); if (EC[k]) return EC[k];
    const c = unicos(p), m = minimo().k;
    let e;
    if (c.length < m) e = { t: 'faltan', n: m - c.length };
    else if (reparto(c, true)) e = { t: 'cumple' };
    else if (reparto(c, false)) e = { t: 'parecidos' };
    else e = { t: 'faltan', n: 1 };
    e.sobran = c.length - m; return (EC[k] = e);
  }
  const colores = porU => { const r = {}; caras.forEach((x, n) => r[n] = porU[U().de[n]]); return r; };
  const repartir = c => { const e = c.length >= minimo().k && (reparto(c, true) || reparto(c, false)); return e || voraz(c); };
  const conPaleta = p => colores(repartos(p)[0]);
  // Los colores de cada pieza con una paleta (las del dibujo, cada grupo de piezas con el suyo)
  const colsDe = p => { const PG = PALETAS[p].porGrupo; if (!PG) return conPaleta(p); const r = {}; caras.forEach((x, k) => r[k] = aPintura(PG[x.g] || PG[0])); return r; };
  // La parte del dibujo de cada color, de claro a oscuro: [{ h, a, n, pct }]
  const areaCara = c => c.A != null ? Math.abs(c.A) : Math.abs(c.v.reduce((s, p, i) => { const q = c.v[(i + 1) % c.v.length]; return s + p.x * q.y - q.x * p.y; }, 0) / 2);
  function partes(cols) {
    const tot = caras.reduce((s, c) => s + areaCara(c), 0) || 1, por = new Map();
    caras.forEach((c, i) => { const h = cols[i]; if (!h) return; const k = h.toLowerCase(), e = por.get(k) || { h, a: 0, n: 0 }; e.a += areaCara(c); e.n++; por.set(k, e); });
    return [...por.values()].sort((a, b) => ACUARELA.claridad(b.h) - ACUARELA.claridad(a.h)).map(e => Object.assign(e, { pct: Math.max(1, Math.round(100 * e.a / tot)) }));
  }
  // Los repartos distintos de los colores de una paleta: primero en el orden de la paleta, luego alternando claros y oscuros,
  // los giros de ese orden y unos cuantos órdenes más (siempre los mismos). Se quitan los que se verían igual.
  const REP = {};
  function repartos(p) {
    const clave = [st.regla, carta(), kp(p), JSON.stringify(st.extra[p] || [])].join('|'); if (REP[clave]) return REP[clave];
    const base = unicos(p), cl = [...base].sort((a, b) => ACUARELA.claridad(b) - ACUARELA.claridad(a)), e = estado(p);
    const alt = []; for (let i = 0, j = cl.length - 1; i <= j; i++, j--) { alt.push(cl[i]); if (i !== j) alt.push(cl[j]); }
    let s = 7 + p * 131; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const giros = alt.map((_, i) => alt.slice(i).concat(alt.slice(0, i))), mas = [];
    for (let i = 0; i < 12; i++) mas.push(base.map(x => [azar(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]));
    const una = c => (e.t === 'cumple' && reparto(c, true)) || (e.t !== 'faltan' && reparto(c, false)) || voraz(c);
    const vistos = new Set(), L = [];
    for (const a of [base].concat(giros, mas)) { const g = una(a), k = g.join(); if (!vistos.has(k)) { vistos.add(k); L.push(g); } }
    return (REP[clave] = L);
  }
  // ---- La lista de paletas, con lo que cumple cada una ----
  const ESTADO = { cumple: '✓ Cumple', parecidos: '✓ Cumple, pero con colores muy parecidos' };
  const textoEstado = e => ESTADO[e.t] || `✗ ${e.n === 1 ? 'Falta 1 color' : `Faltan ${e.n} colores`}`;
  const rango = e => ({ cumple: 0, parecidos: 1 }[e.t] ?? 2);
  function listaPaletas() {
    const solo = prefs.soloCumplen && PALETAS.some((x, i) => estado(i).t === 'faltan');
    const conMias = !!carta() && mias().size > 0, haySalen = conMias && VIS().some(i => !faltanMias(i)), soloM = conMias && prefs.soloMias && haySalen;
    // kit 1.7 (Mosaicos 3.16): a la vista, solo las cuatro primeras paletas; las demás, en «Ver más paletas», para que Pintar no sea tan largo
    const hayPeros = VIS().some(i => estado(i).t !== 'cumple');   // kit 1.15: si todas cumplen, «✓ Cumple» no dice nada y no sale
    const VISTAS = 4, abierto = $('mas-pal') ? $('mas-pal').open : false; let vistas = 0, resto = 0;
    const bloques = grupos.map(([g, t], k) => {
      const l = VIS().filter(i => PALETAS[i].g === g && !(solo && estado(i).t === 'faltan') && !(soloM && faltanMias(i)))
        .sort((a, b) => (conMias ? (faltanMias(a) > 0) - (faltanMias(b) > 0) : 0) || rango(estado(a)) - rango(estado(b)) || estado(a).sobran - estado(b).sobran || a - b);
      const boton = i => { const e = estado(i), f = conMias ? faltanMias(i) : 0; return `<button data-p="${i}"${e.t === 'faltan' ? ' class="corta"' : ''}><span class="pal-n">${esc(nomPal(i))}</span>${tira(colsPal(i))}${hayPeros ? `<span class="pal-est">${textoEstado(e)}</span>` : ''}${conMias ? `<span class="pal-est">${f ? (f === 1 ? '✗ Te falta 1 pintura' : `✗ Te faltan ${f} pinturas`) : '🎨 Sale con tus pinturas'}</span>` : ''}</button>`; };
      const grupo = (L, id, suf) => L.length ? `<p class="grupo-pal" id="gp-${k}${suf}">${t}</p><div class="paletas" role="group" aria-labelledby="gp-${k}${suf}">${L.map(boton).join('')}</div>` : '';
      const n = Math.max(0, Math.min(l.length, VISTAS - vistas)); vistas += n; resto += l.length - n;
      return [grupo(l.slice(0, n), k, ''), grupo(l.slice(n), k, 'm')];
    });
    const abrir = abierto;
    $('paletas').innerHTML = bloques.map(b => b[0]).join('') + (resto ? `<details class="mas-pal" id="mas-pal"${abrir ? ' open' : ''}><summary>Ver más paletas (${resto})</summary>${bloques.map(b => b[1]).join('')}</details>` : '');
    const hay = PALETAS.some((x, i) => estado(i).t === 'faltan');
    $('fila-solo').hidden = !hay; $('solo').checked = !!prefs.soloCumplen;
    $('fila-mias').hidden = !conMias; $('mias-solo').checked = !!prefs.soloMias; $('mias-nota').hidden = !(conMias && prefs.soloMias && !haySalen);
    const m = minimo(), u = U(), fam = UC.familia || VECINAS.unidades(caras, PV, 'familia');
    $('vec-nota').hidden = !(m.k > 2 || u.copia || hayPeros);   // kit 1.15: con dos colores cumplen todas: no hace falta decirlo
    $('vec-nota').textContent = `Para que dos piezas que se tocan no lleven el mismo color hacen falta ${m.exacto ? 'al menos' : 'unos'} ${m.k} ${m.k === 1 ? 'color' : 'colores'}.`
      + (u.copia ? ' Alguna pieza toca su propia copia: ahí siempre habrá dos vecinas del mismo color.' : '');
    $('regla').hidden = !fam.juntas.length;
    if (fam.juntas.length) $('h-regla').textContent = `En este patrón hay piezas iguales que se tocan entre sí (${fam.juntas.length === 1 ? '1 familia' : fam.juntas.length + ' familias'}). ¿Qué regla manda? Con «Cada familia, de un color», esas piezas llevan el mismo color aunque se toquen; con «Que no se toquen», la familia se parte y hacen falta más colores.`;
  }
  function notaPaleta() {
    const P = PALETAS[pal], e = estado(pal), ex = (st.extra[pal] || []).length;
    $('pal-nota').textContent = (e.t === 'cumple' && !ex ? '' : `${nomPal(pal)}: ${textoEstado(e).replace(/^[✓✗] /, '').toLowerCase()} con este patrón (${unicos(pal).length} colores${ex ? `, ${ex} ${ex === 1 ? 'añadido' : 'añadidos'}` : ''}). `) + (P.d || '');
    $('pal-arreglo').hidden = e.t === 'cumple' && !ex;
    $('completar').hidden = e.t === 'cumple'; $('completar').textContent = e.t === 'faltan' ? '＋ Completar la paleta' : '＋ Añadir un color que se distinga';
    $('quitar-extra').hidden = !ex;
  }
  // Completar: añade, de la carta elegida o de otras paletas (primero las de su grupo), el color que más se distingue en claridad
  function completar() {
    const g = PALETAS[pal].g, pool = carta() ? ACUARELA.ordenada(carta()).map(c => [ACUARELA.nombre(c), c[3].toLowerCase()]) : PALETAS.filter(x => x.g === g).concat(PALETAS.filter(x => x.g !== g)).flatMap(x => x.c);
    const extra = (st.extra[pal] || []).slice(); let n = 0;
    while (n < 6 && estado(pal).t !== 'cumple') {
      const ya = new Set(colsPal(pal).map(x => aPintura(x[1]))); let mejor = null, d0 = -1;
      for (const [nm, h] of pool) { const c = aPintura(h); if (ya.has(c)) continue; const d = Math.min(...[...ya].map(x => Math.abs(ACUARELA.claridad(x) - ACUARELA.claridad(c)))); if (d > d0) { d0 = d; mejor = [nm, h]; } }
      if (!mejor) break; extra.push(mejor); st.extra[pal] = extra.slice(); n++;
      if (estado(pal).t === 'parecidos' && unicos(pal).length >= minimo().k + 2) break;
    }
    return n;
  }
  const pulsada = () => Object.keys(st.colores).length > 0 && st.giro != null;
  function girar(n) {
    if (PALETAS[pal].porGrupo) { const PG = PALETAS[pal].porGrupo; st.giro = 0; recordar(); st.colores = {}; caras.forEach((x, k) => st.colores[k] = aPintura(PG[x.g] || PG[0])); ponJunta(null); guardar(); muestras(); pintar(); barajable(false); return 1; }
    const L = repartos(pal); st.giro = ((n % L.length) + L.length) % L.length;
    recordar(); st.colores = colores(L[st.giro]); ponJunta(pal); guardar(); muestras(); pintar();
    barajable(L.length >= 2);
    return L.length;
  }
  // Combinación al azar: pocos colores de la paleta repartidos por grupos de piezas; así aparecen figuras nuevas
  // Con «Avisar» o «No dejar», sin choques: al menos los colores que hacen falta, en un orden al azar
  function alAzar() {
    const P = unicos(pal).sort(() => Math.random() - .5);
    if (modo() !== 'permitir') { const m = minimo().k, n = Math.min(P.length, Math.max(m, 2 + Math.floor(Math.random() * 3))); return colores(repartir(P.slice(0, n))); }
    const n = Math.min(P.length, 2 + Math.floor(Math.random() * 3)), el = P.slice(0, n), porG = []; for (let g = 0; g < ng; g++) porG[g] = el[Math.floor(Math.random() * n)];
    if (ng >= 2 && new Set(porG).size < 2) porG[0] = el.find(x => x !== porG[1]) || porG[0];
    const r = {}; caras.forEach((x, k) => r[k] = porG[x.g]); return r;
  }
  const elegir = p => { ponPal(p); col = st.color = aPintura(cDe(pal)[1][1]); marca = new Set(); cambio = new Set(); girar(0); };
  $('paletas').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const p = +b.dataset.p;
    if (p === pal && pulsada()) { const t = girar(st.giro + 1); anunciar(`Colores de ${nomPal(pal)} cambiados de sitio: combinación ${st.giro + 1} de ${t}`); return; }
    elegir(p);
    const est = estado(pal); anunciar(`${T.pintada} con la paleta ${nomPal(pal)}. ${textoEstado(est).replace(/^[✓✗] /, '')}. Puedes deshacerlo.`);
  };
  // Kit 1.23 (Mosaicos 5.4): «Barajar» se oculta cuando no hay nada que barajar (paletas con un color fijo por pieza, como las
  // del zócalo, o con un solo color), en lugar de salir en gris sin decir por qué
  function barajable(si) { const g = $('girar'); g.disabled = !si; g.hidden = !si; }
  $('girar').onclick = () => { const t = girar(pulsada() ? st.giro + 1 : 0); $('col-msg').textContent = `${nomPal(pal)}: combinación ${st.giro + 1} de ${t}.`; };
  // kit 1.18 · «Otras de mis pinturas»: la paleta «Con mis pinturas» con otras de tu caja
  $('otras-mias').onclick = () => { st.miasSem = (st.miasSem || 0) + 1; girar(0); const c = cDe(pal).slice(1).map(x => x[0]); $('col-msg').textContent = `Con mis pinturas: ${c.join(', ')}.`; anunciar($('col-msg').textContent); };
  $('pincel-mias').onchange = e => { prefs.pincelMias = e.target.checked; guardar(); muestras(); };
  $('probar').onclick = () => { recordar(); st.giro = null; st.colores = alAzar(); ponJunta(pal); guardar(); muestras(); pintar(); $('col-msg').textContent = `Una combinación al azar con los colores de ${nomPal(pal)}.`; };
  $('muestras').onclick = e => { const b = e.target.closest('button'); if (!b) return; col = st.color = b.dataset.c; guardar(); muestras(); pintar(); };
  $('lineas').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.lineas = b.dataset.l; guardar(); muestras(); pintar(); };
  // kit 1.18: la marca es de la caja (Ajustes); al cambiarla aquí o allí, los colores del dibujo pasan a sus pinturas
  let yo = false;
  const enCaja = f => { yo = true; try { f(); } finally { yo = false; } };
  $('cartas').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; enCaja(() => { prefs.carta = b.dataset.cv; }); cambiarCarta();
  };
  function cambiarCarta() {
    if (carta()) { recordar(); for (const k in st.colores) st.colores[k] = aPintura(st.colores[k]); col = st.color = aPintura(col); if (st.junta) st.junta = aPintura(st.junta); anunciar(`Colores pasados a la carta ${CARTAS[carta()].nombre}.`); }
    guardar(); listaPaletas();
    // Con una paleta de una sola pintura puesta, sus aguadas pasan a ser las de la pintura de la carta nueva
    if (PALETAS[pal].una && pulsada()) { deshacer.pop(); girar(st.giro); } else { muestras(); pintar(); }
  }
  // Cambios de la caja hechos en Ajustes (o en otra página): se repinta lo que depende de ella
  const alCambiarCaja = e => {
    if (!document.body.contains(dib)) { window.removeEventListener('mosaicos-caja', alCambiarCaja); return; }
    if (yo) return; const d = e.detail || {};
    if (d.carta !== d.antes) { cambiarCarta(); return; }
    listaPaletas(); muestras(); pintar();
  };
  window.addEventListener('mosaicos-caja', alCambiarCaja);
  // ---- kit 1.18 · Hoja de pruebas (PDF A4): cada color del dibujo y cada pintura tuya, con tres casillas para probarlos en papel ----
  function hojaPruebas() {
    const E = (es, en) => EN_() ? en : es;
    const W = 21, H = 29.7, m = 1.5, doc = PDFS.pagina(W, H), k = carta(), K = CARTAS[k], M = mias();
    let y = m + 0.4, cols = [];
    const rect = (x, y0, w, h, g = 0.35, ww = 0.3) => { doc.linea(x, y0, x + w, y0, g, ww); doc.linea(x + w, y0, x + w, y0 + h, g, ww); doc.linea(x + w, y0 + h, x, y0 + h, g, ww); doc.linea(x, y0 + h, x, y0, g, ww); };
    const caja4 = (x, y0, w, h) => [{ x, y: y0 }, { x: x + w, y: y0 }, { x: x + w, y: y0 + h }, { x, y: y0 + h }];
    // Parte un texto en renglones de unos «n» caracteres
    const partir = (t, n) => { const o = []; let l = ''; for (const w of String(t).split(' ')) { if (l && (l + ' ' + w).length > n) { o.push(l); l = w; } else l = l ? l + ' ' + w : w; } if (l) o.push(l); return o; };
    const BX = 9.4, BW = 3.2, BH = 1.7;
    const cabeza = () => { cols.forEach((t, i) => doc.texto(BX + i * (BW + 0.35), y, t, 7, 0.4, true)); y += 0.3; };
    const nueva = alto => { if (y + alto > H - m) { doc.nuevaPagina(); y = m + 0.4; cabeza(); } };
    doc.texto(m, y, `${E('Hoja de muestras', 'Swatch sheet')} · ${o.nombre}`, 13, 0.1, true); y += 0.6;
    doc.texto(m, y, (K ? `${K.nombre}${K.marca !== K.nombre ? ' (' + K.marca + ')' : ''} · ` : '') + E('Píntala en el mismo papel de la obra, deja secar y compara: al secar, la acuarela queda más clara.', 'Paint it on the same paper as the work, let it dry and compare: watercolour dries lighter.'), 7.5, 0.35, true); y += 0.4;
    doc.texto(m, y, E('El número de cada color es el de la plantilla numerada. «Junto a su vecina»: pinta primero la vecina en la mitad izquierda y, ya seca, este color tocándola.', 'Each colour number is the one on the numbered template. «Next to its neighbour»: first paint the neighbour on the left half and, once dry, this colour touching it.'), 7.5, 0.35, true); y += 0.7;
    // vec: número de la vecina (casilla partida en dos); receta: renglón para apuntar la que funcionó
    const fila = (n, titulo, sub, h, vec, receta) => {
      const alto = BH + (receta ? 0.5 : 0);
      nueva(alto + 0.4);
      doc.rellenoColor(caja4(m, y, 0.9, 0.9), h); rect(m, y, 0.9, 0.9, 0.5, 0.2);
      doc.texto(m + 1.15, y + 0.35, `${n}. ${titulo}`.slice(0, 52), 9, 0.1, true);
      partir(sub, 58).slice(0, 3).forEach((t, i) => doc.texto(m + 1.15, y + 0.8 + i * 0.36, t, 7, 0.35, true));
      cols.forEach((t, i) => {
        const x = BX + i * (BW + 0.35); rect(x, y, BW, BH);
        if (vec && i === cols.length - 1) { doc.linea(x + BW / 2, y, x + BW / 2, y + BH, 0.55, 0.15, [1.5, 1.2]); doc.texto(x + 0.12, y + BH - 0.15, String(vec), 7, 0.5, true); doc.texto(x + BW / 2 + 0.12, y + BH - 0.15, String(n), 7, 0.5, true); }
      });
      if (receta) { doc.texto(m, y + BH + 0.3, E('Receta que funcionó:', 'Recipe that worked:'), 7.5, 0.3, true); doc.linea(m + 3.1, y + BH + 0.33, W - m, y + BH + 0.33, 0.5, 0.15); }
      y += alto + 0.35;
    };
    const T = partes(st.colores), num = new Map(T.map((e, i) => [e.h.toLowerCase(), i + 1]));
    // La vecina más frecuente de cada color (la que más veces toca sus piezas)
    const vecina = h => { const c = new Map(); h = h.toLowerCase(); caras.forEach((_, i) => { if (String(st.colores[i] || '').toLowerCase() !== h) return; for (const j of PV[i] || []) { const x = String(st.colores[j] || '').toLowerCase(); if (x && x !== h) c.set(x, (c.get(x) || 0) + 1); } }); let b = null; for (const [x, v] of c) if (!b || v > b[1]) b = [x, v]; return b ? num.get(b[0]) : null; };
    const P = T.filter(e => !(ACUARELA.aguada(e.h) || {}).papel && ACUARELA.claridad(e.h) < 97);
    cols = [E('sola, mucha agua', 'alone, lots of water'), E('sola, poca agua', 'alone, little water'), E('junto a su vecina', 'next to its neighbour')];
    doc.texto(m, y, E('Los colores de este dibujo, de claro a oscuro', 'The colours of this drawing, light to dark'), 10.5, 0.15, true); y += 0.5; cabeza();
    if (!P.length) { doc.texto(m, y + 0.3, E('Aún no has pintado el dibujo: elige los colores en «Pintar» y vuelve a sacar la hoja.', 'You have not painted the drawing yet: choose the colours in «Paint» and make the sheet again.'), 8, 0.35, true); y += 0.9; }
    P.forEach(e => {
      const rc = k ? ACUARELA.receta(k, e.h, M) : null; let r = rc ? ACUARELA.recetaTxt(rc) : ''; if (r && typeof INGLES !== 'undefined' && INGLES) r = INGLES.t(r);
      const pg = rc && rc.a ? [rc.a, rc.b].filter(Boolean).map(c => ACUARELA.pigmentoTxt(c, EN_())).filter(Boolean).join(' / ') : '';
      const v = vecina(e.h);
      fila(num.get(e.h.toLowerCase()), nombreDe(e.h), `${E('Claridad', 'Lightness')} ${ACUARELA.n9(e.h)} · ${e.pct} % ${E('del dibujo', 'of the drawing')}${v ? ` · ${E('vecina', 'neighbour')}: ${E('n.º', 'no.')} ${v}` : ''}${r ? ' · ' + r : ''}${pg ? ' · ' + pg : ''}`, e.h, v, true);
    });
    const Mp = misPint();
    if (Mp.length) {
      cols = [E('mucha agua', 'lots of water'), E('media agua', 'some water'), E('poca agua', 'little water')];
      y += 0.3; nueva(2.6); doc.texto(m, y, E(`Tus pinturas (${Mp.length}), de claro a oscuro`, `Your paints (${Mp.length}), light to dark`), 10.5, 0.15, true); y += 0.5; cabeza();
      Mp.forEach((c, i) => fila(i + 1, ACUARELA.nombre(c), `${E('Claridad', 'Lightness')} ${ACUARELA.n9(c[3])}${(t => t ? ' · ' + t : '')(ACUARELA.pigmentoTxt(c, EN_()))}`, c[3]));
    }
    return doc.blob();
  }
  $('hoja-pr').onclick = async () => {
    $('hoja-msg').textContent = 'Preparando la hoja…';
    try { $('hoja-msg').textContent = await DIBUJO.entregar(hojaPruebas(), `hoja-de-muestras-${String(o.nombre || 'dibujo').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.pdf`); }
    catch (e) { $('hoja-msg').textContent = 'No se ha podido preparar la hoja.'; }
  };
  // Lista de la compra: se comparte (móvil) o se copia, con casillas para ir marcando
  $('compra').onclick = async () => {
    const K = CARTAS[carta()], L = lista();
    // kit 1.10: con «Mis pinturas», solo las que faltan; las que ya tienes van aparte, al final
    const hay = mias().size > 0, F = hay ? L.filter(e => !e.tengo) : L, Y = hay ? L.filter(e => e.tengo) : [];
    const t = `🛒 Lista de la compra · ${o.app.nombre}\n${o.nombre}\n${K.marca === K.nombre ? K.nombre : K.nombre + ' (' + K.marca + ')'} · acuarela · ${F.length} ${F.length === 1 ? 'tubo' : 'tubos'}\n\n` +
      (F.length ? F.map(e => `☐ ${ACUARELA.nombre(e.c)}${e.exacta ? '' : ' (≈)'} — ${e.n} ${e.n === 1 ? 'pieza' : 'piezas'}`).join('\n') : 'Ya tienes todas las pinturas de este dibujo.') +
      (Y.length ? `\n\nYa tienes: ${Y.map(e => ACUARELA.nombre(e.c)).join(', ')}` : '') + `\n\nColores aproximados · ${o.app.web}`;
    $('col-msg').textContent = await DIBUJO.compartirTexto('Lista de la compra', t);
  };
  // ---- Variaciones (kit 1.17, antes «Otro color»): el mismo dibujo pintado de varias maneras, para comparar y elegir ----
  if (o.otroColor) {
    let OPC = [], vista = 'esta', vistas = new Set();
    st.favs = Array.isArray(st.favs) ? st.favs : [];
    const clave = c => caras.map((x, k) => (c[k] || '').toLowerCase()).join();
    const sinChoques = c => modo() === 'permitir' || !VECINAS.choques(c, PV).some(([i, j]) => U().de[i] !== U().de[j]);
    // Contraste: diferencia de claridad entre los dos colores que más ocupan (≥ 40 alto, ≥ 20 medio)
    const contraste = c => { const P = partes(c).sort((a, b) => b.a - a.a); if (P.length < 2) return 1; const d = Math.abs(ACUARELA.claridad(P[0].h) - ACUARELA.claridad(P[1].h)); return d >= 40 ? 3 : d >= 20 ? 2 : 1; };
    const NIV = ['bajo', 'medio', 'alto'];
    // Las piezas más grandes: el grupo de piezas iguales que más ocupa, y su color ahora
    const grande = () => { const A = {}; caras.forEach(x => A[x.g] = (A[x.g] || 0) + areaCara(x)); const g = +Object.keys(A).sort((a, b) => A[b] - A[a])[0];
      const N = {}; caras.forEach((x, k) => { if (x.g === g && st.colores[k]) N[st.colores[k]] = (N[st.colores[k]] || 0) + 1; }); const h = Object.keys(N).sort((a, b) => N[b] - N[a])[0]; return h ? { g, h } : null; };
    const fijar = c => { const F = $('var-fijar').checked && grande(); if (!F) return c; const r = { ...c }; caras.forEach((x, k) => { if (x.g === F.g) r[k] = F.h; }); return r; };
    const deEsta = nuevas => {
      if (!nuevas) vistas = new Set([clave(st.colores)]);
      const L = [], R = repartos(pal).map(colores);
      const meter = c => { c = fijar(c); const k = clave(c); if (vistas.has(k) || !sinChoques(c)) return; vistas.add(k); L.push({ n: 'Variación ' + (L.length + 1), cols: c, azar: true }); };
      for (const c of R) { if (L.length >= 8) break; meter(c); }
      for (let t = 0; t < 200 && L.length < 8; t++) meter(alAzar());
      if (!L.length && nuevas) return deEsta(false);   // ya se han visto todas: se vuelve a empezar
      return L;
    };
    const opciones = nuevas => {
      if (vista === 'otras') OPC = [{ n: 'El tuyo', cols: { ...st.colores } }, ...VIS().map(i => ({ n: nomPal(i), cols: colsDe(i), p: i })).filter(x => sinChoques(x.cols))];
      else if (vista === 'fav') OPC = st.favs.map((f, i) => ({ n: 'Guardada ' + (i + 1), cols: { ...f }, fav: i }));
      else OPC = [{ n: 'El tuyo', cols: { ...st.colores } }, ...deEsta(nuevas)];
      if (vista === 'otras') { OPC = OPC.filter(x => !x.azar); for (let i = 1; i <= 4; i++) OPC.push({ n: 'Combinación ' + i, cols: alAzar(), azar: true }); }
      const ahora = clave(st.colores);
      $('cmp-grid').innerHTML = OPC.map((x, i) => { const c = contraste(x.cols); return `<button class="cmp-op" data-i="${i}" aria-pressed="${clave(x.cols) === ahora}">${o.mini(x.cols)}<small>${esc(x.n)}</small><span class="var-con" data-n="${c}"><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i>Contraste ${NIV[c - 1]}</span></button>`; }).join('')
        || '<p class="muted" style="grid-column:1/-1;margin:0">Aún no has guardado ninguna. Toca una variación y luego «Guardar la elegida».</p>';
      $('var-modo').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === vista));
      $('var-n').textContent = st.favs.length ? ` (${st.favs.length})` : '';
      $('cmp-otras').hidden = vista === 'fav'; $('var-fijar-f').hidden = vista !== 'esta';
      $('var-fijar').disabled = !grande();
      $('cmp-sub').textContent = vista === 'esta' ? `Los colores de la paleta ${nomPal(pal)}${carta() ? ', pasados a la carta ' + CARTAS[carta()].nombre : ''}, repartidos de otras maneras.` : vista === 'otras' ? 'Cada paleta, con su primer reparto, y cuatro combinaciones al azar.' : 'Las que has guardado de este dibujo.';
      botonGuardar();
    };
    const botonGuardar = () => { const k = clave(st.colores), i = st.favs.findIndex(f => clave(f) === k), b = $('var-guardar');
      if (vista === 'fav') { b.textContent = 'Quitar de guardadas'; b.disabled = i < 0; } else { b.textContent = i >= 0 ? '★ Guardada' : '☆ Guardar la elegida'; b.disabled = i >= 0 || !Object.keys(st.colores).length || st.favs.length >= 12; } };
    const grisV = v => { $('var-gris').checked = $('grises').checked = v; $('cmp-grid').classList.toggle('grises', v); dib.classList.toggle('grises', v); };
    $('otro').onclick = () => { $('var-msg').textContent = ''; grisV($('grises').checked); opciones(false); abrirDlg('dlg-comparar'); };
    $('cmp-otras').onclick = () => opciones(true);
    $('var-modo').onclick = e => { const b = e.target.closest('button'); if (!b) return; vista = b.dataset.v; $('var-msg').textContent = ''; opciones(false); };
    $('var-fijar').onchange = () => { opciones(false); $('var-msg').textContent = $('var-fijar').checked ? 'Las piezas más grandes se quedan con su color; cambia lo demás.' : ''; };
    $('var-gris').onchange = e => grisV(e.target.checked);
    $('var-guardar').onclick = () => {
      const k = clave(st.colores);
      if (vista === 'fav') { const i = st.favs.findIndex(f => clave(f) === k); if (i < 0) return; st.favs.splice(i, 1); guardar(); opciones(false); $('var-msg').textContent = 'Quitada de guardadas.'; return; }
      st.favs.push({ ...st.colores }); guardar(); botonGuardar(); $('var-n').textContent = ` (${st.favs.length})`; $('var-msg').textContent = 'Guardada. La verás en «Guardadas».';
    };
    $('cmp-x').onclick = $('cmp-cerrar').onclick = () => cerrarDlg('dlg-comparar');
    $('cmp-grid').onclick = e => {
      const b = e.target.closest('.cmp-op'); if (!b) return; const x = OPC[+b.dataset.i];
      recordar(); st.giro = null; st.colores = { ...x.cols }; if (x.p != null) ponJunta(x.p); else if (x.azar) ponJunta(pal); guardar(); muestras(); pintar();
      $('cmp-grid').querySelectorAll('.cmp-op').forEach(y => y.setAttribute('aria-pressed', y === b));
      botonGuardar(); $('var-msg').textContent = '';
      anunciar(`Elegida: ${x.n}.`);
    };
  }
  // ---- Piezas vecinas: regla, solo las que cumplen, completar, modo, ver y arreglar choques ----
  $('regla').onclick = e => {
    const b = e.target.closest('button'); if (!b || b.dataset.r === st.regla) return; st.regla = b.dataset.r; guardar();
    listaPaletas(); if (pulsada()) girar(0); else { muestras(); pintar(); }
    anunciar(st.regla === 'vecinas' ? `Las piezas iguales que se tocan van de distinto color. Hacen falta ${minimo().k} colores.` : 'Cada familia de piezas, de un color.');
  };
  $('solo').onchange = e => { prefs.soloCumplen = e.target.checked; guardar(); listaPaletas(); muestras(); };
  $('completar').onclick = () => {
    const n = completar(); guardar(); listaPaletas(); girar(0);
    $('col-msg').textContent = n ? `Añadidos a ${nomPal(pal)}: ${st.extra[pal].slice(-n).map(x => x[0]).join(', ')}. ${textoEstado(estado(pal)).replace(/^[✓✗] /, '')}.` : 'No hay más colores que añadir.';
    anunciar($('col-msg').textContent);
  };
  $('quitar-extra').onclick = () => { delete st.extra[pal]; guardar(); listaPaletas(); girar(0); $('col-msg').textContent = `${nomPal(pal)}: quitados los colores añadidos.`; };
  $('vec-modo').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; prefs.vecinas = b.dataset.m; guardar(); marca = new Set();
    $('vec-msg').textContent = { permitir: 'Puedes pintar dos piezas vecinas del mismo color sin avisos.', avisar: 'Si pintas una pieza del color de una vecina, se marca y se avisa.', no: 'No se pinta una pieza del color de una vecina.' }[modo()];
    muestras(); pintar();
  };
  $('ver-choques').onclick = () => { verChoques = !verChoques; if (!verChoques) $('vec-msg').textContent = ''; muestras(); pintar(); if (verChoques) anunciar($('vec-msg').textContent); };
  $('arreglar').onclick = () => {
    if (!VECINAS.choques(st.colores, PV).length) { $('vec-msg').textContent = 'No hay piezas vecinas del mismo color: no hay nada que arreglar.'; anunciar($('vec-msg').textContent); return; }
    const r = VECINAS.arreglar(st.colores, PV, i => igual() ? U().de[i] : 'p' + i, unicos(pal), parecido);
    recordar(); st.giro = null; st.colores = r.cols; marca = new Set(r.quedan.flat()); cambio = new Set(r.cambiados); guardar(); muestras(); pintar();
    const nc = new Set(r.cambiados).size, q = r.quedan.length;
    const f = inevitables(r.quedan);
    $('vec-msg').textContent = (nc ? `${nc === 1 ? 'Cambiada 1 pieza' : `Cambiadas ${nc} piezas`} (borde de puntos). ` : 'No se ha cambiado ninguna pieza. ') + (q ? `${q === 1 ? 'Queda 1 choque' : `Quedan ${q} choques`} (borde grueso a rayas): ${f === q ? 'son piezas iguales que se tocan y se pintan a la vez; elige la regla «Que no se toquen» o quita «Pintar a la vez todas las piezas iguales»' : 'faltan colores; prueba «Completar la paleta»'}.` : 'Ya no hay piezas vecinas del mismo color.') + (nc ? ' Puedes deshacerlo.' : '');
    anunciar($('vec-msg').textContent);
  };
  // ---- kit 1.10 · Mis pinturas (kit 1.18: se marcan en Ajustes › Mi caja de pinturas; aquí, el resumen) ----
  function pintarMias() {
    const k = carta(); $('mias-d').hidden = !k; if (!k) return;
    const M = mias(), K = CARTAS[k];
    $('mias-r').textContent = M.size ? `${M.size} de ${K.colores.length} de ${K.nombre}` : `ninguna marcada de ${K.nombre}`;
    $('mias-dib').disabled = !lista().some(e => !e.tengo);
  }
  const ponMias = L => { enCaja(() => { prefs.mias = Object.assign({}, prefs.mias, { [carta()]: [...new Set(L)] }); }); guardar(); listaPaletas(); muestras(); pintar(); };
  $('mias-dib').onclick = () => { const M = mias(); lista().forEach(e => M.add(e.c[3].toLowerCase())); ponMias([...M]); anunciar('Marcadas las pinturas de este dibujo.'); };
  $('caja-ir').onclick = () => {
    if (typeof abrirDlg !== 'function' || !$('aj-caja')) return;
    abrirDlg('dlg-ajustes'); const g = $('aj-caja'), dt = g.closest('details'); if (dt) dt.open = true; g.closest('.grupo').scrollIntoView({ block: 'start' });   // 6.7: Ajustes plegado
    const b = g.querySelector('#caja-cartas button[aria-pressed="true"]') || g.querySelector('button'); if (b) b.focus();
  };
  $('mias-solo').onchange = e => { prefs.soloMias = e.target.checked; guardar(); listaPaletas(); muestras(); };
  // ---- kit 1.10 · Color dominante y acento: el dominante, a la mayor parte del dibujo; el acento, solo a lo más pequeño ----
  function llenarDya() {
    const fijo = !!PALETAS[pal].porGrupo, c = fijo ? [] : unicos(pal);
    $('dya').hidden = fijo || c.length < 3 || U().n < 3; if ($('dya').hidden) return;
    let [d, a] = st.dya || []; if (!c.includes(d)) d = c[Math.min(1, c.length - 1)]; if (!c.includes(a) || a === d) a = [...c].reverse().find(x => x !== d);
    st.dya = [d, a];
    const op = v => c.map(h => `<option value="${h}"${h === v ? ' selected' : ''}>${esc(nombreDe(h))}</option>`).join('');
    $('dya-d').innerHTML = op(d); $('dya-a').innerHTML = op(a);
  }
  function dominar(d, a) {
    const u = U(), base = unicos(pal), resto = base.filter(x => x !== d && x !== a), e = estado(pal);
    const una = c => (e.t === 'cumple' && reparto(c, true)) || (e.t !== 'faltan' && reparto(c, false)) || voraz(c);
    const AU = u.piezas.map(l => l.reduce((s, i) => s + areaCara(caras[i]), 0)), tot = AU.reduce((s, x) => s + x, 0) || 1;
    const areaDe = (g, c) => g.reduce((s, x, n) => s + (x === c ? AU[n] : 0), 0);
    const ordenes = [resto]; for (let i = 1; i < resto.length; i++) ordenes.push(resto.slice(i).concat(resto.slice(0, i))); if (resto.length > 2) ordenes.push([...resto].reverse());
    let g = null, m = -1e9;
    for (const r of ordenes) for (const c of [[d, ...r, a], [d, a, ...r]]) { const x = una(c), v = areaDe(x, d) - 2 * areaDe(x, a); if (v > m) { m = v; g = x.slice(); } }
    const libre = (n, c) => ![...u.ady[n]].some(k => g[k] === c), usos = c => g.filter(x => x === c).length;
    const deMenor = [...g.keys()].sort((x, y) => AU[x] - AU[y]);
    // El acento se queda solo en su unidad más pequeña (si no ha salido, en la más pequeña que pueda llevarlo)
    const A = deMenor.filter(n => g[n] === a);
    if (!A.length) { const n = deMenor.find(n => g[n] !== d && usos(g[n]) > 1 && libre(n, a)); if (n != null) g[n] = a; }
    else A.slice(1).forEach(n => { const c = [d, ...resto].filter(c => libre(n, c)).sort((x, y) => (x === d ? -1 : y === d ? 1 : areaDe(g, x) - areaDe(g, y)))[0]; if (c) g[n] = c; });
    // El dominante pasa a las unidades más grandes que no lo tocan, hasta la mitad del dibujo, sin dejar ningún color sin usar
    for (const n of [...deMenor].reverse()) { if (areaDe(g, d) / tot >= 0.5) break; if (g[n] === d || g[n] === a || usos(g[n]) < 2 || !libre(n, d)) continue; g[n] = d; }
    return { g, pd: Math.round(100 * areaDe(g, d) / tot), pa: Math.round(100 * areaDe(g, a) / tot) };
  }
  $('dya-d').onchange = $('dya-a').onchange = () => { st.dya = [$('dya-d').value, $('dya-a').value]; };
  $('dya-ok').onclick = () => {
    const d = $('dya-d').value, a = $('dya-a').value;
    if (d === a) { $('dya-msg').textContent = 'Elige dos colores distintos para el dominante y el acento.'; anunciar($('dya-msg').textContent); return; }
    st.dya = [d, a]; const r = dominar(d, a);
    recordar(); st.giro = null; marca = new Set(); cambio = new Set(); st.colores = colores(r.g); ponJunta(pal); guardar(); muestras(); pintar();
    $('dya-msg').textContent = `Dominante: ${nombreDe(d)}, ${r.pd} % del dibujo. Acento: ${nombreDe(a)}, ${r.pa} %. Puedes deshacerlo.`; anunciar($('dya-msg').textContent);
  };
  // ---- kit 1.10 · Comparar dos paletas: el mismo dibujo con cada una y la parte de cada color ----
  const barra = P => `<div class="prop-barra" role="img" aria-label="Parte del dibujo de cada color: ${esc(P.map(e => `${nombreDe(e.h)} ${e.pct} %`).join(', '))}">${P.map(e => `<i style="flex:${e.a.toFixed(4)};background:${e.h}"></i>`).join('')}</div>`;
  function comparar2() {
    if (!$('cmp2') || !$('cmp2').open) return;   // kit 1.28: el «toggle» puede llegar ya en otra etapa
    const V = VIS(); let [a, b] = st.cmp2 || []; if (!V.includes(a)) a = V.includes(pal) ? pal : V[0];
    if (!V.includes(b) || b === a) { b = V.find(i => i !== a && estado(i).t !== 'faltan'); if (b == null) b = V.find(i => i !== a); }
    st.cmp2 = [a, b];
    const lado = (p, k) => {
      const cols = colsDe(p), P = partes(cols), L = 'AB'[k];
      return `<div class="cmp2-l"><label class="kit-campo"><span>Paleta ${L}</span><select data-k="${k}">${V.map(i => `<option value="${i}"${i === p ? ' selected' : ''}>${esc(nomPal(i))}</option>`).join('')}</select></label>
        <div class="cmp2-v"><svg class="dib" viewBox="${o.vb()}" aria-hidden="true" focusable="false">${o.svg(cols, st.lineas, -1)}</svg></div>
        ${barra(P)}<ul class="prop-l">${P.map(e => `<li><i style="background:${e.h}" aria-hidden="true"></i><span>${esc(nombreDe(e.h))} · ${e.pct} %</span></li>`).join('')}</ul>
        <button data-q="${p}">Quedarme con la ${L}</button></div>`;
    };
    $('cmp2-caja').innerHTML = lado(a, 0) + (b != null ? lado(b, 1) : '');
  }
  $('cmp2').addEventListener('toggle', comparar2);
  $('cmp2-caja').onchange = e => { const x = e.target.closest('select'); if (!x) return; st.cmp2[+x.dataset.k] = +x.value; if (st.cmp2[0] === st.cmp2[1]) st.cmp2[1 - +x.dataset.k] = null; comparar2(); };
  $('cmp2-caja').onclick = e => { const b = e.target.closest('button[data-q]'); if (!b) return; elegir(+b.dataset.q); $('cmp2-msg').textContent = `${T.pintada} con la paleta ${nomPal(pal)}. Puedes deshacerlo.`; anunciar($('cmp2-msg').textContent); };
  // ---- Teclado: con «nav», las flechas llevan a la pieza de al lado; si no, a la siguiente o la anterior ----
  const decir = () => anunciar(`Pieza ${sel + 1} de ${caras.length}${st.colores[sel] ? ', pintada de ' + nombreDe(st.colores[sel]) : ', sin pintar'}`);
  // kit 1.26 · Bandeja de colores junto al dibujo: el primer toque abre la bandeja y espera el color (no se pinta con uno que no
  // has elegido); con la bandeja abierta, cada toque pinta con el color marcado en ella. Se cierra con ✕.
  function bandeja(P) {
    const b = $('bandeja'); if (!b) return; P = P || pincel();
    $('bandeja-t').textContent = pend >= 0 ? (EN_() ? 'Choose the colour for this piece' : 'Elige el color para esta pieza') : (EN_() ? `Brush: ${nombreDe(col)} · tap the pieces to paint them` : `Pincel: ${nombreDe(col)} · toca las piezas para pintarlas`);
    $('bandeja-c').innerHTML = P.map(([n, h]) => `<button type="button" data-c="${h}" aria-pressed="${pend < 0 && h === col}"><span class="bc-m"><i style="background:${h}"></i></span><span class="bc-n">${esc(nomCol(n, h))}</span><b class="cl"><small class="sr-only">, claridad </small>${ACUARELA.n9(h)}</b></button>`).join('');
  }
  // kit 1.29 · El aviso de «toca otra del mismo color» sale también en la bandeja: en las pantallas sencillas el de Retocar no se ve
  function avisoBandeja() {
    const a = $('bandeja-av'); if (!a) return; const t = $('vec-msg').textContent, choq = marca.size > 0, si = !verChoques && /^(Ojo|No se ha pintado)/.test(t);
    a.hidden = !si; $('bandeja-arr').hidden = !choq; if (!si) return;
    $('bandeja-avt').textContent = /^No/.test(t) ? t : choq ? (EN_() ? `Careful: a piece next to it is the same colour (${nombreDe(col)}).` : `Ojo: al lado hay otra pieza del mismo color (${nombreDe(col)}).`) : (EN_() ? 'Careful: a piece next to it is just as light or dark. They will look alike on paper.' : 'Ojo: al lado hay otra pieza igual de clara o de oscura. En el papel se confundirán.');
  }
  // kit 1.29 · La pieza tocada, con un contorno grueso por encima de todo (la cinta y las líneas tapaban el suyo)
  function contorno() {
    if (pend < 0) return; const C = [...dib.querySelectorAll(`.cara[data-i="${pend}"]`)], x = toque && toque.i === pend ? C[toque.n] || C[0] : C[0]; if (!x) return;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'cont-sel'); g.setAttribute('aria-hidden', 'true'); dib.appendChild(g);
    try { const m = g.getCTM().inverse().multiply(x.getCTM()); g.setAttribute('transform', `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].join(' ')})`); } catch (e) { }
    for (const c of ['cs-osc', 'cs-cla']) { const a = x.cloneNode(); a.removeAttribute('data-i'); a.removeAttribute('style'); a.setAttribute('class', c); a.setAttribute('fill', 'none'); g.appendChild(a); }
  }
  const cerrarBandeja = () => { const b = $('bandeja'); if (!b || b.hidden) return; b.hidden = true; pend = -1; toque = null; pintar(); };
  if ($('bandeja')) {
    $('bandeja-c').onclick = e => {
      const b = e.target.closest('[data-c]'); if (!b) return; col = st.color = b.dataset.c; guardar();
      const k = pend; pend = -1; muestras(); if (k >= 0 && !yaPintada(k)) { sel = -1; aqui = null; pintarPieza(k); } else { sel = -1; aqui = null; bandeja(); pintar(); }   // si ya es de ese color, se queda (no se le quita)
      anunciar((EN_() ? 'Brush: ' : 'Pincel: ') + nombreDe(col));
    };
    $('bandeja-x').onclick = cerrarBandeja; $('bandeja-arr').onclick = () => { $('arreglar').click(); anunciar($('vec-msg').textContent); const x = $('bandeja-x'); if (x) x.focus({ preventScroll: true }); };
  }
  dib.addEventListener('click', e => {
    const p = e.target.closest('.cara'); if (!p || p.dataset.i == null) return;
    const i = +p.dataset.i; toque = { i, n: [...dib.querySelectorAll(`.cara[data-i="${i}"]`)].indexOf(p) };
    const bj = $('bandeja');
    if (bj && bj.hidden) { pend = i; marca = new Set(); bj.hidden = false; bandeja(); pintar(); anunciar(EN_() ? 'Choose the colour for this piece from the colours below the drawing.' : 'Elige el color para esta pieza en los colores de debajo del dibujo.'); const f = bj.querySelector('[data-c]'); if (f && !matchMedia('(pointer: coarse)').matches) f.focus(); return; }
    if (pend >= 0) { pend = i; bandeja(); pintar(); return; }
    sel = -1; aqui = null; pintarPieza(i);
  });
  dib.addEventListener('keydown', e => {
    toque = null;
    const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
    if (dir) {
      e.preventDefault();
      if (o.nav) { if (sel < 0) [sel, aqui] = o.nav.inicio(); else { const v = o.nav.vecina(sel, aqui, dir); if (!v) { anunciar('No hay más piezas en esa dirección.'); return; } [sel, aqui] = v; } }
      else sel = sel < 0 ? 0 : (sel + (dir[0] + dir[1] > 0 ? 1 : -1) + caras.length) % caras.length;
      pintar(); decir();
    } else if ((e.key === 'Enter' || e.key === ' ') && sel >= 0) { e.preventDefault(); const k = sel; const q = yaPintada(sel); if (pintarPieza(sel) && !marca.size) anunciar(q ? `Pieza ${k + 1}: quitado el color` : `Pieza ${k + 1} pintada de ${nombreDe(col)}`); }
  });
  dib.addEventListener('blur', () => { if (sel >= 0) { sel = -1; aqui = null; pintar(); } });
  $('desh').onclick = () => { if (!deshacer.length) return; st.giro = null; st.colores = JSON.parse(deshacer.pop()); marca = new Set(); cambio = new Set(); guardar(); muestras(); pintar(); };
  $('borrar').onclick = () => { recordar(); st.giro = null; st.colores = {}; ponJunta(null); marca = new Set(); cambio = new Set(); guardar(); muestras(); pintar(); };
  const imgOp = DIBUJO.imgOpciones('img-op');
  $('bajar').onclick = async () => {
    $('col-msg').textContent = 'Preparando la imagen…';
    try { const im = o.imagen(); if ($('grises').checked) im.cuerpo = `<filter id="kit-gris"><feColorMatrix type="saturate" values="0"/></filter><g filter="url(#kit-gris)">${im.cuerpo}</g>`;   // en grises, si así se está viendo
      const fm = imgOp(), b = await DIBUJO.imagen(im.cuerpo, im.vb, { trazo: im.trazo, jpg: fm.jpg, transparente: fm.transparente }); $('col-msg').textContent = await DIBUJO.entregar(b, im.nombre.replace(/\.png$/i, '.' + fm.ext)); } catch (e) { $('col-msg').textContent = 'No se ha podido crear la imagen.'; }
  };
  $('a-papel').onclick = () => { location.hash = o.papel; };
  listaPaletas(); barajable(U().n >= 2); muestras(); pintar();
  return { pintar, deseleccionar() { sel = -1; aqui = null; } };
};
// kit 1.10 · Las pinturas con las que está pintado un dibujo, en una línea (para la cartela): «Van Gogh: 506 · Ultramar oscuro, …»
DIBUJO.pinturasDe = function (st, prefs) {
  let P = st && st.pinturas;
  if (!(P && CARTAS[P.carta] && P.l && P.l.length) && prefs && CARTAS[prefs.carta] && st && st.colores) {
    const M = new Map();
    for (const h of Object.values(st.colores)) { const a = ACUARELA.aguada(h); if (a && a.papel) continue; const r = ACUARELA.pintura(prefs.carta, a ? a.base : h); if (!r) continue; const e = M.get(r[0][3]) || { c: r[0], n: 0, x: true }; e.n++; if (!r[1]) e.x = false; M.set(r[0][3], e); }
    P = { carta: prefs.carta, l: [...M.values()].sort((a, b) => b.n - a.n).map(e => (e.x ? '' : '≈ ') + ACUARELA.nombre(e.c)) };
  }
  return P && CARTAS[P.carta] && P.l && P.l.length ? `${CARTAS[P.carta].nombre}: ${P.l.join(', ')}` : '';
};
/* ===== Piezas para colorear de un patrón suelto (rosetón, sin repetir; antes CARAS de Estrellas): las caras que forman las líneas de rotulador (y el borde) =====
   Se parten todas las líneas en sus cruces, se hace un grafo plano y se recorren sus caras.
   Las piezas iguales (misma área, perímetro y número de lados) se agrupan para pintarlas a la vez. */
const CARAS1 = (function () {
  const G = GEO, cache = {};
  function segmentos(pat) {
    const S = [], add = (a, b) => { if (G.dist(a, b) > 1e-9) S.push([a, b]); };
    pat.pasos.forEach(p => (p.tinta || []).forEach(e => {
      if (e.t === 'l') add(e.a, e.b);
      else if (e.t === 'k') { const n = 24, q = i => G.add(e.c, G.pol(e.r, e.a1 + (e.a2 - e.a1) * i / n)); for (let i = 0; i < n; i++) add(q(i), q(i + 1)); }
      else if (e.t === 'p') for (let i = 0; i < e.v.length - (e.z ? 0 : 1); i++) add(e.v[i], e.v[(i + 1) % e.v.length]);
    }));
    if (pat.borde) pat.borde.forEach((q, i) => add(q, pat.borde[(i + 1) % pat.borde.length]));
    else if (pat.marco !== 'hexagono') for (let k = 0; k < 720; k++) add(G.cp(k / 2), G.cp((k + 1) / 2));
    return S;
  }
  // 3.84 · Tolerancia de los vértices: la del patrón si la trae; si no, 3 veces el mayor desajuste entre un extremo de tinta y otra línea
  // (los números de las tablas están redondeados a seis decimales y los extremos no encajan del todo: Fez, Sultán Hasán), con mínimo 1e-7.
  // Un extremo a más de 1e-4 de cualquier línea es un extremo suelto del dibujo y no cuenta.
  function toleranciaAuto(pat) {
    const S = segmentos(pat), dseg = (p, [a, b]) => { const d = G.sub(b, a), L2 = G.dot(d, d); const t = Math.max(0, Math.min(1, G.dot(G.sub(p, a), d) / L2)); return G.dist(p, G.add(a, G.mul(d, t))); };
    let mx = 0;
    S.forEach(([a, b], i) => [a, b].forEach(p => { let m = Infinity; for (let j = 0; j < S.length; j++) if (j !== i) { m = Math.min(m, dseg(p, S[j])); if (m < 1e-9) return; } if (m < 1e-4 && m > mx) mx = m; }));
    return Math.max(1e-7, 3 * mx);
  }
  const tolAuto = new Map();
  const tolDe = pat => pat.toleranciaVertices || (tolAuto.has(pat.id) ? tolAuto.get(pat.id) : (tolAuto.set(pat.id, toleranciaAuto(pat)), tolAuto.get(pat.id)));
  // ajustar = false: sin partir los tramos en los extremos que se quedan cortos (como antes de la 3.83, para pasar los colores guardados)
  function calcular(pat, tolerancia = tolDe(pat), ajustar = true) {
    const clave = pat.id + '|' + tolerancia + (ajustar ? '' : '|sin');
    if (cache[clave]) return cache[clave];
    const S = segmentos(pat), E = 1e-9;
    // Vértices con tolerancia, en una rejilla de 1e-5
    const pts = [], rej = new Map();
    const id = p => {
      const gx = Math.round(p.x * 1e5), gy = Math.round(p.y * 1e5);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const i of rej.get((gx + dx) + ',' + (gy + dy)) || []) if (G.dist(pts[i], p) < tolerancia) return i;
      const i = pts.length; pts.push(p); const k = gx + ',' + gy; (rej.get(k) || rej.set(k, []).get(k)).push(i); return i;
    };
    const aristas = new Set(), vec = new Map();
    for (let i = 0; i < S.length; i++) {
      const [a, b] = S[i], d = G.sub(b, a), ts = [0, 1], L2 = G.dot(d, d), fijos = new Map();
      for (let j = 0; j < S.length; j++) {
        if (i === j) continue;
        const [c, f] = S[j], e = G.sub(f, c), den = G.crs(d, e), w = G.sub(c, a);
        // 3.83 · Un tramo que acaba sobre otro (redondeado a seis decimales, se queda a menos de una millonésima): se parte
        // el otro justo en ese extremo, para que las dos piezas de cada lado no salgan como una sola (Fez: el borde del hexágono)
        if (ajustar) for (const q of [c, f]) {
          const tq = G.dot(G.sub(q, a), d) / L2;
          if (tq > E && tq < 1 - E && Math.abs(G.crs(G.sub(q, a), d)) / Math.sqrt(L2) < 1e-6) { ts.push(tq); fijos.set(tq, q); }
        }
        if (Math.abs(den) < 1e-12) {
          if (Math.abs(G.crs(w, d)) / Math.sqrt(L2) < 1e-9) for (const q of [c, f]) { const t = G.dot(G.sub(q, a), d) / L2; if (t > E && t < 1 - E) ts.push(t); }
          continue;
        }
        const t = G.crs(w, e) / den, u = G.crs(w, d) / den;
        if (t > -1e-9 && t < 1 + 1e-9 && u > -1e-9 && u < 1 + 1e-9) ts.push(Math.min(1, Math.max(0, t)));
      }
      ts.sort((x, y) => x - y);
      for (let k = 0; k < ts.length - 1; k++) {
        if (ts[k + 1] - ts[k] < 1e-9) continue;
        const en = x => fijos.get(x) || G.add(a, G.mul(d, x));
        const u = id(en(ts[k])), v = id(en(ts[k + 1]));
        if (u === v) continue;
        const key = u < v ? u + '-' + v : v + '-' + u; if (aristas.has(key)) continue; aristas.add(key);
        (vec.get(u) || vec.set(u, []).get(u)).push(v); (vec.get(v) || vec.set(v, []).get(v)).push(u);
      }
    }
    const ang = (u, v) => Math.atan2(pts[v].y - pts[u].y, pts[v].x - pts[u].x);
    for (const [u, l] of vec) l.sort((p, q) => ang(u, p) - ang(u, q));
    const visto = new Set(), caras = [];
    for (const [u0, l0] of vec) for (const v0 of l0) {
      if (visto.has(u0 + '>' + v0)) continue;
      const ciclo = []; let u = u0, v = v0, guard = 0;
      while (!visto.has(u + '>' + v) && guard++ < 100000) {
        visto.add(u + '>' + v); ciclo.push(u);
        const l = vec.get(v), i = l.indexOf(u), w = l[(i - 1 + l.length) % l.length];
        u = v; v = w;
      }
      let A = 0, per = 0;
      for (let k = 0; k < ciclo.length; k++) { const p = pts[ciclo[k]], q = pts[ciclo[(k + 1) % ciclo.length]]; A += G.crs(p, q) / 2; per += G.dist(p, q); }
      if (A > 1e-7) caras.push({ v: ciclo.map(i => pts[i]), A, per });
    }
    // Quitar vértices en línea recta (para contar lados) y agrupar piezas iguales
    const grupos = new Map();
    caras.forEach(c => {
      const v = c.v, lados = v.filter((p, i) => { const a = v[(i - 1 + v.length) % v.length], b = v[(i + 1) % v.length]; return Math.abs(G.crs(G.sub(p, a), G.sub(b, p))) > 1e-5 * G.dist(p, a) * G.dist(b, p); }).length;
      c.lados = lados; c.c = v.reduce((m, p) => G.add(m, G.mul(p, 1 / v.length)), G.P(0, 0));
      const xs = v.map(p => p.x), ys = v.map(p => p.y); c.caja = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const k = c.A.toFixed(4) + '|' + c.per.toFixed(3) + '|' + Math.min(lados, 99);
      if (!grupos.has(k)) grupos.set(k, grupos.size); c.g = grupos.get(k);
    });
    // 3.72 · Trozos de la misma pieza que el marco corta de distinta manera (Fez): `juntar` es una lista de familias, cada una con
    // las piezas [lados, área] que van juntas; todas pasan al grupo de la primera. Si alguna no aparece, no se junta (la prueba vigila que con la tolerancia normal sí).
    if (pat.juntar) {
      const junto = new Map();
      for (const fam of pat.juntar) {
        const gs = fam.map(([n, a]) => (caras.find(x => x.lados === n && Math.abs(x.A - a) < 2e-5) || {}).g);
        if (gs.every(g => g !== undefined)) gs.forEach(g => junto.set(g, gs[0]));   // con otra tolerancia (colores antiguos) puede no salir: se deja como está
      }
      caras.forEach(c => { if (junto.has(c.g)) c.g = junto.get(c.g); });
      const nuevos = new Map(); caras.forEach(c => { if (!nuevos.has(c.g)) nuevos.set(c.g, nuevos.size); });
      caras.forEach(c => c.g = nuevos.get(c.g));
      grupos.clear(); nuevos.forEach((v, k) => grupos.set(k, v));
    }
    // Orden para el teclado: del centro hacia fuera y en el sentido de las agujas del reloj desde arriba
    caras.forEach(c => { c.r = G.len(c.c); c.th = (Math.PI / 2 - Math.atan2(c.c.y, c.c.x) + 4 * Math.PI) % (2 * Math.PI); });
    caras.sort((a, b) => Math.round(a.r * 40) - Math.round(b.r * 40) || a.th - b.th);
    // Piezas todas iguales y colores por vueltas (la Alhambra: tres colores, las piezas opuestas iguales, como los alicatados nazaríes)
    let ng = grupos.size;
    if (pat.colores && ng === 1) { caras.forEach((c, i) => c.g = i % pat.colores); ng = pat.colores; }
    const res = { caras, ngrupos: ng };
    cache[clave] = res; return res;
  }
  return { calcular, tolerancia: tolDe };
})();
if (typeof module !== 'undefined') module.exports = CARAS1;
/* ===== Mosaico y piezas para colorear (motor común de Estrellas y Rosetas · © 2026 Carlos Moreno Otto) =====
   Los patrones sueltos (rosetones, sin rep) se calculan con CARAS1 (caras-suelto.js).
   La pieza se repite con los desplazamientos rep.v1 y rep.v2. Para colorear se juntan las líneas de rotulador
   de la pieza y de sus vecinas, se parten en sus cruces, se hace un grafo plano y se recorren sus caras.
   De cada cara se guarda una sola copia: la que tiene el centro dentro de la pieza de referencia
   (coordenadas en v1, v2 entre -½ y ½). Así una figura que pasa de una pieza a otra se pinta entera.
   Las piezas iguales (misma área, perímetro y número de lados) se agrupan para pintarlas a la vez. */
const CARAS = (function () {
  const G = GEO, cache = {};
  // Los arcos de rotulador (la Alhambra de Broug) se parten en 24 tramos rectos
  const arco = e => { const n = 24, q = i => G.add(e.c, G.pol(e.r, e.a1 + (e.a2 - e.a1) * i / n)); return [...Array(n)].map((_, i) => [q(i), q(i + 1)]); };
  const segsDe = e => e.t === 'l' ? [[e.a, e.b]] : e.t === 'p' ? e.v.slice(0, e.z ? e.v.length : e.v.length - 1).map((p, i) => [p, e.v[(i + 1) % e.v.length]]) : [];
  // La tinta (para colorear y repetir), con los arcos de rotulador en tramos
  const segsTinta = e => e.t === 'k' ? arco(e) : segsDe(e);
  const tintaDe = pat => pat.pasos.flatMap(p => (p.tinta || []).flatMap(segsTinta));
  // Copias de la pieza dentro de cada repetición: [a, b, c, d, e, f] → (a·x + b·y + e, c·x + d·y + f). Sin copias, solo la pieza.
  const copias = pat => pat.rep.copias || [[1, 0, 0, 1, 0, 0]];
  const aplica = (m, q) => G.P(m[0] * q.x + m[1] * q.y + m[4], m[2] * q.x + m[3] * q.y + m[5]);
  const motivo = pat => copias(pat).flatMap(m => tintaDe(pat).map(([a, b]) => [aplica(m, a), aplica(m, b)]));
  const bordes = pat => copias(pat).map(m => G.poli(pat.borde.v.map(q => aplica(m, q)), true));
  // Desplazamientos i·v1 + j·v2 cuyo centro queda a menos de «radio» del centro
  function desplazamientos(pat, radio) {
    const { v1, v2 } = pat.rep, o = [], n = Math.ceil(radio / Math.min(G.len(v1), G.len(v2))) + 2;
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const d = G.add(G.mul(v1, i), G.mul(v2, j)); if (G.len(d) <= radio) o.push(d); }
    return o.sort((a, b) => G.len(a) - G.len(b));
  }
  // Coordenadas de q en la base v1, v2
  function enBase(pat, q) {
    const { v1, v2 } = pat.rep, d = G.crs(v1, v2);
    return [G.crs(q, v2) / d, G.crs(v1, q) / d];
  }
  // Un punto de dentro de un polígono: su centro si cae dentro; si no, el medio del tramo más largo de la horizontal que pasa por él
  const dentroPoli = (v, q) => { let s = false; for (let i = 0, j = v.length - 1; i < v.length; j = i++) if ((v[i].y > q.y) !== (v[j].y > q.y) && q.x < (v[j].x - v[i].x) * (q.y - v[i].y) / (v[j].y - v[i].y) + v[i].x) s = !s; return s; };
  function puntoDentro(v, c) {
    if (dentroPoli(v, c)) return c;
    const ys = v.map(p => p.y), y0 = Math.min(...ys), y1 = Math.max(...ys);
    let mejor = null, largo = 0;
    for (const t of [0.5, 0.35, 0.65, 0.2, 0.8]) {
      const y = t === 0.5 && c.y > y0 && c.y < y1 ? c.y : y0 + (y1 - y0) * t, xs = [];
      for (let i = 0, j = v.length - 1; i < v.length; j = i++) if ((v[i].y > y) !== (v[j].y > y)) xs.push(v[j].x + (v[i].x - v[j].x) * (y - v[j].y) / (v[i].y - v[j].y));
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) if (xs[k + 1] - xs[k] > largo) { largo = xs[k + 1] - xs[k]; mejor = G.P((xs[k] + xs[k + 1]) / 2, y); }
    }
    return mejor || c;
  }
  function calcular(pat) {
    // Rosetones sueltos y losetas que se colorean por loseta (la Alhambra de Broug: pajaritas en tres colores, que no caben en una sola pieza)
    if (!pat.rep || pat.carasLoseta) return CARAS1.calcular(pat.viejo || pat);
    if (cache[pat.id]) return cache[pat.id];
    const base = motivo(pat), alcance = 2.2 * Math.max(G.len(pat.rep.v1), G.len(pat.rep.v2));
    const S = desplazamientos(pat, alcance).flatMap(d => base.map(([a, b]) => [G.add(a, d), G.add(b, d)]));
    const E = 1e-9, pts = [], rej = new Map();
    const id = p => {
      const gx = Math.round(p.x * 1e5), gy = Math.round(p.y * 1e5);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const i of rej.get((gx + dx) + ',' + (gy + dy)) || []) if (G.dist(pts[i], p) < 1e-7) return i;
      const i = pts.length; pts.push(p); const k = gx + ',' + gy; (rej.get(k) || rej.set(k, []).get(k)).push(i); return i;
    };
    // Caja de cada tramo para no comparar los que están lejos
    const caja = S.map(([a, b]) => [Math.min(a.x, b.x) - 1e-7, Math.max(a.x, b.x) + 1e-7, Math.min(a.y, b.y) - 1e-7, Math.max(a.y, b.y) + 1e-7]);
    const aristas = new Set(), vec = new Map();
    for (let i = 0; i < S.length; i++) {
      const [a, b] = S[i], d = G.sub(b, a), ts = [0, 1], L2 = G.dot(d, d), ci = caja[i];
      for (let j = 0; j < S.length; j++) {
        if (i === j) continue; const cj = caja[j];
        if (cj[0] > ci[1] || cj[1] < ci[0] || cj[2] > ci[3] || cj[3] < ci[2]) continue;
        const [c, f] = S[j], e = G.sub(f, c), den = G.crs(d, e), w = G.sub(c, a);
        if (Math.abs(den) < 1e-12) {
          if (Math.abs(G.crs(w, d)) / Math.sqrt(L2) < 1e-9) for (const q of [c, f]) { const t = G.dot(G.sub(q, a), d) / L2; if (t > E && t < 1 - E) ts.push(t); }
          continue;
        }
        const t = G.crs(w, e) / den, u = G.crs(w, d) / den;
        if (t > -1e-9 && t < 1 + 1e-9 && u > -1e-9 && u < 1 + 1e-9) ts.push(Math.min(1, Math.max(0, t)));
      }
      ts.sort((x, y) => x - y);
      for (let k = 0; k < ts.length - 1; k++) {
        if (ts[k + 1] - ts[k] < 1e-9) continue;
        const u = id(G.add(a, G.mul(d, ts[k]))), v = id(G.add(a, G.mul(d, ts[k + 1])));
        if (u === v) continue;
        const key = u < v ? u + '-' + v : v + '-' + u; if (aristas.has(key)) continue; aristas.add(key);
        (vec.get(u) || vec.set(u, []).get(u)).push(v); (vec.get(v) || vec.set(v, []).get(v)).push(u);
      }
    }
    const ang = (u, v) => Math.atan2(pts[v].y - pts[u].y, pts[v].x - pts[u].x);
    for (const [u, l] of vec) l.sort((p, q) => ang(u, p) - ang(u, q));
    const visto = new Set(), caras = [], lado = new Map(), todas = [];
    for (const [u0, l0] of vec) for (const v0 of l0) {
      if (visto.has(u0 + '>' + v0)) continue;
      const ciclo = []; let u = u0, v = v0, guard = 0;
      while (!visto.has(u + '>' + v) && guard++ < 100000) {
        visto.add(u + '>' + v); ciclo.push(u);
        const l = vec.get(v), i = l.indexOf(u), w = l[(i - 1 + l.length) % l.length];
        u = v; v = w;
      }
      let A = 0, per = 0, cx = 0, cy = 0;
      for (let k = 0; k < ciclo.length; k++) { const p = pts[ciclo[k]], q = pts[ciclo[(k + 1) % ciclo.length]], cr = G.crs(p, q); A += cr / 2; per += G.dist(p, q); cx += (p.x + q.x) * cr; cy += (p.y + q.y) * cr; }
      if (A < 1e-7) continue;
      const c = G.P(cx / (6 * A), cy / (6 * A)), [s, t] = enBase(pat, c);
      // Para las vecinas: cada lado (u > v) recuerda su cara y cada cara, la copia de referencia que le corresponde
      const ks = Math.floor(s + 0.5 + 1e-7), kt = Math.floor(t + 0.5 + 1e-7), F = { c, ref: null, red: G.sub(c, G.add(G.mul(pat.rep.v1, ks), G.mul(pat.rep.v2, kt))) };
      todas.push(F); ciclo.forEach((a, k) => lado.set(a + '>' + ciclo[(k + 1) % ciclo.length], F));
      // Solo la copia de la pieza de referencia (medio abierto: [-½, ½) en cada dirección)
      if (ks !== 0 || kt !== 0) continue;
      F.ref = { v: ciclo.map(i => pts[i]), A, per, c }; caras.push(F.ref);
    }
    // Piezas vecinas (comparten un lado), también a través del borde de la pieza: cada copia se lleva a la suya.
    // Una pieza puede tocar su propia copia (entonces es vecina de sí misma). Solo cuentan los lados lejos del borde de la zona calculada.
    const clave = p => Math.round(p.x * 1e4) + ',' + Math.round(p.y * 1e4), REF = new Map();
    for (const x of caras) REF.set(clave(x.c), x);
    const refDe = F => F.ref || REF.get(clave(F.red)) || caras.find(x => G.dist(x.c, F.red) < 1e-6) || null;
    caras.forEach(x => { x.vecS = new Set(); });
    for (const [k, F] of lado) {
      const [u, v] = k.split('>').map(Number); if (u > v) continue;
      const H = lado.get(v + '>' + u); if (!H || G.len(G.mul(G.add(pts[u], pts[v]), 0.5)) > alcance * 0.6) continue;
      const a = refDe(F), b = refDe(H); if (!a || !b) continue;
      a.vecS.add(b); b.vecS.add(a);
    }
    // Quitar vértices en línea recta (para contar lados) y agrupar piezas iguales
    const grupos = new Map();
    caras.forEach(c => {
      const v = c.v, lados = v.filter((p, i) => { const a = v[(i - 1 + v.length) % v.length], b = v[(i + 1) % v.length]; return Math.abs(G.crs(G.sub(p, a), G.sub(b, p))) > 1e-5 * G.dist(p, a) * G.dist(b, p); }).length;
      c.lados = lados;
      const k = c.A.toFixed(4) + '|' + c.per.toFixed(3) + '|' + Math.min(lados, 99);
      if (!grupos.has(k)) grupos.set(k, grupos.size); c.g = grupos.get(k);
      const xs = v.map(p => p.x), ys = v.map(p => p.y); c.caja = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    });
    // 3.75 · Piezas casi iguales (Samarcanda, Mustansiriya): la construcción del libro o del pack deja piezas que se diferencian
    // en un 1–5 % y en papel son la misma. Con `casiIguales` (fracción de área), dos tipos con los mismos ángulos (±4°) y lados
    // y áreas a menos de esa fracción van juntos; cada tipo entra en una familia solo si se parece a todos los que ya están.
    if (pat.casiIguales && !pat.claseDe) juntarCasiIguales(caras, pat.casiIguales);
    // Orden para el teclado: del centro hacia fuera y en el sentido de las agujas del reloj desde arriba
    caras.forEach(c => { c.r = G.len(c.c); c.th = (Math.PI / 2 - Math.atan2(c.c.y, c.c.x) + 4 * Math.PI) % (2 * Math.PI); });
    caras.sort((a, b) => Math.round(a.r * 40) - Math.round(b.r * 40) || a.th - b.th);
    caras.forEach(x => { x.vec = [...x.vecS].map(y => caras.indexOf(y)).sort((p, q) => p - q); delete x.vecS; });
    // Piezas todas iguales y colores por vueltas (la Alhambra de Broug: tres colores, como los alicatados nazaríes)
    let ng = new Set(caras.map(c => c.g)).size;
    // Alicatados de Mosaicos (adaptador): cada pieza con la clase del libro («Cuadrado negro», «Cinta»…)
    // 3.33: con un punto de dentro de la pieza, no su centro de gravedad: en una pieza cóncava (los candilejos del lado de Jambas 31)
    // el centro cae fuera, en la pieza vecina, y tomaba su clase (y su color)
    if (pat.claseDe) { caras.forEach(c => c.g = pat.claseDe(puntoDentro(c.v, c.c))); ng = pat.nombres.length; }
    if (pat.colores && ng === 1 && caras.length >= pat.colores) { caras.forEach((c, i) => c.g = i % pat.colores); ng = pat.colores; }
    const res = { caras, ngrupos: ng };
    cache[pat.id] = res; return res;
  }
  function juntarCasiIguales(caras, tol) {
    const sinRectos = v => v.filter((p, i) => { const a = v[(i - 1 + v.length) % v.length], b = v[(i + 1) % v.length]; return Math.abs(G.crs(G.sub(p, a), G.sub(b, p))) > 1e-5 * G.dist(p, a) * G.dist(b, p); });
    const forma = c => { const v = sinRectos(c.v), n = v.length; return v.map((p, i) => { const a = v[(i - 1 + n) % n], b = v[(i + 1) % n], u = G.sub(a, p), w = G.sub(b, p); return [Math.abs(Math.atan2(G.crs(u, w), G.dot(u, w))) * 180 / Math.PI, G.dist(p, b)]; }); };
    const giros = f => { const o = [], r = f.slice().reverse().map((x, i, R) => [x[0], R[(i + 1) % R.length][1]]); for (const s of [f, r]) for (let i = 0; i < s.length; i++) o.push(s.slice(i).concat(s.slice(0, i))); return o; };
    const tipos = new Map(); caras.forEach(c => { if (!tipos.has(c.g)) tipos.set(c.g, { g: c.g, A: Math.abs(c.A), f: forma(c) }); });
    const iguales = (x, y) => x.f.length === y.f.length && Math.abs(x.A - y.A) <= tol * Math.max(x.A, y.A) &&
      giros(y.f).some(s => s.every(([an, l], i) => Math.abs(an - x.f[i][0]) < 4 && Math.abs(l - x.f[i][1]) <= tol * Math.max(l, x.f[i][1]) + 1e-9));
    const familias = [];
    for (const t of [...tipos.values()].sort((a, b) => b.A - a.A)) { const f = familias.find(F => F.every(x => iguales(x, t))); if (f) f.push(t); else familias.push([t]); }
    const nuevo = new Map(); familias.forEach((F, k) => F.forEach(t => nuevo.set(t.g, k)));
    caras.forEach(c => c.g = nuevo.get(c.g));
  }
  // Área de la pieza de referencia (para las pruebas): |v1 × v2|
  const area = pat => Math.abs(G.crs(pat.rep.v1, pat.rep.v2));
  return { calcular, dentroPoli, puntoDentro, desplazamientos, enBase, tintaDe, motivo, bordes, segsDe, area, copias, aplica };
})();
if (typeof module !== 'undefined') module.exports = CARAS;
/* ===== El módulo de cada patrón (motor común de Estrellas y Rosetas · © 2026 Carlos Moreno Otto) =====
   Las simetrías de las piezas de Rosetas están medidas a mano (SIM); las de las demás (las losetas de Eric Broug) se calculan solas (simAuto).
   Además de la pieza del pack, en Teselar se puede ver el mosaico por otras unidades:
   - «bloque»: lo más pequeño que se repite solo desplazándolo, sin girarlo ni darle la vuelta (por traslación).
     En las piezas reflejadas es la pieza y su reflejo juntos; en el Magreb, el cuadrado en punta (media pieza del pack),
     porque el dibujo se repite también en diagonal. En los demás coincide con la pieza.
   - «mínimo»: la parte más pequeña del dibujo; con sus copias giradas y reflejadas se forma la pieza
     (y el mosaico). Sale de las simetrías de la pieza: espejos y giros alrededor de su centro.
   MODULOS.de(pat) → { minimo: { v, ops, frac, texto } | null, bloque: { v, v1, v2, texto } | null }
   ops: matrices [a, b, c, d, e, f] (como en CARAS) que llevan el módulo a cada una de sus copias dentro de la pieza;
   la primera es la identidad. Las pruebas comprueban que las copias llenan la pieza sin huecos ni solapes,
   que el dibujo no cambia con cada una y que el bloque se repite bien. */
const MODULOS = (function () {
  const G = GEO, cache = {};
  const ID = [1, 0, 0, 1, 0, 0];
  const giro = a => { const c = Math.cos(a * G.R), s = Math.sin(a * G.R); return [c, -s, s, c, 0, 0]; };
  // Espejo por la recta que pasa por el centro con dirección a (grados)
  const espejo = a => { const c = Math.cos(2 * a * G.R), s = Math.sin(2 * a * G.R); return [c, s, s, -c, 0, 0]; };
  // m ∘ n (primero n, luego m)
  const comp = (m, n) => [m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3], m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3], m[0] * n[4] + m[1] * n[5] + m[4], m[2] * n[4] + m[3] * n[5] + m[5]];
  const det = m => m[0] * m[3] - m[1] * m[2];
  // Recorta un polígono convexo por el semiplano a la izquierda de la recta que pasa por o con dirección u
  function semiplano(v, o, u, izq) {
    const s = p => (izq ? 1 : -1) * G.crs(u, G.sub(p, o)), r = [];
    v.forEach((p, i) => {
      const q = v[(i + 1) % v.length], sp = s(p), sq = s(q);
      if (sp >= -1e-12) r.push(p);
      if ((sp > 1e-12 && sq < -1e-12) || (sp < -1e-12 && sq > 1e-12)) r.push(G.add(p, G.mul(G.sub(q, p), sp / (sp - sq))));
    });
    // quitar puntos repetidos
    return r.filter((p, i) => G.dist(p, r[(i + 1) % r.length]) > 1e-9);
  }
  // Sector entre las direcciones a1 y a2 (grados, a2 − a1 ≤ 180) recortado al polígono convexo v
  const sector = (v, a1, a2) => semiplano(semiplano(v, G.P(0, 0), G.pol(1, a1), true), G.P(0, 0), G.pol(1, a2), false);
  // Grupo diédrico de orden 2n con un espejo en la dirección a0; cíclico de orden n
  const diedrico = (n, a0) => { const o = []; for (let k = 0; k < n; k++) o.push(giro(360 * k / n)); for (let k = 0; k < n; k++) o.push(comp(giro(360 * k / n), espejo(a0))); return o; };
  const ciclico = n => [...Array(n)].map((_, k) => giro(360 * k / n));
  const frac = n => ({ 2: 'la mitad', 3: 'un tercio', 4: 'un cuarto', 6: 'un sexto', 8: 'un octavo', 12: 'un doceavo', 16: 'un dieciseisavo' })[n] || `1/${n}`;
  const txtDiedrico = (n, v) => `Es ${v && v.length !== 3 ? 'una parte' : 'un triángulo'}, ${frac(2 * n)} de la pieza, entre dos espejos que pasan por el centro. Calcado y dado la vuelta por esos espejos, y girado alrededor del centro, ${2 * n} copias (${n} de ellas reflejadas) forman la pieza.`;
  // Simetrías de cada pieza (medidas en su dibujo; las pruebas lo comprueban): n espejos o giros alrededor del centro
  const SIM = {
    malaga: { tipo: 'd', n: 3, a0: 90, a1: 90 },                 // tres espejos (a 30°, 90° y 150°)
    'alhambra-barca': { tipo: 'd', n: 4, a0: 0, a1: 0 },
    thatta: { tipo: 'c', n: 2, a1: 0 },                          // solo la media vuelta
    karakhanid: { tipo: 'c', n: 2, a1: 0 },
    samarcanda: null,                                            // ninguna: la pieza ya es el módulo mínimo
    'el-cairo': { tipo: 'd', n: 6, a0: 0, a1: 0 },
    magrebi: { tipo: 'magreb' },
    'lisboa-rabat': { tipo: 'd', n: 4, a0: 0, a1: 0 },
    'estrella-ocho': { tipo: 'd', n: 4, a0: 0, a1: 0 },
    'bayt-kritliya': { tipo: 'c', n: 4, a1: 0 }                  // solo giros de un cuarto de vuelta, sin espejos
  };
  // Simetrías calculadas: el giro más pequeño alrededor del centro que deja igual la tinta y el borde de la pieza
  // y, si lo hay, un espejo por el centro (se prueban direcciones cada 3,75°)
  function simAuto(pat) {
    const T = CARAS.tintaDe(pat), V = pat.borde.v, pts = [];
    T.forEach(([a, b]) => [0.13, 0.5, 0.87].forEach(k => pts.push(G.add(a, G.mul(G.sub(b, a), k)))));
    const caja = T.map(([a, b]) => [Math.min(a.x, b.x) - 1e-6, Math.max(a.x, b.x) + 1e-6, Math.min(a.y, b.y) - 1e-6, Math.max(a.y, b.y) + 1e-6]);
    const enT = q => T.some(([a, b], i) => { const c = caja[i]; if (q.x < c[0] || q.x > c[1] || q.y < c[2] || q.y > c[3]) return false; const d = G.sub(b, a), L = G.len(d); if (Math.abs(G.crs(d, G.sub(q, a))) / L > 1e-6) return false; const u = G.dot(G.sub(q, a), d) / (L * L); return u > -1e-6 && u < 1 + 1e-6; });
    const vale = m => V.every(q => V.some(w => G.dist(w, CARAS.aplica(m, q)) < 1e-6)) && pts.every(q => enT(CARAS.aplica(m, q)));
    for (const n of [12, 8, 6, 4, 3, 2]) {
      if (!vale(giro(360 / n))) continue;
      for (let a = 0; a < 180 / n - 1e-9; a += 3.75) if (vale(espejo(a))) return { tipo: 'd', n, a0: a, a1: a };
      return { tipo: 'c', n, a1: 0 };
    }
    for (let a = 0; a < 180 - 1e-9; a += 3.75) if (vale(espejo(a))) return { tipo: 'd', n: 1, a0: a, a1: a };
    return null;
  }
  function de(pat) {
    if (cache[pat.id]) return cache[pat.id];
    const s = pat.id in SIM ? SIM[pat.id] : simAuto(pat), v = pat.borde.v, refl = !!pat.rep.copias;
    let minimo = null, bloque = null;
    if (s && s.tipo === 'd') minimo = { v: sector(v, s.a1, s.a1 + 180 / s.n), ops: diedrico(s.n, s.a0), frac: 2 * s.n, texto: s.n === 1 ? 'Es media pieza. Dada la vuelta por el espejo que pasa por el centro de la pieza, forma la otra mitad.' : txtDiedrico(s.n, sector(v, s.a1, s.a1 + 180 / s.n)) };
    else if (s && s.tipo === 'c' && (s.n || 2) === 2) minimo = { v: sector(v, s.a1, s.a1 + 180), ops: ciclico(2), frac: 2, texto: 'Es media pieza. Girada media vuelta alrededor del centro de la pieza (sin darle la vuelta al papel), forma la otra mitad.' };
    else if (s && s.tipo === 'c') minimo = { v: sector(v, s.a1, s.a1 + 360 / s.n), ops: ciclico(s.n), frac: s.n, texto: `Es ${frac(s.n)} de la pieza. Girado alrededor del centro de la pieza (sin darle la vuelta al papel), ${s.n} copias forman la pieza.` };
    else if (s && s.tipo === 'magreb') {
      // El dibujo se repite también en diagonal, (1, 1): el bloque es el cuadrado en punta |x| + |y| ≤ 1, media pieza.
      // El módulo, un octavo de ese cuadrado; las ocho copias de las esquinas salen del espejo x + y = 1.
      const rombo = [G.P(1, 0), G.P(0, 1), G.P(-1, 0), G.P(0, -1)], D4 = diedrico(4, 0), M = [0, -1, -1, 0, 1, 1];
      minimo = { v: sector(rombo, 0, 45), ops: [...D4, ...D4.map(g => comp(g, M))], frac: 16, texto: 'Es un triángulo, un dieciseisavo de la pieza. Ocho copias alrededor del centro (cuatro reflejadas) forman el cuadrado en punta; las otras ocho llenan las esquinas.' };
      bloque = { v: rombo, v1: G.P(1, 1), v2: G.P(1, -1), texto: 'El dibujo se repite antes de lo que parece: el cuadrado en punta, que es media pieza, se repite desplazándolo en diagonal, sin girarlo ni darle la vuelta.' };
    }
    if (refl) {
      // La pieza y su reflejo, juntas (dos rectángulos lado con lado)
      const todos = [...v, ...v.map(q => CARAS.aplica(pat.rep.copias[1], q))], xs = todos.map(p => p.x), ys = todos.map(p => p.y);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      bloque = { v: [G.P(x1, y0), G.P(x1, y1), G.P(x0, y1), G.P(x0, y0)], v1: pat.rep.v1, v2: pat.rep.v2, texto: 'El bloque es la pieza y su reflejo, juntas. Se repite solo desplazándolo, sin girarlo ni darle la vuelta: así cubre la pared.' };
    }
    return (cache[pat.id] = { minimo, bloque });
  }
  // Inversa de una matriz [a, b, c, d, e, f]
  const inv = m => { const k = det(m), a = m[3] / k, b = -m[1] / k, c = -m[2] / k, d = m[0] / k; return [a, b, c, d, -(a * m[4] + b * m[5]), -(c * m[4] + d * m[5])]; };
  const dentro = (v, p, tol) => {
    // polígono convexo (en cualquier sentido): p a un lado de todos los lados, con tolerancia
    let pos = 0, neg = 0;
    for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length], c = G.crs(G.sub(b, a), G.sub(p, a)) / G.dist(a, b); if (c > tol) pos++; else if (c < -tol) neg++; }
    return !(pos && neg);
  };
  // Las unidades que forman el mosaico a partir del módulo (o de la pieza, si no tiene módulo): matriz y polígono
  function unidades(pat) {
    const M = de(pat), C = CARAS.copias(pat), ops = M.minimo ? M.minimo.ops : [ID], v = M.minimo ? M.minimo.v : pat.borde.v;
    return { v, lista: C.flatMap(c => ops.map(o => comp(c, o))) };
  }
  // Para cada pieza de Colorear (CARAS.calcular), si es un reflejo: su centro cae en una copia reflejada del módulo
  // (si cae en el borde entre una copia normal y una reflejada, cuenta como normal: suele ser una figura simétrica)
  const REFL = {};
  function reflejadas(pat) {
    if (REFL[pat.id]) return REFL[pat.id];
    const U = unidades(pat), D = CARAS.desplazamientos(pat, 2.5 * Math.max(G.len(pat.rep.v1), G.len(pat.rep.v2))), { caras } = CARAS.calcular(pat);
    return (REFL[pat.id] = caras.map(c => {
      const p = G.P(c.v.reduce((s, q) => s + q.x, 0) / c.v.length, c.v.reduce((s, q) => s + q.y, 0) / c.v.length);
      let normal = false, refl = false;
      for (const d of D) for (const m of U.lista) {
        const q = CARAS.aplica(inv(m), G.sub(p, d));
        if (dentro(U.v, q, 1e-6)) { if (det(m) < 0) refl = true; else normal = true; }
      }
      return refl && !normal;
    }));
  }
  // Recorta el tramo [a, b] a un polígono convexo (Cyrus-Beck); null si queda fuera
  function recorta(v, a, b) {
    const sg = Math.sign(v.reduce((s, p, i) => s + G.crs(p, v[(i + 1) % v.length]), 0)) || 1;
    let t0 = 0, t1 = 1; const d = G.sub(b, a);
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length], e = G.sub(q, p), num = sg * G.crs(e, G.sub(a, p)), den = sg * G.crs(e, d);
      if (Math.abs(den) < 1e-12) { if (num < -1e-9) return null; continue; }
      const t = -num / den; if (den > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
      if (t0 > t1 + 1e-12) return null;
    }
    return t1 - t0 < 1e-9 ? null : [G.add(a, G.mul(d, t0)), G.add(a, G.mul(d, t1))];
  }
  // «Cómo se forma»: la unidad (el módulo, o la pieza si no tiene), sus copias con su tinta y lo que forman
  // (la pieza, o la pieza y su reflejo en Samarcanda)
  function formacion(pat) {
    const M = de(pat), base = CARAS.tintaDe(pat);
    if (M.minimo) {
      // Las copias en abanico: primero el módulo y luego por el ángulo de su centro alrededor del centro de la pieza
      // (en el Magreb, primero las ocho de dentro y luego las de las esquinas)
      const cen = m => { const w = M.minimo.v.map(q => CARAS.aplica(m, q)); return G.P(w.reduce((a, q) => a + q.x, 0) / w.length, w.reduce((a, q) => a + q.y, 0) / w.length); };
      const c0 = cen(ID), a0 = Math.atan2(c0.y, c0.x), clave = m => { const c = cen(m); return [Math.round(Math.hypot(c.x, c.y) * 3), ((Math.atan2(c.y, c.x) - a0) % (2 * Math.PI) + 2 * Math.PI + 1e-9) % (2 * Math.PI)]; };
      const ops = M.minimo.ops.slice().sort((x, y) => { const a = clave(x), b = clave(y); return a[0] - b[0] || a[1] - b[1]; });
      return { v: M.minimo.v, ops, marco: pat.borde.v, tinta: base.map(([a, b]) => recorta(M.minimo.v, a, b)).filter(Boolean), que: 'la pieza', unidad: 'el módulo' };
    }
    const C = CARAS.copias(pat); return { v: pat.borde.v, ops: C, marco: M.bloque ? M.bloque.v : pat.borde.v, tinta: base, que: 'el bloque', unidad: 'la pieza' };
  }
  // Cómo se lleva la unidad a cada copia, en palabras (ángulos en sentido contrario a las agujas del reloj, como en matemáticas;
  // en pantalla se dice hacia dónde gira)
  function describe(m) {
    const ang = a => { a = ((Math.round(a) % 360) + 360) % 360; return a > 180 ? a - 360 : a; }, t = Math.hypot(m[4], m[5]) > 1e-9;
    if (det(m) > 0) {
      const a = ang(Math.atan2(m[2], m[0]) / G.R);
      if (!a) return t ? 'desplazada, sin girarla ni darle la vuelta' : 'como está';
      const fr = { 180: 'media vuelta', 90: 'un cuarto de vuelta', 120: 'un tercio de vuelta', 60: 'un sexto de vuelta', 45: 'un octavo de vuelta', 30: 'un doceavo de vuelta' }[Math.abs(a)];
      // giro alrededor de otro punto (Magreb: las copias de las esquinas)
      const A = 1 - m[0], B = -m[1], Cc = -m[2], Dd = 1 - m[3], k = A * Dd - B * Cc, c = G.P((Dd * m[4] - B * m[5]) / k, (A * m[5] - Cc * m[4]) / k), otro = Math.hypot(c.x, c.y) > 1e-7;
      return `girada ${Math.abs(a) === 180 ? 'media vuelta' : `${fr ? fr + ' (' + Math.abs(a) + '°)' : Math.abs(a) + '°'} hacia la ${a > 0 ? 'izquierda' : 'derecha'}`}${otro ? ' alrededor de otro punto (no del centro)' : ''}`;
    }
    const linea = ((Math.round(Math.atan2(m[2], m[0]) / G.R / 2) % 180) + 180) % 180;
    const dir = linea === 0 ? 'horizontal' : linea === 90 ? 'vertical' : `inclinado ${linea > 90 ? 180 - linea : linea}° ${linea > 90 ? 'hacia la izquierda' : 'hacia la derecha'}`;
    // espejo que no pasa por el centro (Magreb: el de x + y = 1, en las esquinas)
    const fuera = t && Math.abs(G.crs(G.pol(1, linea), G.P(m[4], m[5]))) > 1e-9;
    return `reflejada (dada la vuelta) en un espejo ${dir}${fuera ? ' que no pasa por el centro' : ''}`;
  }
  // Simetrías del mosaico: espejos (rectas) y centros de giro (con su orden), dentro de la caja [x0, x1, y0, y1]
  function simetrias(pat, caja) {
    const C = CARAS.copias(pat), M = de(pat), ops = M.minimo ? M.minimo.ops : [ID];
    const cx = (caja[0] + caja[1]) / 2, cy = (caja[2] + caja[3]) / 2, R = 2 * Math.hypot(caja[1] - caja[0], caja[3] - caja[2]) + 2 * Math.max(G.len(pat.rep.v1), G.len(pat.rep.v2));
    const D = CARAS.desplazamientos(pat, R + 2 * Math.hypot(cx, cy));
    const dentroC = (p, m) => p.x >= caja[0] - m && p.x <= caja[1] + m && p.y >= caja[2] - m && p.y <= caja[3] + m;
    const espejos = new Map(), centros = new Map();
    for (const d of D) for (const c of C) for (const o of ops) {
      const m = comp([1, 0, 0, 1, d.x, d.y], comp(c, o)), t = G.P(m[4], m[5]);
      if (det(m) > 0) {
        const a = Math.atan2(m[2], m[0]); if (Math.abs(Math.sin(a / 2)) < 1e-9) continue;
        // centro: (I − L) p = t
        const A = 1 - m[0], B = -m[1], Cc = -m[2], Dd = 1 - m[3], k = A * Dd - B * Cc, p = G.P((Dd * t.x - B * t.y) / k, (A * t.y - Cc * t.x) / k);
        if (!dentroC(p, 1e-6)) continue;
        const n = Math.round(2 * Math.PI / Math.min(Math.abs(a), 2 * Math.PI - Math.abs(a))), key = p.x.toFixed(5) + ',' + p.y.toFixed(5);
        if (!centros.has(key) || centros.get(key).n < n) centros.set(key, { p, n });
      } else {
        const fi = Math.atan2(m[2], m[0]) / 2, u = G.P(Math.cos(fi), Math.sin(fi)), nn = G.P(-u.y, u.x);
        if (Math.abs(G.dot(t, u)) > 1e-7) continue;                       // deslizamiento, no espejo
        const off = G.dot(t, nn) / 2, ang = ((fi / G.R) % 180 + 180) % 180, key = ang.toFixed(3) + '|' + off.toFixed(5);
        if (!espejos.has(key)) espejos.set(key, { p: G.mul(nn, off), u, ang });
      }
    }
    // Espejos recortados a la caja
    const lineas = [];
    for (const e of espejos.values()) {
      const r = recorta([G.P(caja[1], caja[2]), G.P(caja[1], caja[3]), G.P(caja[0], caja[3]), G.P(caja[0], caja[2])], G.add(e.p, G.mul(e.u, -R)), G.add(e.p, G.mul(e.u, R)));
      if (r) lineas.push({ a: r[0], b: r[1], ang: e.ang });
    }
    return { espejos: lineas, centros: [...centros.values()] };
  }
  return { de, simAuto, comp, det, giro, espejo, ID, inv, reflejadas, recorta, formacion, describe, simetrias, unidades };
})();
if (typeof module !== 'undefined') module.exports = MODULOS;
/* ===== 3.24 · La obra compuesta: geometría (también en node, para las pruebas) =====
   Todo en centímetros de la hoja, con la y hacia abajo. Las formas del corte son polígonos convexos
   (el tondo y el arco, con muchos lados), así que se recorta siempre igual: tramos, polígonos y marcos.
     OBRAF.circulo, octogono, arco      formas del corte
     OBRAF.rombo, triangulo             (3.25) rombo y triángulo equilátero
     OBRAF.hexagono, dodecagono, apuntado, herradura, estrella8   (3.26) más formas; la herradura y la estrella tienen entrantes:
                                        para ellas el recorte va por triángulos (partes) y los trozos se vuelven a unir
     OBRAF.segmentos, cortarTodos       (3.26) todos los tramos y todos los trozos que quedan dentro (con entrantes pueden ser varios)
     OBRAF.dentro, segmento, cortar     recortes contra un polígono convexo
     OBRAF.crecer                       el polígono con cada lado b cm hacia fuera (o hacia dentro, con b negativo)
     OBRAF.almenas                      remate de almenillas escalonadas (zócalo)
     OBRAF.lazo                         cenefa de cinta entrelazada (dos cintas que se cruzan por encima y por debajo)
     OBRAF.pauta                        renglones de la banda para rotular
     OBRAF.control                      medidas de control: ejes de centros y distancias entre centros alejados
     OBRAF.gris                         el gris de una claridad L* (0 a 100) */
const OBRAF = (function () {
  const P = (x, y) => ({ x, y });
  const area2 = F => F.reduce((s, p, i) => { const q = F[(i + 1) % F.length]; return s + p.x * q.y - q.x * p.y; }, 0);
  const area = F => Math.abs(area2(F)) / 2;
  const signo = F => area2(F) >= 0 ? 1 : -1;
  // Lo que un punto está por dentro de cada lado (positivo: dentro)
  const lado = (F, i, s, p) => { const a = F[i], b = F[(i + 1) % F.length]; return s * ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)); };
  function dentroC(p, F, e) { const s = signo(F); e = e || 0; for (let i = 0; i < F.length; i++) if (lado(F, i, s, p) < -e) return false; return true; }
  // 3.26 · Formas con entrantes: se parten en triángulos (orejas), que son convexos; se guardan en F.partes
  function convexa(F) { const s = signo(F); for (let i = 0; i < F.length; i++) { const a = F[i], b = F[(i + 1) % F.length], c = F[(i + 2) % F.length]; if (s * ((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x)) < -1e-9 * (Math.hypot(b.x - a.x, b.y - a.y) * Math.hypot(c.x - b.x, c.y - b.y) + 1e-12)) return false; } return true; }
  function partes(F) {
    if (F.partes !== undefined) return F.partes;
    if (convexa(F)) return (F.partes = null);
    const s = signo(F), v = F.slice(), T = [], cruz = (a, b, c) => s * ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
    let guarda = 0;
    while (v.length > 3 && guarda++ < 10000) {
      let hecho = false;
      for (let i = 0; i < v.length; i++) {
        const a = v[(i + v.length - 1) % v.length], b = v[i], c = v[(i + 1) % v.length];
        if (cruz(a, b, c) <= 1e-12) continue;
        if (v.some(q => q !== a && q !== b && q !== c && cruz(a, b, q) >= -1e-12 && cruz(b, c, q) >= -1e-12 && cruz(c, a, q) >= -1e-12)) continue;
        T.push(s > 0 ? [a, b, c] : [c, b, a]); v.splice(i, 1); hecho = true; break;
      }
      if (!hecho) break;
    }
    if (v.length === 3) T.push(s > 0 ? v : v.slice().reverse());
    T.forEach(t => { t.k = caja(t); });
    return (F.partes = T);
  }
  const cruzaCaja = (k, a, b) => !(Math.max(a.x, b.x) < k[0] - 1e-9 || Math.min(a.x, b.x) > k[2] + 1e-9 || Math.max(a.y, b.y) < k[1] - 1e-9 || Math.min(a.y, b.y) > k[3] + 1e-9);
  function dentro(p, F, e) { const T = partes(F); return T ? T.some(t => dentroC(p, t, e)) : dentroC(p, F, e); }
  // El tramo a-b dentro del polígono convexo (Cyrus-Beck); null si queda fuera
  function segmentoC(a, b, F) {
    const s = signo(F); let t0 = 0, t1 = 1;
    for (let i = 0; i < F.length; i++) {
      const fa = lado(F, i, s, a), df = lado(F, i, s, b) - fa;
      if (Math.abs(df) < 1e-12) { if (fa < -1e-9) return null; continue; }
      const t = -fa / df; if (df > 0) { if (t > t0) t0 = t; } else if (t < t1) t1 = t;
      if (t0 > t1 - 1e-9) return null;
    }
    return [P(a.x + (b.x - a.x) * t0, a.y + (b.y - a.y) * t0), P(a.x + (b.x - a.x) * t1, a.y + (b.y - a.y) * t1)];
  }
  // 3.26 · Todos los tramos de a-b dentro de la forma (con entrantes, puede haber varios); [] si queda fuera
  function segmentos(a, b, F) {
    const T = partes(F); if (!T) { const r = segmentoC(a, b, F); return r ? [r] : []; }
    const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1, tt = q => ((q.x - a.x) * dx + (q.y - a.y) * dy) / L, I = [];
    for (const t of T) { if (!cruzaCaja(t.k, a, b)) continue; const r = segmentoC(a, b, t); if (r) I.push([tt(r[0]), tt(r[1])]); }
    I.sort((u, v) => u[0] - v[0]); const J = [];
    for (const u of I) { const w = J[J.length - 1]; if (w && u[0] <= w[1] + 1e-9) w[1] = Math.max(w[1], u[1]); else J.push(u.slice()); }
    return J.filter(u => u[1] - u[0] > 1e-12).map(([t0, t1]) => [P(a.x + dx * t0, a.y + dy * t0), P(a.x + dx * t1, a.y + dy * t1)]);
  }
  // El tramo a-b dentro de la forma; con entrantes, el más largo (para quien solo espera uno)
  function segmento(a, b, F) { const S = segmentos(a, b, F); if (!S.length) return null; return S.reduce((m, q) => Math.hypot(q[1].x - q[0].x, q[1].y - q[0].y) > Math.hypot(m[1].x - m[0].x, m[1].y - m[0].y) ? q : m); }
  // Un polígono cualquiera recortado al convexo (Sutherland-Hodgman)
  function cortarC(v, F) {
    const s = signo(F);
    for (let i = 0; i < F.length && v.length; i++) {
      const o = [];
      v.forEach((a, k) => { const b = v[(k + 1) % v.length], da = lado(F, i, s, a), db = lado(F, i, s, b); if (da >= 0) o.push(a); if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); o.push(P(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)); } });
      v = o;
    }
    return v;
  }
  // 3.26 · Todos los trozos de un polígono dentro de la forma. Con entrantes: se recorta por cada triángulo y los trozos vecinos se vuelven a unir
  // (se quitan los lados que comparten dos trozos y se encadenan los que quedan)
  function cortarTodos(v, F) {
    const T = partes(F); if (!T) { const r = cortarC(v, F); return r.length >= 3 ? [r] : []; }
    const kv = caja(v), frag = [];
    for (const t of T) { if (kv[2] < t.k[0] - 1e-9 || kv[0] > t.k[2] + 1e-9 || kv[3] < t.k[1] - 1e-9 || kv[1] > t.k[3] + 1e-9) continue; const r = cortarC(v, t); if (r.length >= 3 && area(r) > 1e-12) frag.push(signo(r) > 0 ? r : r.slice().reverse()); }
    if (frag.length < 2) return frag;
    const K = p => Math.round(p.x * 1e5) + ',' + Math.round(p.y * 1e5), lados = new Map();
    for (const f of frag) f.forEach((p, i) => { const q = f[(i + 1) % f.length], ka = K(p), kb = K(q); if (ka === kb) return; const inv = kb + '>' + ka; if (lados.has(inv)) lados.delete(inv); else lados.set(ka + '>' + kb, [p, q, ka, kb]); });
    const sale = new Map(); for (const e of lados.values()) { if (!sale.has(e[2])) sale.set(e[2], []); sale.get(e[2]).push(e); }
    const usados = new Set(), lazos = [];
    for (const e0 of lados.values()) {
      if (usados.has(e0)) continue; const L = []; let e = e0, n = 0;
      while (e && !usados.has(e) && n++ < 100000) { usados.add(e); L.push(e[0]); e = (sale.get(e[3]) || []).find(q => !usados.has(q)); }
      if (L.length >= 3) lazos.push(L);
    }
    const tot = frag.reduce((s, f) => s + area(f), 0), unido = lazos.reduce((s, f) => s + area(f), 0);
    return Math.abs(tot - unido) < 1e-6 * Math.max(1, tot) ? lazos : frag;   // si no se pudieron unir bien, los trozos tal cual
  }
  // Un polígono recortado a la forma; con entrantes, el trozo mayor (para quien solo espera uno)
  function cortar(v, F) { if (!partes(F)) return cortarC(v, F); const L = cortarTodos(v, F); return L.length ? L.reduce((m, q) => area(q) > area(m) ? q : m) : []; }
  // Cada lado, b cm hacia fuera; los vértices nuevos, donde se cortan los lados vecinos
  function crecer(F, b) {
    const s = signo(F), n = F.length, L = F.map((a, i) => { const q = F[(i + 1) % n], ex = q.x - a.x, ey = q.y - a.y, l = Math.hypot(ex, ey) || 1; return { p: P(a.x + s * ey / l * b, a.y - s * ex / l * b), ex, ey }; });
    return F.map((_, i) => {
      const A = L[(i + n - 1) % n], B = L[i], d = A.ex * B.ey - A.ey * B.ex;
      if (Math.abs(d) < 1e-9) return B.p;
      const t = ((B.p.x - A.p.x) * B.ey - (B.p.y - A.p.y) * B.ex) / d; return P(A.p.x + A.ex * t, A.p.y + A.ey * t);
    });
  }
  const OBRAF_caja2 = (p, q) => [Math.min(p.x, q.x) - 1e-6, Math.min(p.y, q.y) - 1e-6, Math.max(p.x, q.x) + 1e-6, Math.max(p.y, q.y) + 1e-6];
  const caja = F => [Math.min(...F.map(p => p.x)), Math.min(...F.map(p => p.y)), Math.max(...F.map(p => p.x)), Math.max(...F.map(p => p.y))];
  // Si el tramo va por un lado del polígono (para no dibujar dos veces el borde)
  function enLado(a, b, F) { const s = signo(F), cx = partes(F) ? 1 : 0; for (let i = 0; i < F.length; i++) if ((!cx || (cruzaCaja(OBRAF_caja2(F[i], F[(i + 1) % F.length]), a, a) && cruzaCaja(OBRAF_caja2(F[i], F[(i + 1) % F.length]), b, b))) && Math.abs(lado(F, i, s, a)) < 1e-5 * Math.hypot(F[(i + 1) % F.length].x - F[i].x, F[(i + 1) % F.length].y - F[i].y) + 1e-9 && Math.abs(lado(F, i, s, b)) < 1e-5 * Math.hypot(F[(i + 1) % F.length].x - F[i].x, F[(i + 1) % F.length].y - F[i].y) + 1e-9) return true; return false; }

  // ---- Formas del corte
  const N_ARCO = 96;
  const circulo = (cx, cy, r) => Array.from({ length: N_ARCO }, (_, k) => P(cx + r * Math.cos(2 * Math.PI * k / N_ARCO), cy + r * Math.sin(2 * Math.PI * k / N_ARCO)));
  // Octógono regular con dos lados horizontales y dos verticales; a: del centro a un lado
  function octogono(cx, cy, a) { const t = a * Math.tan(Math.PI / 8); return [[a, -t], [a, t], [t, a], [-t, a], [-a, t], [-a, -t], [-t, -a], [t, -a]].map(([x, y]) => P(cx + x, cy + y)); }
  // Arco de medio punto: un rectángulo rematado por media circunferencia. (cx, cy): centro de su caja; hw: medio ancho; hh: media altura
  function arco(cx, cy, hw, hh) {
    const ys = cy - hh + hw, F = [P(cx - hw, cy + hh), P(cx + hw, cy + hh)];
    for (let k = 0; k <= N_ARCO / 2; k++) { const a = Math.PI * k / (N_ARCO / 2); F.push(P(cx + hw * Math.cos(a), ys - hw * Math.sin(a))); }
    return F;
  }

  // 3.25 · Rombo con los vértices en el centro de cada lado de su caja (en una caja cuadrada, un cuadrado de pie sobre un vértice)
  const rombo = (cx, cy, hw, hh) => [P(cx, cy - hh), P(cx + hw, cy), P(cx, cy + hh), P(cx - hw, cy)];
  // 3.25 · Triángulo con la punta arriba y la base abajo; (cx, cy): centro de su caja. Equilátero si hh = hw · √3 / 2
  const triangulo = (cx, cy, hw, hh) => [P(cx, cy - hh), P(cx + hw, cy + hh), P(cx - hw, cy + hh)];

  // 3.26 · Hexágono con la punta arriba y dos lados verticales; r: del centro a una punta (medio ancho: r · √3 / 2)
  const hexagono = (cx, cy, r) => Array.from({ length: 6 }, (_, k) => P(cx + r * Math.cos(Math.PI / 2 + k * Math.PI / 3), cy - r * Math.sin(Math.PI / 2 + k * Math.PI / 3)));
  // 3.26 · Dodecágono con dos lados horizontales y dos verticales; a: del centro a un lado
  const dodecagono = (cx, cy, a) => { const r = a / Math.cos(Math.PI / 12); return Array.from({ length: 12 }, (_, k) => P(cx + r * Math.cos(Math.PI / 12 + k * Math.PI / 6), cy + r * Math.sin(Math.PI / 12 + k * Math.PI / 6))); };
  // 3.26 · Arco apuntado equilátero: dos arcos de radio igual a la luz, con centro en los arranques; debajo, la parte recta.
  // (cx, cy): centro de su caja; hw: medio ancho; hh: media altura. La flecha del arco es hw · √3
  function apuntado(cx, cy, hw, hh) {
    const ys = cy - hh + hw * Math.sqrt(3), n = N_ARCO / 4, F = [P(cx - hw, cy + hh), P(cx + hw, cy + hh)];
    for (let k = 0; k <= n; k++) { const a = Math.PI / 3 * k / n; F.push(P(cx - hw + 2 * hw * Math.cos(a), ys - 2 * hw * Math.sin(a))); }   // el de la derecha: centro en el arranque izquierdo
    for (let k = n - 1; k >= 0; k--) { const a = Math.PI / 3 * k / n; F.push(P(cx + hw - 2 * hw * Math.cos(a), ys - 2 * hw * Math.sin(a))); }
    return F;
  }
  // 3.26 · Arco de herradura (cordobés): la circunferencia sigue bajo su centro hasta medio radio por debajo (30°: el paso entre las jambas es r · √3)
  // y bajan las jambas, rectas, hasta abajo. (cx, cy): centro de su caja; r = hw; hh: media altura. Tiene entrantes donde el arco llega a las jambas
  const HERR = Math.PI / 6;
  function herradura(cx, cy, r, hh) {
    const yc = cy - hh + r, w = r * Math.cos(HERR), yb = yc + r * Math.sin(HERR), n = N_ARCO, F = [P(cx - w, cy + hh), P(cx + w, cy + hh), P(cx + w, yb)];
    for (let k = 1; k < n; k++) { const a = -HERR + (Math.PI + 2 * HERR) * k / n; F.push(P(cx + r * Math.cos(a), yc - r * Math.sin(a))); }
    F.push(P(cx - w, yb));
    return F;
  }
  // 3.26 · Estrella de ocho: dos cuadrados cruzados, con una punta arriba; R: del centro a una punta
  function estrella8(cx, cy, R) {
    const ri = R * Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8), F = [];
    for (let k = 0; k < 16; k++) { const a = Math.PI / 2 + k * Math.PI / 8, r = k % 2 ? ri : R; F.push(P(cx + r * Math.cos(a), cy - r * Math.sin(a))); }
    return F;
  }

  // ---- Remate de almenillas (zócalo): almenas escalonadas de tres escalones (5, 3 y 1 cuadros de ancho) sobre la línea y = oy,
  // entre x = ox y x = ex. Las oscuras miran hacia arriba; entre ellas quedan, del color del papel, las mismas almenas del revés.
  function almenas(ox, ex, oy) {
    const L = ex - ox, k = Math.max(1, Math.round(L / 3)), s = L / (6 * k), rellenos = [], lineas = [];
    for (let i = 0; i < k; i++) {
      const c = ox + (i + 0.5) * 6 * s;
      const v = [[-2.5, 0], [-2.5, 1], [-1.5, 1], [-1.5, 2], [-0.5, 2], [-0.5, 3], [0.5, 3], [0.5, 2], [1.5, 2], [1.5, 1], [2.5, 1], [2.5, 0]].map(([x, y]) => [c + x * s, oy - y * s]);
      rellenos.push({ v, c: 'o' });
      for (let j = 0; j + 1 < v.length; j++) lineas.push([v[j][0], v[j][1], v[j + 1][0], v[j + 1][1]]);
    }
    lineas.push([ox, oy, ex, oy], [ox, oy - 3 * s, ex, oy - 3 * s], [ox, oy - 3 * s, ox, oy], [ex, oy - 3 * s, ex, oy]);
    return { rellenos, lineas, alto: 3 * s, s, k };
  }
  const altoAlmenas = L => 3 * L / (6 * Math.max(1, Math.round(L / 3)));

  // ---- Cinta entrelazada alrededor del rectángulo [x0, y0, x1, y1], en una banda de d cm: en cada lado, dos cintas en zigzag
  // que se cruzan, una vez por encima y otra por debajo; en las esquinas, un cuadro con un rombo.
  function lazo(x0, y0, x1, y1, d) {
    const rellenos = [], lineas = [], a = 0.3 * d, A = d - 2 * a, t = 0.2 * d;
    function tramo(L, m) {
      const k = Math.max(1, Math.round(L / (0.5 * d))), h = L / k, s = A / h, v = t / 2 * Math.sqrt(1 + s * s);
      const z = (S, i) => (i % 2 === 0) === (S === 0) ? a : d - a;   // la cinta 0 empieza abajo (junto al mosaico); la 1, arriba
      rellenos.push({ v: [m(0, 0), m(L, 0), m(L, d), m(0, d)], c: 'o' });
      for (const S of [0, 1]) {
        const arr = [], aba = []; for (let i = 0; i <= k; i++) { arr.push(m(i * h, z(S, i) + v)); aba.push(m(i * h, z(S, i) - v)); }
        rellenos.push({ v: [...arr, ...aba.reverse()], c: 'c' });
        for (let i = 0; i < k; i++) {
          const u0 = i * h, u1 = u0 + h, za = z(S, i), zb = z(S, i + 1), c = u0 + h / 2, r = 2 * (zb - za) / h, debajo = (i % 2 === 0) === (S === 1);
          for (const e of [v, -v]) {
            const y = u => za + (zb - za) * (u - u0) / h + e, tr = (p, q) => { if (q - p > 1e-9) { const A1 = m(p, y(p)), B1 = m(q, y(q)); lineas.push([A1[0], A1[1], B1[0], B1[1]]); } };
            if (!debajo) { tr(u0, u1); continue; }
            const g = [(-v - e) / r, (v - e) / r].sort((p, q) => p - q); tr(u0, c + g[0]); tr(c + g[1], u1);
          }
        }
      }
      return { k, h, v };
    }
    const T = tramo(x1 - x0, (u, w) => [x0 + u, y0 - w]); tramo(x1 - x0, (u, w) => [x0 + u, y1 + w]);
    tramo(y1 - y0, (u, w) => [x0 - w, y0 + u]); tramo(y1 - y0, (u, w) => [x1 + w, y0 + u]);
    const ox = x0 - d, oy = y0 - d, ex = x1 + d, ey = y1 + d, e = 0.2 * d;
    for (const [qx, qy] of [[ox, oy], [x1, oy], [ox, y1], [x1, y1]]) {
      rellenos.push({ v: [[qx, qy], [qx + d, qy], [qx + d, qy + d], [qx, qy + d]], c: 'c' });
      const R = [[qx + d / 2, qy + e], [qx + d - e, qy + d / 2], [qx + d / 2, qy + d - e], [qx + e, qy + d / 2]];
      rellenos.push({ v: R, c: 'o' }); R.forEach((p, i) => { const q = R[(i + 1) % 4]; lineas.push([p[0], p[1], q[0], q[1]]); });
    }
    const rect = (p, q, r, w) => [[p, q, r, q], [r, q, r, w], [r, w, p, w], [p, w, p, q]];
    lineas.push(...rect(x0, y0, x1, y1), ...rect(ox, oy, ex, ey), [x0, oy, x0, y0], [x1, oy, x1, y0], [x0, y1, x0, ey], [x1, y1, x1, ey], [ox, y0, x0, y0], [x1, y0, ex, y0], [ox, y1, x0, y1], [x1, y1, ex, y1]);
    return { rellenos, lineas, fuera: [ox, oy, ex, ey], cruces: T.k };
  }

  // ---- Banda para rotular: la caja [x0, y0, x1, y1] y sus renglones. «inglesa»: ascendentes, ojo y descendentes en 3 : 2 : 3,
  // con líneas de inclinación de 55° cada centímetro; «recta»: tres partes iguales, sin inclinación.
  function pauta(x0, y0, x1, y1, tipo) {
    const h = y1 - y0, m = Math.min(0.4, h * 0.12), u = h - 2 * m, ing = tipo !== 'recta', lineas = [];
    const asc = y0 + m, ojo = asc + u * (ing ? 3 / 8 : 1 / 3), base = asc + u * (ing ? 5 / 8 : 2 / 3), des = y1 - m, mx = Math.min(0.5, (x1 - x0) * 0.05);
    for (const y of [asc, ojo, base, des]) lineas.push([x0 + mx, y, x1 - mx, y]);
    if (ing) { const dx = u / Math.tan(55 * Math.PI / 180); for (let x = x0 + mx; x + dx <= x1 - mx + 1e-9; x += 1) lineas.push([x, des, x + dx, asc]); }
    return { lineas, asc, ojo, base, des, altoOjo: base - ojo, inclinacion: ing ? 55 : 90 };
  }

  // ---- Medidas de control. caja: [x0, y0, x1, y1] del mosaico; (ox, oy): dónde cae en la hoja el centro de una pieza;
  // (px, py): de un centro al siguiente igual, a lo ancho y a lo alto. Da los ejes de centros medidos desde la esquina de arriba
  // a la izquierda del mosaico (siempre desde el mismo origen, para no acumular error) y las distancias entre los centros más alejados.
  function control([x0, y0, x1, y1], ox, oy, px, py) {
    const eje = (o, p, a, b) => { const L = []; if (!(p > 1e-6)) return L; for (let i = Math.ceil((a - o) / p - 1e-6); o + i * p <= b + 1e-6; i++) L.push(o + i * p); return L; };
    const X = eje(ox, px, x0, x1), Y = eje(oy, py, y0, y1), w = x1 - x0, h = y1 - y0, r = { diagonal: Math.hypot(w, h), ancho: w, alto: h, cols: X.map(x => x - x0), filas: Y.map(y => y - y0), puntos: null };
    if (X.length >= 2 && Y.length >= 2) {
      const xa = X[0], xb = X[X.length - 1], ya = Y[0], yb = Y[Y.length - 1];
      r.puntos = { A: [xa, ya], B: [xb, ya], C: [xb, yb], D: [xa, yb] }; r.AB = xb - xa; r.AD = yb - ya; r.AC = Math.hypot(xb - xa, yb - ya);
    }
    // Tolerancia: 1 mm hasta medio metro de diagonal; 2 mm en hojas mayores
    r.tolerancia = r.diagonal > 50 ? 0.2 : 0.1;
    return r;
  }

  // El gris que tiene la claridad L* (0 a 100)
  function gris(L) {
    L = Math.max(0, Math.min(100, L)); const Y = L > 8 ? Math.pow((L + 16) / 116, 3) : L / 903.3, c = Y <= 0.0031308 ? 12.92 * Y : 1.055 * Math.pow(Y, 1 / 2.4) - 0.055;
    const h = Math.max(0, Math.min(255, Math.round(c * 255))).toString(16).padStart(2, '0'); return '#' + h + h + h;
  }
  return { P, area, dentro, segmento, segmentos, cortar, cortarTodos, convexa, partes, hexagono, dodecagono, apuntado, herradura, HERR, estrella8, crecer, caja, enLado, circulo, octogono, arco, rombo, triangulo, almenas, altoAlmenas, lazo, pauta, control, gris };
})();
if (typeof module !== 'undefined') module.exports = OBRAF;
/* ===== Recortar el mosaico por rosetas (Rosetas · © 2026 Carlos Moreno Otto) =====
   En lugar de piezas enteras en filas, se eligen rosetas en rombo y se dibujan solo las figuras que las rodean,
   como en los cuadros que recortan el mosaico por su contorno.
   - Centro de una roseta: el de la figura con más lados (la estrella central); si hay varias, la mayor.
     Si la figura con más lados no es la roseta (en Málaga, el hueco entre las U), el patrón dice cuántos lados tiene: pat.roseta.
   - Lados del rombo: las dos distancias más cortas entre rosetas (no paralelas; iguales si se puede).
   - Entra cada figura cuyo centro está a menos de media distancia entre rosetas de una roseta elegida,
     o dentro del contorno que forman los centros elegidos (así se llena lo de en medio).
   - Si así las rosetas solo se tocan por un punto (Málaga), también las figuras que hay entre dos rosetas.
   - «Una vuelta más»: también las figuras que tocan por un lado a las de dentro.
   RECORTE.calcular(pat, a, b, vuelta) → { lista: [{ i, d, v, c }], centros, caja: [x0, x1, y0, y1] }
   (i: índice en CARAS.calcular(pat).caras; d: desplazamiento de esa copia; v: vértices ya desplazados). */
const RECORTE = (function () {
  const G = GEO, cache = {};
  const k5 = p => p.x.toFixed(5) + ',' + p.y.toFixed(5);
  const lado = (p, q) => { const a = k5(p), b = k5(q); return a < b ? a + '|' + b : b + '|' + a; };
  // Red de rosetas del patrón: un centro, los dos lados del rombo y la distancia más corta entre rosetas
  function red(pat) {
    if (cache['r' + pat.id]) return cache['r' + pat.id];
    const { caras } = CARAS.calcular(pat), max = pat.roseta || Math.max(...caras.map(c => c.lados));   // pat.roseta: lados de la roseta si no es la figura con más lados (Málaga)
    const est = caras.filter(c => c.lados === max), Amax = Math.max(...est.map(c => c.A)), ce = est.filter(c => c.A > Amax * 0.999);
    const L = Math.max(G.len(pat.rep.v1), G.len(pat.rep.v2)), cen = [];
    for (const d of CARAS.desplazamientos(pat, 4 * L + 2)) ce.forEach(c => cen.push(G.add(c.c, d)));
    const c0 = cen.reduce((p, q) => G.len(p) < G.len(q) - 1e-9 ? p : q);
    const vec = cen.map(c => G.sub(c, c0)).filter(v => G.len(v) > 1e-6).sort((p, q) => G.len(p) - G.len(q) || q.y - p.y);
    // Hacia arriba (o a la derecha): primero el más corto; el otro lado, igual de largo si lo hay (rombo), si no el siguiente
    const arriba = vec.filter(v => v.y > 1e-6 || (Math.abs(v.y) < 1e-6 && v.x > 0));
    const a = arriba[0], noPar = arriba.filter(v => Math.abs(G.crs(a, v)) > 1e-6);
    let b = noPar.find(v => Math.abs(G.len(v) - G.len(a)) < 1e-6) || noPar[0];
    // a, a la izquierda; b, a la derecha (o a como el más vertical)
    const r = G.crs(a, b) < 0 ? { c0, a, b, min: G.len(vec[0]) } : { c0, a: b, b: a, min: G.len(vec[0]) };
    return (cache['r' + pat.id] = r);
  }
  // Contorno convexo de unos puntos (en sentido contrario a las agujas del reloj)
  function casco(P) {
    const p = [...P].sort((u, v) => u.x - v.x || u.y - v.y); if (p.length < 3) return p;
    const cr = (o, a, b) => G.crs(G.sub(a, o), G.sub(b, o)), lo = [], hi = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 1e-9) lo.pop(); lo.push(q); }
    for (const q of p.reverse()) { while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 1e-9) hi.pop(); hi.push(q); }
    return lo.slice(0, -1).concat(hi.slice(0, -1));
  }
  function calcular(pat, na, nb, vuelta) {
    na = Math.max(1, Math.round(na) || 1); nb = Math.max(1, Math.round(nb) || 1);
    const k = [pat.id, na, nb, vuelta ? 1 : 0].join('|'); if (cache[k]) return cache[k];
    const { caras } = CARAS.calcular(pat), R = red(pat), rho = R.min / 2 + 1e-6;
    // Rombo centrado lo más posible en el centro del dibujo
    const ini = G.sub(R.c0, G.add(G.mul(R.a, Math.floor((na - 1) / 2)), G.mul(R.b, Math.floor((nb - 1) / 2))));
    const centros = []; for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) centros.push(G.add(ini, G.add(G.mul(R.a, i), G.mul(R.b, j))));
    const H = casco(centros), enCasco = q => H.length >= 3 && H.every((p, i) => G.crs(G.sub(H[(i + 1) % H.length], p), G.sub(q, p)) >= -1e-9);
    const lejos = Math.max(...centros.map(c => G.len(c))) + 2 * R.min + 2 * Math.max(G.len(pat.rep.v1), G.len(pat.rep.v2));
    const todas = []; for (const d of CARAS.desplazamientos(pat, lejos)) caras.forEach((c, i) => todas.push({ i, d, v: c.v.map(p => G.add(p, d)), c: G.add(c.c, d) }));
    let lista = todas.filter(t => enCasco(t.c) || centros.some(s => G.dist(s, t.c) <= rho));
    if (!unido(lista)) lista = rellenar(lista, todas, centros);
    if (vuelta) {
      const L = new Set(); lista.forEach(t => t.v.forEach((p, i) => L.add(lado(p, t.v[(i + 1) % t.v.length]))));
      const ya = new Set(lista);
      lista = todas.filter(t => ya.has(t) || t.v.some((p, i) => L.has(lado(p, t.v[(i + 1) % t.v.length]))));
    }
    const xs = lista.flatMap(t => t.v.map(p => p.x)), ys = lista.flatMap(t => t.v.map(p => p.y));
    const res = { lista, centros, caja: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] };
    return (cache[k] = res);
  }
  // 3.14 · Otras formas recortadas por las figuras: medallón (círculo) y hexágono, con n vueltas de rosetas alrededor de la del centro.
  // El hexágono solo en redes hexagonales (las rosetas a 60°). La cenefa es el rombo de n × 1 (una fila de rosetas).
  const hexagonal = pat => { const R = red(pat), ang = Math.abs(Math.atan2(G.crs(R.a, R.b), G.dot(R.a, R.b))) * 180 / Math.PI; return Math.abs(G.len(R.a) - G.len(R.b)) < 1e-6 * G.len(R.a) && (Math.abs(ang - 60) < 0.5 || Math.abs(ang - 120) < 0.5); };
  function forma(pat, tipo, n, vuelta) {
    if (tipo === 'cenefa') return calcular(pat, n, 1, vuelta);
    if (tipo === 'rombo') return null;
    n = Math.max(1, Math.round(n) || 1);
    const k = [pat.id, tipo, n, vuelta ? 1 : 0].join('|'); if (cache[k]) return cache[k];
    const { caras } = CARAS.calcular(pat), R = red(pat), rho = R.min / 2 + 1e-6, c0 = R.c0;
    let dentro;
    if (tipo === 'hexagono') {
      const a0 = Math.atan2(R.a.y, R.a.x), r = (n - 1) * R.min + rho / Math.cos(Math.PI / 6), h = r * Math.cos(Math.PI / 6);
      const U = [0, 1, 2].map(j => G.P(Math.cos(a0 + Math.PI / 6 + j * Math.PI / 3), Math.sin(a0 + Math.PI / 6 + j * Math.PI / 3)));
      dentro = q => U.every(u => Math.abs(G.dot(G.sub(q, c0), u)) <= h + 1e-9);
    } else { const r = (n - 1) * R.min + rho; dentro = q => G.dist(q, c0) <= r + 1e-9; }
    const centros = [], m = n + 1; for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) { const c = G.add(c0, G.add(G.mul(R.a, i), G.mul(R.b, j))); if (dentro(c)) centros.push(c); }
    const lejos = G.len(c0) + (n + 2) * R.min + 2 * Math.max(G.len(pat.rep.v1), G.len(pat.rep.v2));
    const todas = []; for (const d of CARAS.desplazamientos(pat, lejos)) caras.forEach((c, i) => todas.push({ i, d, v: c.v.map(p => G.add(p, d)), c: G.add(c.c, d) }));
    let lista = todas.filter(t => dentro(t.c) || centros.some(s => G.dist(s, t.c) <= rho));
    if (!unido(lista)) lista = rellenar(lista, todas, centros);
    if (vuelta) { const L = new Set(); lista.forEach(t => ladosDe(t).forEach(x => L.add(x))); const ya = new Set(lista); lista = todas.filter(t => ya.has(t) || ladosDe(t).some(x => L.has(x))); }
    const xs = lista.flatMap(t => t.v.map(p => p.x)), ys = lista.flatMap(t => t.v.map(p => p.y));
    return (cache[k] = { lista, centros, caja: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] });
  }
  // Lados de cada figura (claves) y figuras vecinas por un lado
  const ladosDe = t => t.v.map((p, i) => lado(p, t.v[(i + 1) % t.v.length]));
  function unido(lista) {
    const por = new Map(); lista.forEach((t, i) => ladosDe(t).forEach(k => (por.get(k) || por.set(k, []).get(k)).push(i)));
    const adj = lista.map(() => []); for (const l of por.values()) if (l.length === 2) { adj[l[0]].push(l[1]); adj[l[1]].push(l[0]); }
    const vis = new Set([0]), cola = [0]; while (cola.length) for (const j of adj[cola.pop()]) if (!vis.has(j)) { vis.add(j); cola.push(j); }
    return vis.size === lista.length;
  }
  // Si las rosetas solo se tocan por un punto (Málaga: estrella con su marco), se añaden las figuras que hay entre dos
  // rosetas (tocan por un lado a figuras de dos rosetas distintas) y después las que quedan rodeadas por completo.
  function rellenar(lista, todas, centros) {
    const ros = t => centros.reduce((m, c, i) => G.dist(c, t.c) < G.dist(centros[m], t.c) ? i : m, 0);
    const de = new Map(); lista.forEach(t => ladosDe(t).forEach(k => (de.get(k) || de.set(k, new Set()).get(k)).add(ros(t))));
    const ya = new Set(lista);
    const entre = todas.filter(t => !ya.has(t) && new Set(ladosDe(t).flatMap(k => [...(de.get(k) || [])])).size >= 2);
    entre.forEach(t => ya.add(t));
    const L = new Set(); ya.forEach(t => ladosDe(t).forEach(k => L.add(k)));
    const rodeadas = todas.filter(t => !ya.has(t) && ladosDe(t).every(k => L.has(k)));
    return [...lista, ...entre, ...rodeadas];
  }
  // Lados del contorno: los que solo tiene una figura de dentro (para las pruebas y para el borde)
  function contorno(res) {
    const n = new Map(); res.lista.forEach(t => t.v.forEach((p, i) => { const k = lado(p, t.v[(i + 1) % t.v.length]); n.set(k, (n.get(k) || 0) + 1); }));
    return [...n].filter(([, c]) => c === 1).map(([k]) => k);
  }
  return { red, calcular, contorno, lado, forma, hexagonal };
})();
if (typeof module !== 'undefined') module.exports = RECORTE;
/* ===== 3.14 · Familias de estrellas, la red de cada patrón y por qué va así =====
   FAMILIAS.de(pat) → { clave, nombre, corto, red, orden, porque }
   - clave: 'f8' (estrellas de 4, 8 y 16, red cuadrada), 'f6' (de 6 y 12, red hexagonal), 'f10' (de 5 y 10), 'otras'
   - orden: el mayor orden de giro del patrón (4 en la red cuadrada, 6 o 3 en la hexagonal, 2 o ninguno en las demás)
   Se calcula con las simetrías del motor (MODULOS.simetrias); los rosetones sueltos, por la división de la circunferencia.
   FAMILIAS.division(n) → { exacta, texto }: si la circunferencia se divide en n partes de forma exacta con compás y regla. */
const FAMILIAS = (function () {
  const G = typeof GEO !== 'undefined' ? GEO : typeof require !== 'undefined' ? require('../dibujo/geometria.js') : null;
  const cache = {};
  const NOMBRES = {
    f8: ['Estrellas de 4, 8 y 16', 'red cuadrada'],
    f6: ['Estrellas de 6 y 12', 'red hexagonal'],
    f10: ['Estrellas de 5 y 10', 'sin red propia'],
    otras: ['Otras redes', 'red rectangular o en rombo']
  };
  const PORQUE = {
    f8: 'La red cuadrada vuelve a coincidir consigo misma al girarla un cuarto de vuelta (90°). Una estrella de 8 tiene una punta cada 45°, la mitad de 90°: sus puntas caen sobre los lados y las diagonales de la cuadrícula, y encaja con sus vecinas en las cuatro direcciones rectas y en las cuatro diagonales. Como 8 es múltiplo de 4, el giro de un cuarto de vuelta de la red también es un giro de la estrella. La estrella conserva ella sola sus 8 puntas iguales; lo que la red limita es el mosaico entero, que solo repite el giro de un cuarto de vuelta. Los huecos que quedan entre ellas dan las cruces y los octógonos tan típicos del Alcázar.',
    f6: 'La red hexagonal (o triangular) vuelve a coincidir consigo misma al girarla un sexto de vuelta (60°): cada nudo tiene seis vecinos a la misma distancia. La estrella de 6 apunta a esos seis vecinos; la de 12, que es el doble, añade una punta entre cada dos. Las filas van desplazadas medio paso, y por eso el dibujo parece ir «en diagonal». Como 12 es múltiplo de 6, el giro de un sexto de vuelta de la red también es un giro de la estrella, que conserva ella sola sus 12 puntas iguales; lo que la red limita es el mosaico entero. Las estrellas de 9 puntas, que son múltiplo de 3 pero no de 6, solo repiten el giro de un tercio de vuelta.',
    f10: 'Una red que llena el plano solo admite giros de media vuelta, un tercio, un cuarto o un sexto (de orden 2, 3, 4 o 6): es la «restricción cristalográfica». Una estrella de n puntas solo cabe en una red si n es múltiplo de alguno de esos órdenes. El 10 solo es múltiplo de 2, y el 5 y el 7 no lo son de ninguno. Por eso las estrellas de 10 solo repiten el giro de media vuelta: se combinan con otras figuras o se colocan en celdas rectangulares o en rombo, y la estrella se adapta un poco; las de 5 y las de 7 no tienen red propia.',
    otras: 'Este patrón se repite en una red rectangular o en rombo: al girarlo, solo vuelve a coincidir con media vuelta (o con ninguna). Lo que manda aquí son las filas y columnas, no un giro de la estrella.'
  };
  // 3.17: los alicatados no siempre tienen estrellas ni rosetas: textos propios
  const PORQUE_ALIC = {
    f8: 'La red cuadrada vuelve a coincidir consigo misma al girarla un cuarto de vuelta (90°). Por eso este alicatado se repite en filas y columnas iguales, y sus piezas se ordenan alrededor de centros de giro de cuarto de vuelta: cuadrados, cruces u octógonos, y estrellas de 8 cuando las hay.',
    f6: 'La red hexagonal (o triangular) vuelve a coincidir consigo misma al girarla un sexto de vuelta (60°): las filas van desplazadas medio paso. Las piezas se ordenan alrededor de centros de giro de tercio o de sexto de vuelta: triángulos y hexágonos, y estrellas de 6 o de 12 cuando las hay.',
    f10: 'Una red que llena el plano solo admite giros de media vuelta, un tercio, un cuarto o un sexto (de orden 2, 3, 4 o 6): es la «restricción cristalográfica». Las figuras de 5 o de 10 se combinan con otras piezas para poder repetirse.',
    otras: 'Este alicatado se repite en una red rectangular o en rombo: al girarlo, solo vuelve a coincidir con media vuelta (o con ninguna). Lo que manda aquí son las filas y las columnas, no un giro.'
  };
  // En inglés, para la portada de Mosaicos
  const NOMBRES_EN = { f8: ['Stars of 4, 8 and 16', 'square grid'], f6: ['Stars of 6 and 12', 'hexagonal grid'], f10: ['Stars of 5 and 10', 'no grid of their own'], otras: ['Other grids', 'rectangular or rhombic grid'] };
  const PORQUE_EN = {
    f8: 'A square grid matches itself when turned a quarter turn (90°). An 8-pointed star has a point every 45°, half of 90°: its points fall on the sides and diagonals of the grid, and it fits its neighbours in the four straight and the four diagonal directions. Since 8 is a multiple of 4, the quarter turn of the grid is also a turn of the star. The star keeps its 8 equal points on its own; what the grid limits is the whole tiling, which only repeats the quarter turn. The gaps between them give the crosses and octagons so typical of the Alcázar.',
    f6: 'A hexagonal (or triangular) grid matches itself when turned a sixth of a turn (60°): every node has six neighbours at the same distance. The 6-pointed star points at them; the 12-pointed one, twice as many, adds a point between each two. Rows are shifted by half a step, which is why the design seems to run diagonally. Since 12 is a multiple of 6, the sixth of a turn of the grid is also a turn of the star, which keeps its 12 equal points on its own; what the grid limits is the whole tiling. Stars with 9 points, which are a multiple of 3 but not of 6, only repeat the third of a turn.',
    f10: 'A grid that fills the plane only allows half, third, quarter or sixth turns (of order 2, 3, 4 or 6): the “crystallographic restriction”. An n-pointed star only fits a grid if n is a multiple of one of those orders. 10 is only a multiple of 2, and 5 and 7 are a multiple of none of them. So 10-pointed stars only repeat the half turn: they are combined with other shapes or placed in rectangular or rhombic cells, and the star adapts a little; those with 5 or 7 points have no grid of their own.',
    otras: 'This pattern repeats on a rectangular or rhombic grid: when turned, it only matches itself with a half turn (or not at all). Rows and columns rule here, not the turn of a star.'
  };
  const textos = en => ({ nombres: en ? NOMBRES_EN : NOMBRES, porque: en ? PORQUE_EN : PORQUE });
  // Mayor orden de giro dentro de una celda alrededor del centro
  function orden(pat) {
    if (!pat.rep || typeof MODULOS === 'undefined') return 0;
    const L = Math.max(G.len(pat.rep.v1), G.len(pat.rep.v2)) * 0.6;
    try { const S = MODULOS.simetrias(pat, [-L, L, -L, L]); return S.centros.reduce((m, c) => Math.max(m, c.n), 0); } catch (e) { return 0; }
  }
  // Tipo de red de las rosetas: cuadrada, hexagonal o rectangular / en rombo
  function tipoRed(pat) {
    if (!pat.rep) return 'suelto';
    try {
      const R = RECORTE.red(pat), la = G.len(R.a), lb = G.len(R.b), c = G.dot(R.a, R.b) / (la * lb);
      if (Math.abs(la - lb) < 1e-6 * la && Math.abs(c) < 1e-6) return 'cuadrada';
      if (RECORTE.hexagonal(pat)) return 'hexagonal';
    } catch (e) { }
    return 'otra';
  }
  const RED_TXT = { cuadrada: 'red cuadrada', hexagonal: 'red hexagonal', otra: 'red rectangular o en rombo', suelto: 'rosetón suelto' };
  function de(pat) {
    if (cache[pat.id]) return cache[pat.id];
    const div = +pat.div || 0, o = orden(pat), tr = tipoRed(pat);
    // La familia, por las puntas de la estrella (la división de la circunferencia); sin ella (alicatados), por el giro mayor
    let clave;
    if (div) clave = div % 5 === 0 ? 'f10' : div === 4 || div % 8 === 0 ? 'f8' : div % 6 === 0 || div % 3 === 0 ? 'f6' : 'otras';
    else clave = o === 4 || tr === 'cuadrada' && o !== 3 && o !== 6 ? 'f8' : o === 3 || o === 6 || tr === 'hexagonal' ? 'f6' : 'otras';
    // 5.8.2 · Si la estrella que da nombre al patrón no es la de la división (Al Fahidi: circunferencia en 12, estrella de 8) o la red
    // no es la típica de su figura (rueda de doce de la Torre de las Damas, en red cuadrada), el patrón dice su familia con «familia»
    const fija = pat.familia && NOMBRES[pat.familia] ? pat.familia : null;
    if (fija) clave = fija;
    const nombre = NOMBRES[clave][0], red = RED_TXT[tr];
    const giro = o ? { 2: 'media vuelta', 3: 'un tercio de vuelta', 4: 'un cuarto de vuelta', 6: 'un sexto de vuelta' }[o] : '';
    const tipica = { f8: 'cuadrada', f6: 'hexagonal' }[clave];
    let propio = '';
    const alic = !div && !!pat.rep;
    if (alic && !fija && clave === 'f8' && o && o < 4) {
      // 3.27: red cuadrada, pero el dibujo (sus piezas o sus colores) solo coincide con media vuelta: no se habla de cuartos de vuelta
      return (cache[pat.id] = { clave, nombre, corto: nombre.replace('Estrellas de ', 'de '), red, tipoRed: tr, orden: o, alic, titulo: 'Alicatado en ' + red, rayas: 'rayas por los centros de las piezas mayores', porque: `Aquí los centros de las piezas mayores forman una ${red}. Una red así, sola, vuelve a coincidir consigo misma al girarla un cuarto de vuelta (90°), pero en este alicatado las piezas y sus colores no se reparten igual en las cuatro direcciones: el dibujo solo vuelve a coincidir con media vuelta (180°). Por eso se repite en filas y columnas, pero girado 90° ya no es el mismo.` + (pat.porqueRed ? ' ' + pat.porqueRed : '') });
    }
    if (alic && fija && tipica && tipica !== tr) {
      propio = ` Aquí las figuras mayores forman una ${red}, no la ${RED_TXT[tipica]} de siempre: la figura se adapta a esa red.`;
      propio += giro ? ` El mayor giro que deja el dibujo igual es de ${giro}.` : ' Ningún giro deja el dibujo igual (salvo la vuelta entera).';
    } else if (alic) {
      propio = ` Aquí los centros de las piezas mayores forman una ${red}.`;
      propio += giro ? ` El mayor giro que deja el dibujo igual es de ${giro}.` : ' Ningún giro deja el dibujo igual (salvo la vuelta entera).';
    } else if (pat.rep) {
      propio = ` Aquí las rosetas forman una ${red}` + (tipica && tipica !== tr ? `, no la ${RED_TXT[tipica]} de siempre: la estrella se adapta a esa red.` : '.');
      propio += giro ? ` El mayor giro que deja el dibujo igual es de ${giro}.` : ' Ningún giro deja el dibujo igual (salvo la vuelta entera).';
    } else if (div) propio = ` Este rosetón parte de la circunferencia dividida en ${div} partes.`;
    return (cache[pat.id] = { clave, nombre, corto: nombre.replace('Estrellas de ', 'de '), red, tipoRed: tr, orden: o, alic, titulo: alic ? 'Alicatado en ' + red : nombre, rayas: alic ? 'rayas por los centros de las piezas mayores' : 'rayas por los centros de las rosetas', porque: (alic && !(fija && tipica && tipica !== tr) ? PORQUE_ALIC : PORQUE)[clave] + propio + (pat.porqueRed ? ' ' + pat.porqueRed : '') });
  }
  // Gauss-Wantzel: n partes exactas si n = 2^k · (primos de Fermat distintos: 3, 5, 17, 257, 65537)
  function division(n) {
    let m = n; while (m % 2 === 0 && m > 1) m /= 2;
    for (const p of [3, 5, 17, 257, 65537]) if (m % p === 0) { m /= p; if (m % p === 0) { m = -1; break; } }
    const exacta = m === 1;
    const texto = exacta
      ? `Dividir la circunferencia en ${n} partes se puede hacer de forma exacta solo con compás y regla, sin medir ángulos: ${n} = ${desc(n)}. Si las marcas no te cuadran, el error es del compás (que se abre) o de los centros mal marcados, no del método.`
      : `${n} partes no se pueden sacar de forma exacta con compás y regla (Gauss y Wantzel lo demostraron en el siglo XIX): se trazan con una aproximación, y conviene repartir el error entre todas las marcas.`;
    return { exacta, texto };
  }
  function desc(n) {
    const f = []; let m = n, k = 0; while (m % 2 === 0) { m /= 2; k++; }
    for (const p of [3, 5, 17]) if (m % p === 0) { f.push(p); m /= p; }
    const pot = k ? (k === 1 ? '2' : k === 2 ? '4' : k === 3 ? '8' : k === 4 ? '16' : '2^' + k) : '';
    const t = [pot, ...f.map(String)].filter(Boolean);
    return (t.length > 1 ? t.join(' × ') : t[0] || String(n)) + (f.length ? `, y ${f.length === 1 ? 'el ' + f[0] + ' se saca' : 'el ' + f.join(' y el ') + ' se sacan'} con compás (el 3 con el radio, que cabe seis veces; el 5, con el pentágono)` : ', que se saca partiendo ángulos por la mitad');
  }
  // Lista de lo que se ve de las simetrías, para el juego
  const FRAC = { 2: 'media vuelta', 3: 'un tercio', 4: 'un cuarto', 6: 'un sexto' };
  return { de, division, orden, tipoRed, NOMBRES, FRAC, textos };
})();
if (typeof module !== 'undefined') module.exports = FAMILIAS;
/* ===== 3.14 · Compara tu dibujo: una foto de tu papel con las líneas que tocan encima =====
   Tocas las cuatro esquinas del papel en la foto; la app endereza la foto (homografía), pone encima las líneas
   de la plantilla y mira, cada 3 mm de línea, si en tu papel hay trazo oscuro a menos de 1,5 mm.
   Lo que encuentra sale con un punto y lo que no, con una cruz; abajo, el resumen en texto.
   6.4 · Las esquinas se buscan solas (y se pueden volver a marcar a mano); el resultado va por zonas (3 × 3, del dibujo);
   también salen las líneas de más (trazo oscuro lejos de toda línea de la plantilla, con un cuadrado); y la plantilla se
   puede ver encima de la foto, semitransparente, con un deslizador (sirve también con el dibujo a lápiz).
   COMPARAR.tarjeta() → html; COMPARAR.enlazar({ segs: () => [[{x,y},{x,y}]…] en cm del papel, w, h }) */
const COMPARAR = (function () {
  const EN = () => document.documentElement.lang === 'en', t = (es, en) => (EN() ? en : es);
  // Homografía de 4 puntos (cm del papel → píxeles de la foto)
  function homografia(src, dst) {
    const A = [], b = [];
    for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = dst[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); }
    const n = 8; for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]]; if (Math.abs(A[c][c]) < 1e-12) return null;
      for (let r = 0; r < n; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let j = c; j < n; j++) A[r][j] -= k * A[c][j]; b[r] -= k * b[c]; } }
    const h = b.map((v, i) => v / A[i][i]);
    return (x, y) => { const d = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / d, (h[3] * x + h[4] * y + h[5]) / d]; };
  }
  // Las esquinas del papel en la foto: la mancha clara más grande (umbral de Otsu, en pequeño) y sus cuatro puntos extremos
  function esquinas(img, W, H) {
    const k = Math.min(1, 240 / Math.max(W, H)), w = Math.max(8, Math.round(W * k)), h = Math.max(8, Math.round(H * k));
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, L = new Uint8Array(w * h), hist = new Array(256).fill(0);
    for (let i = 0; i < w * h; i++) { L[i] = Math.round(0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]); hist[L[i]]++; }
    let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
    let sB = 0, wB = 0, mejor = 0, um = 128; for (let i = 0; i < 256; i++) { wB += hist[i]; if (!wB) continue; const wF = w * h - wB; if (!wF) break; sB += i * hist[i]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) * (mB - mF); if (v > mejor) { mejor = v; um = i; } }
    const vis = new Int32Array(w * h).fill(-1); let grande = null;
    for (let s = 0; s < w * h; s++) { if (L[s] <= um || vis[s] >= 0) continue;
      const pila = [s], pts = []; vis[s] = s;
      while (pila.length) { const q = pila.pop(); pts.push(q); const qx = q % w, qy = (q - qx) / w;
        for (const [nx, ny] of [[qx + 1, qy], [qx - 1, qy], [qx, qy + 1], [qx, qy - 1]]) { if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const n = ny * w + nx; if (vis[n] < 0 && L[n] > um) { vis[n] = s; pila.push(n); } } }
      if (!grande || pts.length > grande.length) grande = pts; }
    if (!grande || grande.length < w * h * 0.12) return null;
    let tl = null, tr = null, br = null, bl = null;
    for (const q of grande) { const px = q % w, py = (q - px) / w;
      if (!tl || px + py < tl[0] + tl[1]) tl = [px, py]; if (!br || px + py > br[0] + br[1]) br = [px, py];
      if (!tr || px - py > tr[0] - tr[1]) tr = [px, py]; if (!bl || px - py < bl[0] - bl[1]) bl = [px, py]; }
    const P = [tl, tr, br, bl].map(([a, b]) => [(a + 0.5) / k, (b + 0.5) / k]);
    // Que sea un cuadrilátero de verdad: los cuatro lados de más de una décima de la foto
    for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < Math.max(W, H) * 0.1) return null; }
    return P;
  }
  // Distancia de un punto a un segmento (cm)
  const dSeg = (px, py, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy; let u = l2 ? ((px - a.x) * dx + (py - a.y) * dy) / l2 : 0; u = Math.max(0, Math.min(1, u)); return Math.hypot(px - a.x - u * dx, py - a.y - u * dy); };
  const ZN = [[['arriba a la izquierda', 'top left'], ['arriba, en el centro', 'top centre'], ['arriba a la derecha', 'top right']], [['en el centro, a la izquierda', 'centre left'], ['en el centro', 'centre'], ['en el centro, a la derecha', 'centre right']], [['abajo a la izquierda', 'bottom left'], ['abajo, en el centro', 'bottom centre'], ['abajo a la derecha', 'bottom right']]];
  const tarjeta = () => `<section class="tarj" id="cmp-tarj"><h2 style="margin-top:0">🔍 ${t('Compara tu dibujo', 'Compare your drawing')}</h2>
    <p class="muted" style="margin-top:0">${t('Haz una foto de tu papel desde arriba, con buena luz y entero en la foto. La app busca sus cuatro esquinas (o las tocas tú), pone encima las líneas de la plantilla y te dice, por zonas, dónde coincide tu trazo (un punto), dónde se ha separado más de 0,15 cm (una cruz) y dónde hay trazo de más (un cuadrado). Con el dibujo a lápiz, mejor «Plantilla encima».', 'Take a photo of your paper from above, in good light and with all of it in the picture. The app finds its four corners (or you tap them), lays the template lines on top and tells you, area by area, where your line matches (a dot), where it is more than 0.15 cm off (a cross) and where there is an extra line (a square). With a pencil drawing, “Template on top” works better.')}</p>
    <label class="btn-foto"><input type="file" accept="image/*" capture="environment" id="cmp-in"> <span>📷 ${t('Elegir la foto de tu papel', 'Choose the photo of your paper')}</span></label>
    <p id="cmp-paso" role="status" aria-live="polite" style="margin:8px 0 0"></p>
    <div class="cmp-caja" id="cmp-caja" hidden><canvas id="cmp-cv"></canvas></div>
    <div class="ops mt" id="cmp-ops" hidden><button id="cmp-otra">${t('Marcar las esquinas a mano', 'Mark the corners by hand')}</button><button id="cmp-auto">${t('Buscar las esquinas solas', 'Find the corners automatically')}</button></div>
    <div id="cmp-ver" hidden><div class="ops mt" role="group" aria-label="${t('Qué ver', 'What to see')}" id="cmp-modo"><button data-v="cmp" aria-pressed="true">${t('Comparación', 'Comparison')}</button><button data-v="enc" aria-pressed="false">${t('Plantilla encima', 'Template on top')}</button></div>
      <label class="campo mt" id="cmp-op-f" hidden><span id="cmp-op-l">${t('Plantilla: más o menos transparente', 'Template: more or less transparent')}</span><input type="range" id="cmp-op" min="10" max="100" step="5" value="60" aria-labelledby="cmp-op-l"></label></div>
    <p class="muted" id="cmp-res" style="margin:6px 0 0"></p>
    <table class="cmp-zon" id="cmp-zon" hidden><caption>${t('Por zonas del dibujo: coincide · trazo de más', 'By area of the drawing: matches · extra lines')}</caption><tbody></tbody></table></section>`;
  const ESQ = [['arriba a la izquierda', 'top left'], ['arriba a la derecha', 'top right'], ['abajo a la derecha', 'bottom right'], ['abajo a la izquierda', 'bottom left']];
  function enlazar(o) {
    const $ = id => document.getElementById(id), cv = $('cmp-cv'); if (!cv) return;
    api.ultimo = o;
    let img = null, pts = [], ctx = cv.getContext('2d', { willReadFrequently: true }), datos = null, R = null, modo = 'cmp';
    const pintarBase = () => { ctx.drawImage(img, 0, 0, cv.width, cv.height); pts.forEach((p, i) => { ctx.fillStyle = '#b3261e'; ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(6, cv.width / 120), 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `${Math.max(12, cv.width / 60)}px sans-serif`; ctx.fillText(String(i + 1), p[0] - 4, p[1] + 5); }); };
    const pedir = () => { $('cmp-paso').textContent = img && pts.length < 4 ? t(`Toca la esquina del papel ${ESQ[pts.length][0]} (${pts.length + 1} de 4).`, `Tap the ${ESQ[pts.length][1]} corner of the paper (${pts.length + 1} of 4).`) : ''; };
    const empezar = () => { pts = []; R = null; $('cmp-res').textContent = ''; $('cmp-zon').hidden = true; $('cmp-ver').hidden = true; pintarBase(); pedir(); };
    const buscar = () => { const E = esquinas(img, cv.width, cv.height); if (!E) { empezar(); $('cmp-paso').textContent = t('No he encontrado el papel en la foto: toca tú sus esquinas. ', 'I could not find the paper in the photo: tap its corners. ') + $('cmp-paso').textContent; return; } pts = E; pintarBase(); pedir(); analizar(); };
    $('cmp-in').onchange = () => { const f = $('cmp-in').files && $('cmp-in').files[0]; if (!f) return; const u = URL.createObjectURL(f), im = new Image();
      im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)); cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k); img = im; pts = [];
        $('cmp-caja').hidden = false; $('cmp-ops').hidden = false; ctx.drawImage(img, 0, 0, cv.width, cv.height); datos = ctx.getImageData(0, 0, cv.width, cv.height); buscar(); };
      im.src = u; };
    $('cmp-otra').onclick = () => { if (img) empezar(); };
    $('cmp-auto').onclick = () => { if (img) buscar(); };
    cv.onclick = e => { if (!img || pts.length >= 4) return; const r = cv.getBoundingClientRect(); pts.push([(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]); pintarBase(); pedir(); if (pts.length === 4) analizar(); };
    $('cmp-modo').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; modo = b.dataset.v; $('cmp-modo').querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('cmp-op-f').hidden = modo !== 'enc'; dibujar(); };
    $('cmp-op').oninput = () => dibujar();
    function lum(x, y) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= cv.width || y >= cv.height) return 255; const i = (y * cv.width + x) * 4, d = datos.data; return 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; }
    function analizar() {
      const H = homografia([[0, 0], [o.w, 0], [o.w, o.h], [0, o.h]], pts); if (!H) { $('cmp-res').textContent = t('No se ha podido enderezar la foto: vuelve a marcar las esquinas.', 'The photo could not be straightened: mark the corners again.'); return; }
      // Claridad del papel: la mediana de una rejilla dentro del papel
      const mu = []; for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const [x, y] = H(o.w * i / 12, o.h * j / 12); mu.push(lum(x, y)); } mu.sort((a, b) => a - b);
      const papel = mu[Math.floor(mu.length * 0.6)], umbral = papel * 0.72, S = o.segs().filter(([a, b]) => Math.hypot(b.x - a.x, b.y - a.y) >= 0.05);
      // La caja del dibujo (para las zonas) y las líneas por casillas de 1 cm (para buscar las de más)
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const [a, b] of S) { x0 = Math.min(x0, a.x, b.x); y0 = Math.min(y0, a.y, b.y); x1 = Math.max(x1, a.x, b.x); y1 = Math.max(y1, a.y, b.y); }
      if (!S.length) { $('cmp-res').textContent = t('No hay líneas dentro del papel para comparar.', 'There are no lines on the paper to compare.'); return; }
      const zona = (px, py) => [Math.min(2, Math.max(0, Math.floor((py - y0) / ((y1 - y0) / 3 || 1)))), Math.min(2, Math.max(0, Math.floor((px - x0) / ((x1 - x0) / 3 || 1))))];
      const Z = [0, 1, 2].map(() => [0, 1, 2].map(() => ({ b: 0, n: 0, m: 0 }))), marcas = [], mas = [];
      for (const [a, b] of S) {
        const L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.round(L / 0.3)), nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L;
        for (let k = 0; k <= n; k++) { const tt = (k + 0.5) / (n + 1), px = a.x + (b.x - a.x) * tt, py = a.y + (b.y - a.y) * tt; if (px < 0.3 || py < 0.3 || px > o.w - 0.3 || py > o.h - 0.3) continue;
          let ok = false; for (let d = -0.15; d <= 0.1501 && !ok; d += 0.025) { const [x, y] = H(px + nx * d, py + ny * d); if (lum(x, y) < umbral) ok = true; }
          const [zi, zj] = zona(px, py); Z[zi][zj].n++; if (ok) Z[zi][zj].b++; marcas.push([H(px, py), ok]); }
      }
      // Líneas de más: trazo oscuro, cada 2 mm, a más de 0,3 cm de toda línea de la plantilla (dentro del dibujo)
      const C = new Map(), clave = (i, j) => i + ',' + j;
      for (const s of S) { const [a, b] = s; for (let i = Math.floor(Math.min(a.x, b.x) - 0.4); i <= Math.floor(Math.max(a.x, b.x) + 0.4); i++) for (let j = Math.floor(Math.min(a.y, b.y) - 0.4); j <= Math.floor(Math.max(a.y, b.y) + 0.4); j++) { const k = clave(i, j); if (!C.has(k)) C.set(k, []); C.get(k).push(s); } }
      for (let px = Math.max(0.4, x0); px <= Math.min(o.w - 0.4, x1); px += 0.2) for (let py = Math.max(0.4, y0); py <= Math.min(o.h - 0.4, y1); py += 0.2) {
        const [x, y] = H(px, py); if (lum(x, y) >= umbral * 0.9) continue;
        const L = C.get(clave(Math.floor(px), Math.floor(py))) || []; if (L.some(([a, b]) => dSeg(px, py, a, b) < 0.3)) continue;
        const [zi, zj] = zona(px, py); Z[zi][zj].m++; mas.push([x, y]);
      }
      R = { H, marcas, mas, S, Z }; $('cmp-ver').hidden = false; dibujar();
      const tot = marcas.length, bien = marcas.filter(m => m[1]).length, pc = tot ? Math.round(100 * bien / tot) : 0;
      // La peor zona (con puntos suficientes) y dónde hay trazo de más
      let peor = null; Z.forEach((f, i) => f.forEach((z, j) => { if (z.n >= 8) { const p = z.b / z.n; if (!peor || p < peor.p) peor = { p, i, j }; } }));
      const masZ = []; Z.forEach((f, i) => f.forEach((z, j) => { if (z.m >= 3) masZ.push(t(...ZN[i][j])); }));
      $('cmp-res').textContent = (tot ? t(`El ${pc} % de los puntos de las líneas tiene tu trazo a menos de 0,15 cm. `, `${pc} % of the points on the lines have your line within 0.15 cm. `) : '') +
        (pc >= 85 ? t('Muy bien: tu dibujo coincide con la plantilla. ', 'Very good: your drawing matches the template. ') : pc >= 60 ? t('Bastante bien. ', 'Quite good. ') : t('Se separa bastante: comprueba que las esquinas están bien marcadas y que el papel y el tamaño de pieza son los de «Empezar». ', 'It is quite far off: check the corners are well marked and the paper and piece size are those in “Start”. ')) +
        (peor && peor.p < 0.85 ? t(`Donde más se separa: ${ZN[peor.i][peor.j][0]} (${Math.round(peor.p * 100)} %). `, `Most off: ${ZN[peor.i][peor.j][1]} (${Math.round(peor.p * 100)} %). `) : '') +
        (masZ.length ? t(`Trazo de más (cuadrados): ${masZ.join(', ')}. Si son líneas de construcción, bórralas antes de pintar.`, `Extra lines (squares): ${masZ.join(', ')}. If they are construction lines, rub them out before painting.`) : t('Sin trazo de más.', 'No extra lines.'));
      $('cmp-zon').querySelector('tbody').innerHTML = Z.map((f, i) => `<tr>${f.map((z, j) => { const p = z.n ? Math.round(100 * z.b / z.n) : null, w = peor && peor.i === i && peor.j === j && peor.p < 0.85; return `<td${w ? ' class="peor"' : ''}><span class="sr-only">${t(...ZN[i][j])}: </span>${p === null ? '—' : p + ' %'}${z.m >= 3 ? ` · ▢ ${z.m}` : ''}</td>`; }).join('')}</tr>`).join('');
      $('cmp-zon').hidden = false;
    }
    function dibujar() {
      if (!R) return; pintarBase();
      const r = Math.max(2.5, cv.width / 380);
      if (modo === 'enc') {
        // La plantilla encima, semitransparente: negro con un borde blanco, para que se vea sobre el papel y sobre el trazo
        const a = (+$('cmp-op').value || 60) / 100, lw = Math.max(1.5, cv.width / 500);
        for (const [col, w] of [['#fff', lw * 2.6], ['#000', lw]]) { ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath();
          for (const [p, q] of R.S) { const [ax, ay] = R.H(p.x, p.y), [bx, by] = R.H(q.x, q.y); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); } ctx.stroke(); }
        ctx.globalAlpha = 1; return;
      }
      for (const [[x, y], ok] of R.marcas) { ctx.beginPath(); if (ok) { ctx.fillStyle = 'rgba(31,140,80,.85)'; ctx.arc(x, y, r, 0, 7); ctx.fill(); } else { ctx.strokeStyle = '#d0271d'; ctx.lineWidth = r * 0.9; ctx.moveTo(x - r * 1.6, y - r * 1.6); ctx.lineTo(x + r * 1.6, y + r * 1.6); ctx.moveTo(x + r * 1.6, y - r * 1.6); ctx.lineTo(x - r * 1.6, y + r * 1.6); ctx.stroke(); } }
      ctx.strokeStyle = '#1a3d8f'; ctx.lineWidth = Math.max(1.5, r * 0.6);
      for (const [x, y] of R.mas) { ctx.strokeRect(x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6); }
    }
    pedir();
  }
  const api = { tarjeta, enlazar, homografia, esquinas, ultimo: null };
  return api;
})();
if (typeof module !== 'undefined') module.exports = COMPARAR;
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
