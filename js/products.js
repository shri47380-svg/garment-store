/* =========================================================
   Aurelia Garments — product catalogue
   Plain JavaScript, no build step. Loaded before app.js.
   ========================================================= */

/* ---------- Original garment illustration generator (inline SVG) ---------- */
function esc(value) {
  return String(value).replace(/[&<>"']/g, function (ch) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[ch];
  });
}

function art(label, sub, bg1, bg2, fg) {
  var subject = (label + ' ' + sub).toLowerCase();
  var kind = 'shirt';
  if (/saree|lehenga|anarkali|kurta|sherwani|ethnic/.test(subject)) {
    kind = 'ethnic';
  } else if (/kids|frock|dungaree|playtime|organic cotton tee/.test(subject)) {
    kind = 'kids';
  } else if (/trouser|co-ord|coord|set/.test(subject)) {
    kind = 'set';
  } else if (/dress|skirt|blouse|women|wrap/.test(subject)) {
    kind = 'dress';
  }

  var garment;
  if (kind === 'dress') {
    garment = '<path d="M383 224 450 275l67-51 63 48-40 83-42-20 15 86 110 327H277l110-327 15-86-42 20-40-83z" fill="#f8f2e9"/>' +
      '<path d="m383 224 67 51 67-51-26 99H409z" fill="' + bg2 + '"/>' +
      '<path d="M410 323h80l-12 98h-56z" fill="' + bg1 + '"/>' +
      '<path d="M450 278v139M347 748h206M398 474l-58 184M502 474l58 184" fill="none" stroke="' + fg + '" stroke-opacity=".42" stroke-width="7"/>';
  } else if (kind === 'kids') {
    garment = '<path d="m354 260 65-42 31 42 31-42 65 42 54 110-58 28-29-58v182H386V340l-29 58-58-28z" fill="#f8f2e9"/>' +
      '<path d="m419 218 31 42 31-42-13 67h-36z" fill="' + bg2 + '"/>' +
      '<path d="M386 544h148l24 218h-86l-12-139-12 139h-86z" fill="' + bg2 + '"/>' +
      '<path d="M450 292v262M392 615h136M334 369l41 18M566 369l-41 18" fill="none" stroke="' + fg + '" stroke-opacity=".42" stroke-width="7"/>';
  } else if (kind === 'ethnic') {
    garment = '<path d="m383 224 67 50 67-50 67 48-42 88-38-18 17 416H379l17-416-38 18-42-88z" fill="#f8f2e9"/>' +
      '<path d="m383 224 67 50 67-50-26 98H409z" fill="' + bg2 + '"/>' +
      '<path d="M410 322h80l-10 91h-60z" fill="' + bg1 + '"/>' +
      '<path d="M450 275v531M386 690h128M356 370l47 20M544 370l-47 20" fill="none" stroke="' + fg + '" stroke-opacity=".44" stroke-width="7"/>' +
      '<path d="M365 610h170M383 676h134" fill="none" stroke="' + bg2 + '" stroke-width="12"/>';
  } else if (kind === 'set') {
    garment = '<path d="m354 246 65-42 31 42 31-42 65 42 48 94-55 27-34-57v216H395V310l-34 57-55-27z" fill="#f8f2e9"/>' +
      '<path d="m419 204 31 42 31-42-13 65h-36z" fill="' + bg2 + '"/>' +
      '<path d="M397 524h106l39 240h-69l-23-156-23 156h-69z" fill="' + bg2 + '"/>' +
      '<path d="M450 278v246M404 604h92" fill="none" stroke="' + fg + '" stroke-opacity=".42" stroke-width="7"/>';
  } else {
    garment = '<path d="m354 246 65-42 31 42 31-42 65 42 54 108-58 28-29-58v432H387V324l-29 58-58-28z" fill="#f8f2e9"/>' +
      '<path d="m419 204 31 42 31-42-13 65h-36z" fill="' + bg2 + '"/>' +
      '<path d="M410 269h80v54h-80z" fill="' + bg1 + '"/>' +
      '<path d="M450 324v432M396 400l43 20M504 400l-43 20" fill="none" stroke="' + fg + '" stroke-opacity=".42" stroke-width="7"/>' +
      '<circle cx="450" cy="388" r="5" fill="' + fg + '"/><circle cx="450" cy="430" r="5" fill="' + fg + '"/><circle cx="450" cy="472" r="5" fill="' + fg + '"/>';
  }

  var svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1125" viewBox="0 0 900 1125" role="img">',
    '<defs>',
    '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">',
    '<stop offset="0" stop-color="' + bg1 + '"/>',
    '<stop offset="1" stop-color="' + bg2 + '"/>',
    '</linearGradient>',
    '<pattern id="grain" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 24 24 0" stroke="' + fg + '" stroke-opacity=".035" stroke-width="1"/></pattern>',
    '</defs>',
    '<rect width="900" height="1125" fill="url(#g)"/>',
    '<rect width="900" height="1125" fill="url(#grain)"/>',
    '<circle cx="450" cy="468" r="320" fill="#fff" fill-opacity=".2"/>',
    '<path d="M130 910 Q450 830 770 910" fill="none" stroke="' + fg + '" stroke-opacity=".18" stroke-width="2"/>',
    '<text x="450" y="132" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="20" letter-spacing="9" fill="' + fg + '" fill-opacity=".72">AURELIA</text>',
    '<g stroke="' + fg + '" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">' + garment + '</g>',
    '<text x="450" y="980" text-anchor="middle" font-family="Georgia, serif" font-size="37" font-style="italic" fill="' + fg + '">' + esc(label) + '</text>',
    '<text x="450" y="1024" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="15" letter-spacing="4" fill="' + fg + '" fill-opacity=".66">' + esc(sub).toUpperCase() + '</text>',
    '</svg>'
  ].join('');
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

