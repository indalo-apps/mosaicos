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
