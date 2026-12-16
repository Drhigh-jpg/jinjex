/* =========================================================
   JINJEX — brand settings and catalogue
   Shared by the shop, the dashboard and the API.
   ========================================================= */
globalThis.JINJEX = (() => {
  'use strict';

  /* ---------- Brand settings (edit here) ---------- */
  const BRAND = 'JINJEX';
  const WHATSAPP = '2348062113013';                           // receives orders: country code first, digits only
  const SOCIAL = { instagram: '', facebook: '', tiktok: '' }; // full profile links
  const TAGLINE = 'Where luxury meets confidence. Exclusive, high-end fashion for the fearless and refined.';
  const IMG = 'assets/img/', SHOP = 'assets/shop/';

  const COLORS = [
    { id: 'black', name: 'Black', hex: '#0d0d0d', glow: '' },
    { id: 'white', name: 'White', hex: '#ffffff', glow: '' },
    { id: 'purple', name: 'Purple', hex: '#2c1650', glow: '#8d68d8' },
    { id: 'maroon', name: 'Maroon', hex: '#451325', glow: '#c24a70' }
  ];
  const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

  const TIERS = {
    lily: { name: 'Lily Prestige', emblem: 'lily.png' },
    diamond: { name: 'Diamond Prestige', emblem: 'diamond.png' },
    crown: { name: 'Crown Prestige', emblem: 'crown.png' }
  };

  // Listed in tier order: Lily, Diamond, Crown. `slide` puts a collection in the home slider.
  const COLLECTIONS = [
    { id: 'swagger', name: 'Swagger', tier: 'lily', layout: 'colors', slide: 'swagger.jpg', accent: '#1c1c1c', pos: 'center 30%', hero: SHOP + 'swagger-wide.jpg', desc: TAGLINE },
    { id: 'nova', name: 'Nova', tier: 'lily', hero: SHOP + 'tee.jpg', heroPos: '50% 100%', desc: TAGLINE },
    { id: 'moments', name: 'Moments', tier: 'diamond', slide: 'moments.jpg', accent: '#4a1630', pos: 'center 40%', hero: IMG + 'moments.jpg', heroPos: '50% 48%', desc: 'Drawn in deep plum and burnished ember, for the evenings worth remembering.' },
    { id: 'albert', name: 'Albert', tier: 'crown', slide: 'albert.jpg', accent: '#2c1658', pos: 'center 40%', hero: IMG + 'albert.jpg', heroPos: '50% 42%', desc: 'The highest tier of the House. Seen through the keyhole, crowned in private.' }
  ];

  const CLIP = { img: SHOP + 'hl-clip.jpg', text: 'The J clip design' };
  const LEATHER = { img: SHOP + 'hl-leather.jpg', text: 'Quality leather' };
  const POCKET = { img: SHOP + 'hl-pocket.jpg', text: 'The J pocket Concept' };
  const COAT = { src: SHOP + 'coat.jpg', pos: '50% 60%' };
  const JEANS = { src: SHOP + 'trouser.jpg', pos: '50% 50%' };
  const campaign = (file, pos, z = 1) => ({ src: IMG + file, pos, z });

  // Prices, names, limits and stock are managed in the owner dashboard (/admin). What is written here
  // fills the database the first time and is the fallback if the database cannot be reached.
  // `limit` = pieces made (also the most one cart can hold). `video` = link to a product story video.
  const PRODUCTS = [
    { id: 'swagger-trouser', c: 'swagger', name: 'Swagger Trouser 1.0', price: 38000, images: [JEANS], highlights: [POCKET] },
    { id: 'swagger-tshirt', c: 'swagger', name: 'Swagger T-shirt 2.0', price: 40500, images: [COAT], highlights: [CLIP, LEATHER] },
    { id: 'swagger-vtop', c: 'swagger', name: 'Swagger V-Top 4.0', price: 45000, images: [JEANS] },
    { id: 'swagger-coat', c: 'swagger', name: 'Swagger Coat 1.2', price: 65000, images: [COAT], highlights: [CLIP, LEATHER] },

    { id: 'nova-trouser', c: 'nova', name: 'Nova Trouser 1.0', price: 38000, images: [JEANS], highlights: [POCKET] },
    { id: 'nova-tshirt', c: 'nova', name: 'Nova T-shirt 2.0', price: 40500, limit: 10, images: [COAT, { src: CLIP.img }], highlights: [CLIP, LEATHER] },
    { id: 'nova-vtop', c: 'nova', name: 'Nova V-Top 4.0', price: 45000, images: [JEANS] },
    { id: 'nova-coat', c: 'nova', name: 'Nova Coat 1.2', price: 65000, images: [COAT], highlights: [CLIP, LEATHER] },

    { id: 'skyline-tee', c: 'moments', name: 'Skyline Tee', price: 75000, images: [campaign('moments.jpg', '85% 50%', 1.3)] },
    { id: 'horizon-cargo', c: 'moments', name: 'Horizon Cargo', price: 95000, images: [campaign('moments.jpg', '50% 75%', 1.1)] },
    { id: 'moments-hoodie', c: 'moments', name: 'Afterglow Hoodie', price: 110000, images: [campaign('moments.jpg', '50% 45%')] },
    { id: 'dusk-overshirt', c: 'moments', name: 'Dusk Overshirt', price: 125000, images: [campaign('moments.jpg', '20% 35%', 1.3)] },

    { id: 'crown-slide', c: 'albert', name: 'Crown Slide', price: 150000, images: [campaign('albert.jpg', '50% 80%', 1.2)] },
    { id: 'albert-lounge', c: 'albert', name: 'Albert Lounge Trouser', price: 185000, images: [campaign('albert.jpg', '50% 68%')] },
    { id: 'lamplight-crew', c: 'albert', name: 'Lamplight Crewneck', price: 210000, images: [campaign('albert.jpg', '50% 20%')] },
    { id: 'albert-hoodie', c: 'albert', name: 'Albert Keyhole Hoodie', price: 250000, images: [campaign('albert.jpg', '50% 42%', 1.15)] }
  ];

  // `closes` = when pre-orders end (Lagos time). The countdown on the page runs to this moment.
  const PREORDERS = [
    { id: 'zigan', name: 'Zigan', tier: 'lily', limit: 20, closes: '2026-12-31T23:59:00+01:00', accent: '#2c1650',
      hero: SHOP + 'zigan.jpg', thumb: SHOP + 'zigan-card.jpg', desc: TAGLINE,
      highlights: [POCKET, { img: SHOP + 'hl-zleather.jpg', text: 'High quality leather' }] },
    { id: 'love', name: 'Love', limit: 20, closes: '2026-12-31T23:59:00+01:00', accent: '#451325',
      hero: SHOP + 'love-card.jpg', thumb: SHOP + 'love-card.jpg', desc: TAGLINE, highlights: [] }
  ];

  return { BRAND, WHATSAPP, SOCIAL, TAGLINE, IMG, SHOP, COLORS, SIZES, TIERS, COLLECTIONS, PRODUCTS, PREORDERS };
})();