/* ---------- Colour tones ---------- */
var TONES = [
  { bg: ['#e9dfd0', '#d3c0a2'], fg: '#5a4834' },
  { bg: ['#f1e2dc', '#e0c4bb'], fg: '#6b4741' },
  { bg: ['#e3e8de', '#c7d6c0'], fg: '#4d5a43' },
  { bg: ['#e6e3ea', '#cfc9d8'], fg: '#554d63' },
  { bg: ['#f3e6d0', '#e4cd9d'], fg: '#6b5330' },
  { bg: ['#e1e6ed', '#c6d2e2'], fg: '#41536b' },
  { bg: ['#efe4ce', '#dbc8a6'], fg: '#5d4c33' },
  { bg: ['#eadad4', '#d8bbb2'], fg: '#63443d' }
];

/* ---------- Categories ---------- */
var CATEGORIES = [
  {
    id: 'men',
    name: 'Men',
    tagline: 'Relaxed tailoring & everyday essentials',
    description: 'Breathable linens, soft knits and easy trousers built for warm, unhurried days.',
    tone: 5
  },
  {
    id: 'women',
    name: 'Women',
    tagline: 'Considered silhouettes, day to night',
    description: 'Fluid dresses, refined separates and co-ords made to move with you.',
    tone: 1
  },
  {
    id: 'kids',
    name: 'Kids',
    tagline: 'Playful, sturdy & kind on skin',
    description: 'Organic cottons and comfy sets designed for climbing, twirling and everything in between.',
    tone: 2
  },
  {
    id: 'ethnic',
    name: 'Ethnic',
    tagline: 'Handcrafted Indian heirlooms',
    description: 'Handblock prints, Banarasi weaves and embroidered occasion wear, made by artisans.',
    tone: 4
  }
];

/* ---------- Shared size sets ---------- */
var SIZES = {
  men: ['S', 'M', 'L', 'XL', 'XXL'],
  women: ['XS', 'S', 'M', 'L', 'XL'],
  kids: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
  ethnic: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
};

function colour(name, hex) {
  return { name: name, hex: hex };
}

/* ---------- Products ---------- */
var PRODUCTS = [
  /* ---- Men ---- */
  {
    id: 'men-linen-shirt',
    name: 'Sand Linen Shirt',
    category: 'men',
    price: 2490,
    mrp: 2990,
    tone: 0,
    badge: 'Bestseller',
    featured: true,
    sizes: SIZES.men,
    colors: [colour('Sand', '#d8c3a5'), colour('Olive', '#7c7a52'), colour('Slate', '#6c7480')],
    rating: 4.7,
    reviews: 214,
    fabric: '100% European linen',
    description: 'A breathable, softly structured shirt cut from European linen. The relaxed collar and dropped shoulder make it an easy layer for balmy evenings and long weekends.'
  },
  {
    id: 'men-merino-tee',
    name: 'Merino Crew Tee',
    category: 'men',
    price: 1290,
    mrp: 0,
    tone: 5,
    badge: '',
    featured: false,
    sizes: SIZES.men,
    colors: [colour('Off White', '#efe9df'), colour('Charcoal', '#3c3a37'), colour('Sage', '#a7b09a')],
    rating: 4.5,
    reviews: 96,
    fabric: 'Fine-gauge merino wool',
    description: 'Feather-light merino knit with a clean crew neck. Temperature-regulating, odour-resistant and soft enough to wear straight against the skin.'
  },
  {
    id: 'men-pleated-trousers',
    name: 'Pleated Cotton Trousers',
    category: 'men',
    price: 2790,
    mrp: 3290,
    tone: 6,
    badge: '',
    featured: false,
    sizes: SIZES.men,
    colors: [colour('Stone', '#cbbfae'), colour('Navy', '#2c3a52')],
    rating: 4.6,
    reviews: 74,
    fabric: 'Cotton twill with a hint of stretch',
    description: 'High-rise pleated trousers with a tapered leg and pressed front. An easy bridge between tailored and casual, finished with deep side pockets.'
  },
  {
    id: 'men-overshirt',
    name: 'Lightweight Overshirt',
    category: 'men',
    price: 3490,
    mrp: 0,
    tone: 2,
    badge: 'New',
    featured: true,
    sizes: SIZES.men,
    colors: [colour('Stone', '#cbbfae'), colour('Olive', '#7c7a52')],
    rating: 4.4,
    reviews: 31,
    fabric: 'Washed cotton-linen',
    description: 'A shirt-jacket hybrid with a boxy fit and patch pockets. Light enough for summer, structured enough to anchor a layered look.'
  },
  {
    id: 'men-polo',
    name: 'Classic Piqué Polo',
    category: 'men',
    price: 1590,
    mrp: 0,
    tone: 1,
    badge: '',
    featured: false,
    sizes: SIZES.men,
    colors: [colour('Ivory', '#f2ebdf'), colour('Terracotta', '#b5643f'), colour('Navy', '#2c3a52')],
    rating: 4.3,
    reviews: 58,
    fabric: 'Organic cotton piqué',
    description: 'The everyday polo, refined. A neat ribbed collar, mother-of-pearl buttons and a flattering regular fit in dense organic piqué.'
  },

  /* ---- Women ---- */
  {
    id: 'women-wrap-dress',
    name: 'Wrap Midi Dress',
    category: 'women',
    price: 3290,
    mrp: 3890,
    tone: 1,
    badge: 'Bestseller',
    featured: true,
    sizes: SIZES.women,
    colors: [colour('Blush', '#e6c8c2'), colour('Indigo', '#3b4a6b'), colour('Rose', '#d79aa0')],
    rating: 4.8,
    reviews: 302,
    fabric: 'Viscose-modal blend',
    description: 'A fluid wrap dress with a true tie waist and softly gathered skirt. The midi length and V-neckline work equally well for workdays and weddings.'
  },
  {
    id: 'women-silk-blouse',
    name: 'Silk-Touch Blouse',
    category: 'women',
    price: 2190,
    mrp: 0,
    tone: 3,
    badge: '',
    featured: false,
    sizes: SIZES.women,
    colors: [colour('Ivory', '#f2ebdf'), colour('Rose', '#d79aa0'), colour('Charcoal', '#3c3a37')],
    rating: 4.5,
    reviews: 88,
    fabric: 'Sandwashed modal satin',
    description: 'A quietly luxurious blouse with a fluid drape and covered buttons. Tuck it into trousers or leave it loose over denim.'
  },
  {
    id: 'women-linen-coord',
    name: 'Linen Co-ord Set',
    category: 'women',
    price: 4290,
    mrp: 0,
    tone: 6,
    badge: 'New',
    featured: true,
    sizes: SIZES.women,
    colors: [colour('Sand', '#d8c3a5'), colour('Sage', '#a7b09a')],
    rating: 4.7,
    reviews: 46,
    fabric: 'Washed European linen',
    description: 'A matching shirt and wide-leg trouser set in washed linen. Wear together for an effortless statement, or split the pieces across your wardrobe.'
  },
  {
    id: 'women-pleated-skirt',
    name: 'Pleated A-Line Skirt',
    category: 'women',
    price: 2390,
    mrp: 0,
    tone: 7,
    badge: '',
    featured: true,
    sizes: SIZES.women,
    colors: [colour('Rust', '#a8542f'), colour('Charcoal', '#3c3a37')],
    rating: 4.4,
    reviews: 63,
    fabric: 'Recycled crepe',
    description: 'Knife pleats with beautiful movement, cinched into a comfortable elasticated waist. Falls just below the knee for an easy, elegant line.'
  },
  {
    id: 'women-ribbed-top',
    name: 'Ribbed Knit Top',
    category: 'women',
    price: 1490,
    mrp: 0,
    tone: 5,
    badge: '',
    featured: false,
    sizes: SIZES.women,
    colors: [colour('Off White', '#efe9df'), colour('Mint', '#b7cdbd')],
    rating: 4.2,
    reviews: 41,
    fabric: 'Cotton-rib knit',
    description: 'A second-skin rib top with a rounded neckline and long sleeves. The kind of quiet basic that layers under everything.'
  },

  /* ---- Kids ---- */
  {
    id: 'kids-organic-tee',
    name: 'Organic Cotton Tee',
    category: 'kids',
    price: 690,
    mrp: 0,
    tone: 2,
    badge: '',
    featured: true,
    sizes: SIZES.kids,
    colors: [colour('Sage', '#a7b09a'), colour('Marigold', '#e0a33e'), colour('Denim', '#6a86a8')],
    rating: 4.6,
    reviews: 120,
    fabric: 'GOTS-certified organic cotton',
    description: 'A soft, breathable tee with a relaxed fit and reinforced neckline. Coloured with low-impact dyes and made to survive the playground.'
  },
  {
    id: 'kids-twirl-frock',
    name: 'Twirl Frock',
    category: 'kids',
    price: 1290,
    mrp: 0,
    tone: 1,
    badge: 'New',
    featured: false,
    sizes: SIZES.kids,
    colors: [colour('Blush', '#e6c8c2'), colour('Mint', '#b7cdbd')],
    rating: 4.8,
    reviews: 57,
    fabric: 'Cotton poplin',
    description: 'A full-skirted frock made for spinning. Lightweight poplin, hidden side pockets and a comfortable smocked back.'
  },
  {
    id: 'kids-play-coord',
    name: 'Playtime Co-ord Set',
    category: 'kids',
    price: 1490,
    mrp: 0,
    tone: 5,
    badge: '',
    featured: false,
    sizes: SIZES.kids,
    colors: [colour('Denim', '#6a86a8'), colour('Marigold', '#e0a33e')],
    rating: 4.4,
    reviews: 39,
    fabric: 'Brushed cotton jersey',
    description: 'A two-piece set with a boxy sweatshirt and pull-on joggers. Brushed inside for softness, with an easy elastic waist.'
  },
  {
    id: 'kids-dungarees',
    name: 'Denim Dungarees',
    category: 'kids',
    price: 1890,
    mrp: 0,
    tone: 6,
    badge: '',
    featured: false,
    sizes: SIZES.kids,
    colors: [colour('Denim', '#6a86a8'), colour('Stone', '#cbbfae')],
    rating: 4.5,
    reviews: 44,
    fabric: 'Soft-wash stretch denim',
    description: 'Classic dungarees with adjustable straps, a roomy bib pocket and a tapered leg. Cut from stretch denim for all-day comfort.'
  },

  /* ---- Ethnic ---- */
  {
    id: 'ethnic-sherwani',
    name: 'Embroidered Sherwani',
    category: 'ethnic',
    price: 12900,
    mrp: 0,
    tone: 4,
    badge: 'Limited',
    featured: false,
    sizes: SIZES.ethnic,
    colors: [colour('Ivory', '#f2ebdf'), colour('Gold', '#c8a45a')],
    rating: 4.8,
    reviews: 72,
    fabric: 'Silk-blend brocade',
    description: 'A ceremonial sherwani with tonal thread embroidery and a structured shoulder. Cut for a clean line and finished with hand-covered buttons.'
  },
  {
    id: 'ethnic-lehenga',
    name: 'Embroidered Lehenga Set',
    category: 'ethnic',
    price: 9500,
    mrp: 0,
    tone: 1,
    badge: 'New',
    featured: false,
    sizes: SIZES.ethnic,
    colors: [colour('Rani Pink', '#c2447a'), colour('Emerald', '#2f6f5e'), colour('Marigold', '#e0a33e')],
    rating: 4.7,
    reviews: 25,
    fabric: 'Georgette with sequin work',
    description: 'A twirl-worthy lehenga with delicate sequin detailing, paired with a fitted blouse and matching dupatta. Made to order in your size.'
  },
  {
    id: 'ethnic-anarkali',
    name: 'Chanderi Anarkali',
    category: 'ethnic',
    price: 5490,
    mrp: 0,
    tone: 3,
    badge: '',
    featured: false,
    sizes: SIZES.ethnic,
    colors: [colour('Rose', '#d79aa0'), colour('Indigo', '#3b4a6b'), colour('Ivory', '#f2ebdf')],
    rating: 4.6,
    reviews: 91,
    fabric: 'Chanderi silk-cotton',
    description: 'A floor-length Anarkali in feather-light Chanderi with a subtle sheen. Gathered at the waist for a generous, flattering flare.'
  }
];

/* ---------- Representative sample photography ---------- */
var PRODUCT_PHOTOS = {
  men: [
    'images/product-photos/men-shirt.jpg',
    'images/product-photos/men-check-shirt.jpg',
    'images/product-photos/men-dress-shirt.jpg',
    'images/product-photos/men-coat.jpg'
  ],
  women: [
    'images/product-photos/women-red-dress.jpg',
    'images/product-photos/women-purple-dress.jpg',
    'images/product-photos/women-floral-dress.jpg',
    'images/product-photos/women-black-dress.jpg'
  ],
  kids: [
    'images/product-photos/kids-formal.jpg',
    'images/product-photos/kids-casual.jpg',
    'images/product-photos/kids-denim.jpg'
  ],
  ethnic: [
    'images/product-photos/ethnic-sherwani.jpg',
    'images/product-photos/ethnic-sarees.jpg',
    'images/product-photos/ethnic-sari.jpg'
  ]
};

/* ---------- Derived images ---------- */
CATEGORIES.forEach(function (cat) {
  cat.image = PRODUCT_PHOTOS[cat.id] ? PRODUCT_PHOTOS[cat.id][0] :
    PRODUCT_PHOTOS.men[0];
});

PRODUCTS.forEach(function (product, index) {
  var photos = PRODUCT_PHOTOS[product.category];
  product.images = photos && photos.length ? [
    photos[index % photos.length],
    photos[(index + 1) % photos.length],
    photos[(index + 2) % photos.length]
  ] : [
    PRODUCT_PHOTOS.men[0],
    PRODUCT_PHOTOS.men[1],
    PRODUCT_PHOTOS.men[2]
  ];
});

/* ---------- Lookups & helpers ---------- */
function getCategory(id) {
  for (var i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === id) return CATEGORIES[i];
  }
  return null;
}

function getProduct(id) {
  for (var i = 0; i < PRODUCTS.length; i++) {
    if (PRODUCTS[i].id === id) return PRODUCTS[i];
  }
  return null;
}

function money(value) {
  return '₹' + Number(value).toLocaleString('en-IN');
}

function formatRepeat(text, times) {
  var out = '';
  for (var i = 0; i < times; i++) out += text;
  return out;
}

function starRating(rating) {
  var full = Math.round(rating);
  if (full > 5) full = 5;
  if (full < 0) full = 0;
  return formatRepeat('★', full) + formatRepeat('☆', 5 - full);
}
