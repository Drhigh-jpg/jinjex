/* =========================================================
   JINJEX — app
   ========================================================= */
(() => {
  'use strict';

  /* ---------- Brand settings (edit here) ---------- */
  const BRAND = 'JINJEX';
  const WHATSAPP = '2348062113013';                           // receives orders: country code first, digits only
  const SOCIAL = { instagram: '', facebook: '', tiktok: '' }; // full profile links
  const TAGLINE = 'Where luxury meets confidence. Exclusive, high-end fashion for the fearless and refined.';
  const IMG = 'assets/img/', SHOP = 'assets/shop/';
  const whatsapp = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  const naira = n => '₦' + n.toLocaleString('en-NG');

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
  const byCollection = Object.fromEntries(COLLECTIONS.map(c => [c.id, c]));

  const CLIP = { img: SHOP + 'hl-clip.jpg', text: 'The J clip design' };
  const LEATHER = { img: SHOP + 'hl-leather.jpg', text: 'Quality leather' };
  const POCKET = { img: SHOP + 'hl-pocket.jpg', text: 'The J pocket Concept' };
  const COAT = { src: SHOP + 'coat.jpg', pos: '50% 60%' };
  const JEANS = { src: SHOP + 'trouser.jpg', pos: '50% 50%' };
  const campaign = (file, pos, z = 1) => ({ src: IMG + file, pos, z });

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
  // Always tier order, then price, whatever order items are added in above.
  const rank = Object.fromEntries(COLLECTIONS.map((c, i) => [c.id, i]));
  PRODUCTS.sort((a, b) => rank[a.c] - rank[b.c] || a.price - b.price);
  const byProduct = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));

  // `closes` = when pre-orders end (Lagos time). The countdown on the page runs to this moment.
  const PREORDERS = [
    { id: 'zigan', name: 'Zigan', tier: 'lily', limit: 20, closes: '2026-12-31T23:59:00+01:00', accent: '#2c1650',
      hero: SHOP + 'zigan.jpg', thumb: SHOP + 'zigan-card.jpg', desc: TAGLINE,
      highlights: [POCKET, { img: SHOP + 'hl-zleather.jpg', text: 'High quality leather' }] },
    { id: 'love', name: 'Love', limit: 20, closes: '2026-12-31T23:59:00+01:00', accent: '#451325',
      hero: SHOP + 'love-card.jpg', thumb: SHOP + 'love-card.jpg', desc: TAGLINE, highlights: [] }
  ];
  const byPreorder = Object.fromEntries(PREORDERS.map(p => [p.id, p]));

  const MENU = [['Home', '#/'], ['New', '#/new'], ['Pre Orders', '#/preorders'], ['Shop', '#/shop'], ['Wishlist', '#/wishlist'], ['Service', '#/service'], ['About', '#/about'], ['My Account', '#/account']];

  /* ---------- Helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
    drop(k) { try { localStorage.removeItem(k); } catch { /* private mode */ } }
  };
  let toastTimer;
  function toast(msg) {
    const t = $('.toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
  }

  /* =========================================================
     LOADER
     ========================================================= */
  const Loader = (() => {
    const el = $('#loader');
    const bar = $('.loader-bar span', el);
    const count = $('.loader-count', el);
    const word = $('.loader-word', el);
    const skip = new URLSearchParams(location.search).has('nointro'); // dev: ?nointro
    // Full ceremony on the first visit of a session; a brisk replay after that.
    let seen = false;
    try { seen = sessionStorage.getItem('jinjex-intro') === '1'; sessionStorage.setItem('jinjex-intro', '1'); } catch { /* storage blocked */ }
    const T = seen ? 0.4 : 1;
    el.style.setProperty('--t', T);
    const MIN_MS = skip ? 0 : reduced ? 700 : 4700 * T;   // length of the choreographed intro
    const MAX_MS = 10000;                  // never hold visitors longer than this
    const start = performance.now();
    let loaded = 0, finished = false, onDone = () => {};

    // Wordmark letters, staggered
    [...BRAND].forEach((ch, i) => {
      const s = document.createElement('span');
      s.textContent = ch;
      s.style.animationDelay = (reduced ? 0 : (2.95 + i * 0.13) * T) + 's';
      word.appendChild(s);
    });

    // Preload the campaign imagery so the hero lands fully painted
    const assets = [
      ...COLLECTIONS.filter(c => c.slide).map(c => IMG + c.slide),
      IMG + 'logo.png', IMG + 'lily.png', IMG + 'diamond.png', IMG + 'crown.png'
    ];
    const fontsReady = document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve();
    const total = assets.length + 1;
    assets.forEach(src => {
      const im = new Image();
      im.onload = im.onerror = () => loaded++;
      im.src = src;
    });
    fontsReady.then(() => loaded++);

    function tick(now) {
      if (finished) return;
      const t = now - start;
      const p = Math.min(t / MIN_MS, loaded / total);
      bar.style.transform = `scaleX(${p})`;
      count.textContent = String(Math.round(p * 100)).padStart(3, '0');
      if ((p >= 1) || t > MAX_MS) return finish();
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    function finish() {
      if (finished) return;
      finished = true;
      bar.style.transform = 'scaleX(1)';
      count.textContent = '100';
      setTimeout(() => {
        document.body.classList.add('loaded');
        document.body.classList.remove('is-loading');
        onDone();
        setTimeout(() => el.remove(), 1700);
      }, reduced ? 0 : 450);
    }

    // Let returning visitors tap through once the mark has appeared
    el.addEventListener('click', () => { if (performance.now() - start > 2600 * T) finish(); });

    return { done: fn => { onDone = fn; } };
  })();

  /* =========================================================
     SHARED PIECES
     ========================================================= */
  const view = $('#view');
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3 15 3 8.8A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 9 2.2C21 15 12 20.5 12 20.5z"/></svg>';
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.8 6.5 7 .6-5.3 4.6 1.6 6.9L12 17.5l-6.1 3.7 1.6-6.9L2.2 9.7l7-.6z"/></svg>';
  const stars = n => `<span class="stars" role="img" aria-label="${n ? n + ' out of 5 stars' : 'No rating yet'}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}">${STAR}</i>`).join('')}</span>`;

  const Wish = {
    ids: store.get('jinjex-wishlist', []).filter(id => byProduct[id]),
    has(id) { return this.ids.includes(id); },
    toggle(id) {
      this.ids = this.has(id) ? this.ids.filter(x => x !== id) : [...this.ids, id];
      store.set('jinjex-wishlist', this.ids);
      return this.has(id);
    }
  };
  const Recent = {
    ids: store.get('jinjex-recent', []).filter(id => byProduct[id]),
    add(id) { this.ids = [id, ...this.ids.filter(x => x !== id)].slice(0, 5); store.set('jinjex-recent', this.ids); }
  };
  const Pre = {
    ids: store.get('jinjex-preorders', []).filter(id => byPreorder[id]),
    has(id) { return this.ids.includes(id); },
    set(id, on) { this.ids = this.ids.filter(x => x !== id); if (on) this.ids.push(id); store.set('jinjex-preorders', this.ids); }
  };
  const reviews = store.get('jinjex-reviews', {});
  let color = 'black';   // last colour chosen, carried from a collection to its products

  const photo = (im, alt, eager) =>
    `<img src="${im.src || im.img}" alt="${esc(alt)}" ${eager ? '' : 'loading="lazy" decoding="async"'} style="object-position:${im.pos || '50% 50%'};--z:${im.z || 1}" />`;

  const heart = p =>
    `<button type="button" class="heart" data-wish="${p.id}" aria-pressed="${Wish.has(p.id)}" aria-label="Wishlist: ${esc(p.name)}">${HEART}</button>`;

  const card = (p, price) => `
    <article class="card">
      <a href="#/product/${p.id}"><span class="card-media">${photo(p.images[0], '')}</span><span class="card-name">${esc(p.name)}${price ? `<small>${naira(p.price)}</small>` : ''}</span></a>
      ${heart(p)}
    </article>`;
  const grid = list => `<div class="grid">${list.map(p => card(p)).join('')}</div>`;

  const swatches = cls => `
    <div class="swatches ${cls}" role="group" aria-label="Colour">
      ${COLORS.map(c => `<button type="button" aria-pressed="${c.id === color}" aria-label="${c.name}" data-color="${c.id}" style="--c:${c.hex}"></button>`).join('')}
    </div>`;
  function onSwatch(fn) {
    $$('.swatches', view).forEach(g => g.addEventListener('click', e => {
      const b = e.target.closest('[data-color]');
      if (!b) return;
      color = b.dataset.color;
      $$('[data-color]', g).forEach(x => x.setAttribute('aria-pressed', x === b));
      if (fn) fn(COLORS.find(c => c.id === color));
    }));
  }

  const tierPill = tier => tier ? `
    <span class="tier-pill" role="img" aria-label="${TIERS[tier].name}">
      ${['diamond', 'crown', 'lily'].map(t => `<img src="${IMG + TIERS[t].emblem}" alt="" class="${t === tier ? 'on' : ''}" />`).join('')}
    </span>` : '';

  const highlight = h => `<figure class="hl">${photo(h, '')}<figcaption>${esc(h.text)}</figcaption></figure>`;

  const banner = `<a class="banner" href="#/collection/nova" aria-label="See the Nova Collection"><img src="${SHOP}tee.jpg" alt="Model in a white JinJex T-shirt" loading="lazy" /></a>`;

  const ICONS = {
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="4"/><circle cx="12" cy="12" r="3.2"/><circle cx="16" cy="8" r=".6"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 6.5H14a2 2 0 0 0-2 2V20M9 12.5h6"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 5v9.5a3 3 0 1 1-3-3M13 5c.3 2.4 1.8 3.8 4 4"/></svg>'
  };
  const services = tag => `
    <section class="services">
      <${tag} class="h-lg">JinJex Services</${tag}>
      <p class="soft">JinJex offers Complementary accessories on the essential collection apparel.</p>
      <img class="services-img" src="${SHOP}tee.jpg" alt="Model in a white JinJex T-shirt" loading="lazy" />
      <p><a class="contact" href="${whatsapp('Hello JINJEX, ')}" target="_blank" rel="noopener">Contact Us</a></p>
      <p class="social">${Object.keys(ICONS).map(k => `<a href="${SOCIAL[k] || '#'}" aria-label="${k[0].toUpperCase() + k.slice(1)}" ${SOCIAL[k] ? 'target="_blank" rel="noopener"' : 'data-soon="Our social pages are coming soon"'}>${ICONS[k]}</a>`).join('')}</p>
    </section>`;

  function recentlyViewed(exceptId) {
    const list = Recent.ids.filter(id => id !== exceptId).slice(0, 4).map(id => byProduct[id]);
    return list.length ? `<section class="block ruled"><h2 class="h-md center">Recently Viewed</h2>${grid(list)}</section>` : '';
  }

  const footer = (trail = '') => `
    <footer class="site-footer">
      <a class="wordmark" href="#/">JINJEX</a>
      ${trail ? `<p class="trail">${trail}</p>` : ''}
      <details><summary>Help</summary>
        <p><a href="#/service">Service</a></p><p><button type="button" data-open="search">Search the shop</button></p><p><a href="#/account">My Account</a></p></details>
      <details><summary>About JinJex</summary><p>${TAGLINE}</p><p><a href="#/about">More about JinJex</a></p></details>
      <details><summary>Email Sign-up</summary>
        <form class="signup" data-signup><input type="email" required placeholder="Your email" aria-label="Email address" autocomplete="email" /><button type="submit">Join</button></form></details>
      <p class="copy">© JINJEX 2023-${new Date().getFullYear()}</p>
    </footer>`;
  const trailFor = (c, p) => [
    `${TIERS[c.tier].name.split(' ')[0]} Series`,
    ...COLLECTIONS.filter(x => x.tier === c.tier).map(x => `<a href="#/collection/${x.id}">${x.name} Co</a>`),
    ...(p ? [esc(p.name)] : [])
  ].join(' • ');

  const inCollection = id => PRODUCTS.filter(p => p.c === id);

  const selection = c => `
    <section class="block tier-block" data-c="${c.id}">
      <h2 class="h-md center">Explore a Selection of ${esc(c.name)} Collection</h2>
      ${grid(inCollection(c.id))}
      <a class="pill pill-line more" href="#/collection/${c.id}" aria-label="View more of the ${esc(c.name)} Collection">View More</a>
    </section>`;

  /* =========================================================
     PAGES
     ========================================================= */
  function renderHome() {
    const slides = COLLECTIONS.filter(c => c.slide);
    view.innerHTML = `
      <section class="hero" aria-roledescription="carousel" aria-label="Prestige collections">
        ${slides.map((c, i) => `
          <article class="slide${i === 0 ? ' active first' : ''}" aria-roledescription="slide" aria-label="${i + 1} of ${slides.length}">
            <div class="slide-backdrop" style="background-image:url('${IMG + c.slide}')"></div>
            <img class="slide-img" src="${IMG + c.slide}" alt="${esc(c.name)} campaign" style="object-position:${c.pos}" width="500" height="1000" ${i ? 'loading="lazy" decoding="async"' : 'fetchpriority="high"'} />
            <div class="slide-content">
              <h2 class="slide-title">${esc(c.name)}</h2>
              <p class="slide-sub">${TIERS[c.tier].name}</p>
              <div><a class="btn btn-accent" style="--accent:${c.accent}" href="#/collection/${c.id}">Get Exclusive</a></div>
            </div>
          </article>`).join('')}
        <div class="hero-foot">
          <p class="arise">ARISE</p>
          <div class="dots">${slides.map((c, i) => `<button type="button" class="dot" aria-label="Show ${c.name}" data-i="${i}"><i></i></button>`).join('')}</div>
        </div>
        <div class="hero-counter"><span class="cur">01</span> / ${String(slides.length).padStart(2, '0')}</div>
      </section>
      <div class="paper">${COLLECTIONS.map(selection).join('')}${footer()}</div>`;
    return initSlider($('.hero'));
  }

  function initSlider(hero) {
    const slides = $$('.slide', hero);
    const dots = $$('.dot', hero);
    const cur = $('.cur', hero);
    const DURATION = 6500;
    hero.style.setProperty('--slide-ms', DURATION + 'ms');
    let i = 0, timer = null, paused = false, started = false;

    function go(n) {
      const next = (n + slides.length) % slides.length;
      if (next === i) return;
      slides[i].classList.remove('active', 'first');
      i = next;
      slides[i].classList.add('active');
      cur.textContent = String(i + 1).padStart(2, '0');
      markDots();
      schedule();
    }
    function markDots() {
      dots.forEach((d, k) => {
        d.classList.remove('active');
        d.classList.toggle('done', k < i);
      });
      void dots[i].offsetWidth; // restart fill animation
      dots[i].classList.add('active');
      dots.forEach((d, k) => d.setAttribute('aria-current', k === i));
    }
    function schedule() {
      clearTimeout(timer);
      if (!paused && started) timer = setTimeout(() => go(i + 1), DURATION);
    }
    function setPaused(v) {
      paused = v;
      hero.classList.toggle('paused', v);
      v ? clearTimeout(timer) : schedule();
    }
    function begin() { started = true; markDots(); schedule(); }

    dots.forEach(d => d.addEventListener('click', () => go(+d.dataset.i)));
    hero.addEventListener('mouseenter', () => setPaused(true));
    hero.addEventListener('mouseleave', () => setPaused(false));

    // Swipe
    let x0 = null, y0 = null;
    hero.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    hero.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(i + (dx < 0 ? 1 : -1));
      x0 = null;
    });

    const onKey = e => {
      if (document.body.classList.contains('panel-open')) return;
      if (e.key === 'ArrowRight') go(i + 1);
      if (e.key === 'ArrowLeft') go(i - 1);
    };
    const onVis = () => setPaused(document.hidden);
    document.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onVis);

    if (document.body.classList.contains('loaded')) begin();
    else Loader.done(() => setTimeout(begin, reduced ? 0 : 1600));

    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVis);
    };
  }

  function renderCollection(c) {
    const items = inCollection(c.id), full = `${esc(c.name)} Collection`;
    if (c.layout === 'colors') {
      view.innerHTML = `
        <div class="paper page">
          <section class="colors-hero">
            <h1 class="h-md center">${full} in ${COLORS.length} Colors</h1>
            <div class="colors-img"><img src="${c.hero}" alt="Model in the black ${full} hoodie" /><span class="glow"></span></div>
            <p class="center shown" aria-live="polite"></p>
            ${swatches('big')}
          </section>
          <section class="block"><h2 class="h-md center">Explore a Selection of ${full}</h2>${grid(items)}
            <a class="pill pill-line more" href="#/shop">View More</a></section>
          ${banner}
          ${recentlyViewed()}
          ${footer(trailFor(c))}
        </div>`;
      const show = k => {
        $('.shown', view).textContent = `${c.name} Collection in ${k.name}` + (k.id === 'black' ? '' : ' (photo shows Black)');
        $('.glow', view).style.background = k.glow || 'transparent';
      };
      show(COLORS.find(k => k.id === color));
      onSwatch(show);
      return;
    }
    view.innerHTML = `
      <div class="paper page">
        <div class="split">
          <div class="round-hero"><img src="${c.hero}" alt="${full}" style="object-position:${c.heroPos}" />${tierPill(c.tier)}</div>
          <div class="intro"><h1>${full}</h1><p>${esc(c.desc)}</p></div>
        </div>
        <section class="block"><h2 class="h-md center faint">Embrace ${full}</h2>${grid(items)}
          <a class="pill pill-line more" href="#/shop">View More</a></section>
        ${recentlyViewed()}
        ${footer(trailFor(c))}
      </div>`;
  }

  const filter = { c: '', sort: '' };   // kept while the visitor browses
  function renderShop() {
    const [first, ...rest] = COLLECTIONS;
    view.innerHTML = `<div class="paper page"><h1 class="sr-only">Shop</h1>
      <div class="filters">
        <div class="filter-chips" role="group" aria-label="Collection">
          ${[['', 'All'], ...COLLECTIONS.map(c => [c.id, c.name])].map(([id, n]) => `<button type="button" class="chip" data-filter="${id}" aria-pressed="${filter.c === id}">${esc(n)}</button>`).join('')}
        </div>
        <div class="filter-tools">
          <button type="button" class="chip" data-open="search">Search</button>
          <select class="chip" aria-label="Sort by"><option value="">Sort: Collection order</option><option value="up">Price: low to high</option><option value="down">Price: high to low</option></select>
        </div>
      </div>
      <div class="shop-list"></div>${footer()}</div>`;
    const list = $('.shop-list', view), sort = $('select', view);
    sort.value = filter.sort;
    const draw = () => {
      $$('[data-filter]', view).forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === filter.c));
      if (!filter.c && !filter.sort) { list.innerHTML = selection(first) + banner + rest.map(selection).join(''); return; }
      const items = PRODUCTS.filter(p => !filter.c || p.c === filter.c);
      if (filter.sort) items.sort((a, b) => (a.price - b.price) * (filter.sort === 'up' ? 1 : -1));
      list.innerHTML = `<section class="block"><p class="soft center" role="status">${items.length} pieces</p><div class="grid">${items.map(p => card(p, true)).join('')}</div></section>`;
    };
    $('.filter-chips', view).addEventListener('click', e => { const b = e.target.closest('[data-filter]'); if (b) { filter.c = b.dataset.filter; draw(); } });
    sort.addEventListener('change', () => { filter.sort = sort.value; draw(); });
    draw();
  }

  function renderWishlist() {
    const list = Wish.ids.map(id => byProduct[id]);
    view.innerHTML = `
      <div class="paper page">
        <section class="block"><h1 class="h-md center">Embrace your heart desires</h1>
          ${list.length ? grid(list) : '<p class="soft center">Tap the heart on any piece and it will wait for you here.</p>'}
          <a class="pill pill-line more" href="#/shop">View More</a></section>
        ${banner}
        ${footer()}
      </div>`;
  }

  /* ---------- Product ---------- */
  let pdp = null;   // the product on screen: { p, size, buying }
  function renderProduct(p) {
    const c = byCollection[p.c], mine = reviews[p.id];
    pdp = { p, size: null, buying: false };
    const before = recentlyViewed(p.id);
    Recent.add(p.id);
    const many = p.images.length > 1;
    view.innerHTML = `
      <div class="paper page">
        <div class="split product">
          <div class="gallery">
            <div class="round-hero track" ${many ? 'tabindex="0" role="group" aria-label="Product photos, scroll sideways"' : ''}>${p.images.map(im => photo(im, p.name, true)).join('')}</div>
            ${many ? `<div class="progress"><i style="width:${100 / p.images.length}%"></i></div>` : ''}
          </div>
          <div class="buy">
            <div class="buy-row">${swatches('small')}${p.limit ? `<span>Limited to ${p.limit}</span>` : ''}<button type="button" class="chip" data-open="sizes">Sizes</button></div>
            <h1 class="buy-name">${esc(p.name)}</h1>
            <div class="buy-price"><span>${naira(p.price)}</span>${heart(p)}</div>
            <button type="button" class="chip chip-wide" data-tab-go><span>Reviews</span>${stars(mine ? mine.stars : 0)}</button>
            <button type="button" class="pill pill-black" data-buy>Buy Now</button>
            <div class="tabs" role="tablist" aria-label="Product information">
              ${[['details', 'Product Details'], ['reviews', 'Reviews'], ['services', 'Services']].map(([id, t], i) =>
                `<button type="button" role="tab" id="tab-${id}" aria-controls="pane-${id}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${t}</button>`).join('')}
            </div>
            <div role="tabpanel" id="pane-details" aria-labelledby="tab-details">
              <h2 class="h-bold">${esc(p.name)}</h2><p>${esc(c.desc)}</p>
              ${p.video ? `<video class="story" src="${esc(p.video)}" controls playsinline preload="metadata"></video>` : '<div class="story">Product story video</div>'}
              ${p.highlights ? `<h2 class="h-bold">Parallel Highlights</h2><div class="hl-grid">${p.highlights.map(highlight).join('')}</div>` : ''}
              <button type="button" class="text-btn" data-share>Share this piece</button>
            </div>
            <div role="tabpanel" id="pane-reviews" aria-labelledby="tab-reviews" hidden></div>
            <div role="tabpanel" id="pane-services" aria-labelledby="tab-services" hidden>${services('h2')}</div>
          </div>
        </div>
        ${before}
        ${footer(trailFor(c, p))}
      </div>`;

    onSwatch();
    const track = $('.track', view), bar = $('.progress i', view);
    if (bar) track.addEventListener('scroll', () => { bar.style.left = track.scrollLeft / track.scrollWidth * 100 + '%'; }, { passive: true });

    const tabs = $$('[role=tab]', view);
    const pick = (t, focus) => {
      tabs.forEach(x => {
        const on = x === t;
        x.setAttribute('aria-selected', on);
        x.tabIndex = on ? 0 : -1;
        $('#' + x.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(t));
      t.addEventListener('keydown', e => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
    $('[data-tab-go]', view).addEventListener('click', () => {
      pick($('#tab-reviews'));
      $('.tabs', view).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    });
    $('[data-buy]', view).addEventListener('click', buy);
    $('[data-share]', view).addEventListener('click', async () => {
      try {
        if (navigator.share) await navigator.share({ title: `${p.name} | ${BRAND}`, url: location.href });
        else { await navigator.clipboard.writeText(location.href); toast('Link copied'); }
      } catch (err) { if (err.name !== 'AbortError') toast('Could not share the link'); }
    });
    renderReviews(p);
  }

  function buy() {
    if (!pdp.size) { openPanel('sizes'); pdp.buying = true; return; }
    if (Bag.add(pdp.p.id, pdp.size, color)) openPanel('bag');
  }

  // Reviews stay on the visitor's own device until a reviews service is connected.
  function renderReviews(p) {
    const r = reviews[p.id], pane = $('#pane-reviews');
    pane.innerHTML = `
      <h2 class="h-bold">Ratings and Reviews</h2>
      ${stars(r ? r.stars : 0)}
      ${r ? `<blockquote>${esc(r.text)}<small>Your review, saved on this device only</small></blockquote>` : ''}
      <button type="button" class="chip chip-center" aria-expanded="false">${r ? 'Edit your Review' : 'Write your Review'}</button>
      <form class="review-form" hidden>
        <fieldset><legend>Your rating</legend>${[1, 2, 3, 4, 5].map(i => `<label><input type="radio" name="stars" value="${i}" required ${r && r.stars === i ? 'checked' : ''} /><span>${i}</span></label>`).join('')}</fieldset>
        <label>Your review<textarea name="text" rows="4" required maxlength="600">${r ? esc(r.text) : ''}</textarea></label>
        <button type="submit" class="pill pill-black">Save Review</button>
      </form>`;
    const form = $('form', pane), open = $('.chip', pane);
    open.addEventListener('click', () => { form.hidden = !form.hidden; open.setAttribute('aria-expanded', !form.hidden); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      reviews[p.id] = { stars: +form.elements.stars.value, text: form.elements.text.value.trim() };
      store.set('jinjex-reviews', reviews);
      $('.chip-wide .stars', view).outerHTML = stars(reviews[p.id].stars);
      renderReviews(p);
      $('.chip', pane).focus();
      toast('Review saved on this device');
    });
  }

  /* ---------- Pre-orders ---------- */
  function timeLeft(p) {
    const m = Math.floor((new Date(p.closes) - Date.now()) / 60000);
    if (m <= 0) return 'Closed';
    const d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60);
    return d ? `${d}d ${h}h` : `${h}:${String(m % 60).padStart(2, '0')}`;
  }
  const timer = p => `<span class="timer"><span class="sr-only">Time left: </span><span data-timer="${p.id}">${timeLeft(p)}</span></span>`;
  function preButton(p, cls) {
    const on = Pre.has(p.id), closed = timeLeft(p) === 'Closed';
    if (!on && !closed) return `<a class="pill ${cls}" href="#/checkout/${p.id}" style="--bg:${p.accent}">Prestige Pre-order</a>`;
    return `<button type="button" class="pill ${cls}" data-pre="${p.id}" style="--bg:${p.accent}" ${closed && !on ? 'disabled' : ''}>${on ? 'Cancel Pre Order' : 'Pre-order Closed'}</button>`;
  }
  function startTimers() {
    const t = setInterval(() => $$('[data-timer]', view).forEach(el => { el.textContent = timeLeft(byPreorder[el.dataset.timer]); }), 15000);
    return () => clearInterval(t);
  }

  function renderPreorder(p) {
    view.innerHTML = `
      <div class="paper page">
        <div class="split">
          <div class="round-hero tall"><img src="${p.hero}" alt="${esc(p.name)} campaign" style="object-position:50% 20%" />${tierPill(p.tier)}</div>
          <div class="intro">
            <h1>${esc(p.name)}</h1><p>${esc(p.desc)}</p>
            ${p.highlights.length ? `<h2 class="h-bold">Parallel Highlights</h2>
              <div class="hl-strip" tabindex="0" role="group" aria-label="Highlights, scroll sideways">${p.highlights.map(highlight).join('')}</div>
              <div class="player"><button type="button" class="play" aria-label="Play highlights"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M6 3l15 9-15 9z"/><path class="i-pause" d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button>
              <div class="player-dots">${p.highlights.map((h, i) => `<button type="button" aria-label="${esc(h.text)}" aria-current="${!i}"></button>`).join('')}</div></div>` : ''}
            <h2 class="h-bold center">Anticipate elegance with Grace</h2>
            <p class="pre-row"><span>Limited to ${p.limit}</span>${timer(p)}</p>
            ${preButton(p, 'pill-black')}
            <a class="pill pill-line" href="#/preorders">Explore More</a>
          </div>
        </div>
        ${footer()}
      </div>`;
    const stopTimers = startTimers(), strip = $('.hl-strip', view);
    if (!strip) return stopTimers;
    const cards = $$('.hl', strip), dots = $$('.player-dots button', view), play = $('.play', view);
    let i = 0, loop = null;
    const go = n => {
      i = n % cards.length;
      dots.forEach((d, k) => d.setAttribute('aria-current', k === i));
      cards.forEach((c, k) => c.classList.toggle('lit', k === i));
      strip.scrollTo({ left: cards[i].offsetLeft - strip.offsetLeft, behavior: reduced ? 'auto' : 'smooth' });
    };
    const stop = () => { clearInterval(loop); loop = null; play.classList.remove('on'); play.setAttribute('aria-label', 'Play highlights'); };
    play.addEventListener('click', () => {
      if (loop) { stop(); return; }
      play.classList.add('on');
      play.setAttribute('aria-label', 'Pause highlights');
      go(i + 1);
      loop = setInterval(() => go(i + 1), 2200);
    });
    dots.forEach((d, k) => d.addEventListener('click', () => { stop(); go(k); }));
    return () => { stopTimers(); stop(); };
  }

  function renderPreorders() {
    view.innerHTML = `
      <div class="paper page">
        <h1 class="sr-only">Pre Orders</h1>
        <section class="block pre-list">
          ${PREORDERS.map(p => `
            <article class="pre-card">
              <a href="#/preorder/${p.id}" aria-label="See ${esc(p.name)}"><img src="${p.thumb}" alt="" /></a>
              <div><h2>${esc(p.name)}</h2><p class="pre-row"><span>Limited to ${p.limit}</span>${timer(p)}</p>${preButton(p, 'pill-accent')}</div>
            </article>`).join('')}
        </section>
        ${footer()}
      </div>`;
    return startTimers();
  }

  /* ---------- Checkout and orders ----------
     The customer fills in their details, the order is written into a WhatsApp message, and a
     copy is kept on their device. It reaches us only when they press send in WhatsApp. */
  let orders = store.get('jinjex-orders', []);
  let customer = store.get('jinjex-customer', {});   // saved on the device only if they ask us to

  const orderLine = it => {
    const p = byProduct[it.id] || byPreorder[it.id] || { name: it.id };
    const c = COLORS.find(x => x.id === it.color);
    return { name: p.name, detail: [c && c.name, `size ${it.size}`, `quantity ${it.qty}`].filter(Boolean).join(', '), price: it.price ? naira(it.price * it.qty) : '' };
  };
  function orderText(o) {
    const lines = o.items.map((it, k) => {
      const l = orderLine(it);
      return `${k + 1}. *${l.name}*\n   ${l.detail}${l.price ? '\n   ' + l.price : ''}`;
    });
    return [
      `Hello JINJEX, I would like to ${o.pre ? 'pre-order' : 'order'}:`,
      `Order ${o.no}`,
      lines.join('\n\n'),
      o.total ? `*Subtotal: ${naira(o.total)}*` : '',
      `Name: ${customer.name || ''}\nPhone: ${customer.phone || ''}\nDelivery address: ${[customer.address, customer.state].filter(Boolean).join(', ')}`,
      o.note ? `Note: ${o.note}` : ''
    ].filter(Boolean).join('\n\n');
  }
  const orderCard = o => `
    <article class="order">
      <p class="order-top"><b>${esc(o.no)}</b><span>${new Date(o.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span></p>
      <ul>${o.items.map(it => { const l = orderLine(it); return `<li><span>${esc(l.name)}<small>${esc(l.detail)}</small></span><span>${l.price}</span></li>`; }).join('')}</ul>
      ${o.total ? `<p class="order-total"><span>Subtotal</span><b>${naira(o.total)}</b></p>` : '<p class="order-total"><span>Pre-order</span></p>'}
      <a class="pill pill-black" href="${esc(whatsapp(orderText(o)))}" target="_blank" rel="noopener">Open in WhatsApp</a>
      ${o.pre ? '' : `<button type="button" class="pill pill-line" data-again="${esc(o.no)}">Order Again</button>`}
    </article>`;

  function newOrderNo() {
    const d = new Date(), pad = n => String(n).padStart(2, '0');
    const tail = Array.from(crypto.getRandomValues(new Uint8Array(4)), n => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n % 32]).join('');
    return `JX-${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${tail}`;
  }

  function summary() {
    const el = $('.summary', view);
    if (!el) return;
    if (!Bag.count()) { renderCheckout(); return; }
    el.innerHTML = `${Bag.items().map(it => { const l = orderLine({ ...it, price: byProduct[it.id].price }); return `<li><span>${esc(l.name)}<small>${esc(l.detail)}</small></span><span>${l.price}</span></li>`; }).join('')}
      <li class="sum-total"><span>Subtotal<small>Delivery is agreed in the chat</small></span><b>${naira(Bag.total())}</b></li>`;
  }

  function renderCheckout(pre) {
    if (!pre && !Bag.count()) {
      view.innerHTML = `<div class="paper page"><section class="block narrow center"><h1 class="h-lg">Your cart is empty</h1>
        <p class="soft">Add a piece and come back to check out.</p><a class="pill pill-line more" href="#/shop">Go to the Shop</a></section>${footer()}</div>`;
      return;
    }
    if (pre && timeLeft(pre) === 'Closed') { location.replace(`#/preorder/${pre.id}`); return; }
    const field = (name, label, attrs) => `<label>${label}<input name="${name}" required value="${esc(customer[name] || '')}" ${attrs} /></label>`;
    view.innerHTML = `
      <div class="paper page">
        <form class="block narrow checkout">
          <h1 class="h-lg center">${pre ? `Pre-order ${esc(pre.name)}` : 'Checkout'}</h1>
          ${pre ? `<p class="pre-row"><span>Limited to ${pre.limit}</span>${timer(pre)}</p>
            <fieldset><legend>Size</legend>${SIZES.map(s => `<label><input type="radio" name="size" value="${s}" required /><span>${s}</span></label>`).join('')}</fieldset>`
            : '<ul class="summary"></ul>'}
          ${field('name', 'Full name', 'autocomplete="name" maxlength="80"')}
          ${field('phone', 'Phone number', 'type="tel" inputmode="tel" autocomplete="tel" maxlength="20" pattern="[+]?[0-9 \\-]{7,20}" title="Numbers only, for example 0800 000 0000"')}
          ${field('address', 'Delivery address', 'autocomplete="street-address" maxlength="200"')}
          ${field('state', 'City and state', 'autocomplete="address-level2" maxlength="80"')}
          <label>Note (optional)<textarea name="note" rows="2" maxlength="300"></textarea></label>
          <label class="check"><input type="checkbox" name="remember" ${store.get('jinjex-customer', null) ? 'checked' : ''} /><span>Remember my details on this device</span></label>
          <button type="submit" class="pill pill-black">Send Order on WhatsApp</button>
          <p class="soft center small">WhatsApp opens with your order written out. Press send there to place it.</p>
        </form>
        ${footer()}
      </div>`;
    if (!pre) summary();
    $('.checkout', view).addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target.elements;
      customer = Object.fromEntries(['name', 'phone', 'address', 'state'].map(k => [k, f[k].value.trim()]));
      if (Object.values(customer).some(v => !v)) { toast('Please fill in every detail'); return; }
      if (f.remember.checked) store.set('jinjex-customer', customer); else store.drop('jinjex-customer');
      const o = {
        no: newOrderNo(), date: Date.now(), pre: !!pre, note: f.note.value.trim(), total: pre ? 0 : Bag.total(),
        items: pre ? [{ id: pre.id, size: f.size.value, qty: 1 }] : Bag.items().map(it => ({ ...it, price: byProduct[it.id].price }))
      };
      orders = [o, ...orders].slice(0, 30);
      store.set('jinjex-orders', orders);
      window.open(whatsapp(orderText(o)), '_blank', 'noopener');
      location.hash = `#/order/${o.no}`;   // leave the form first, then empty the cart
      if (pre) Pre.set(pre.id, true); else Bag.clear();
    });
    return pre ? startTimers() : undefined;
  }

  function renderOrder(o) {
    view.innerHTML = `
      <div class="paper page"><section class="block narrow">
        <h1 class="h-lg center">One last step</h1>
        <p class="center">Press send in WhatsApp to place this order. If WhatsApp didn't open, use the button below.</p>
        ${orderCard(o)}
        <p class="center"><a class="contact" href="#/orders">See all my orders</a></p>
      </section>${footer()}</div>`;
  }
  function renderOrders() {
    view.innerHTML = `
      <div class="paper page"><section class="block narrow">
        <h1 class="h-lg center">My Orders</h1>
        <p class="soft center">${orders.length ? 'Orders started on this device. For updates, message us in your WhatsApp chat.' : 'Orders you start on this device will show here.'}</p>
        ${orders.map(orderCard).join('') || '<a class="pill pill-line more" href="#/shop">Go to the Shop</a>'}
      </section>${footer()}</div>`;
  }
  function orderAgain(no) {
    const o = orders.find(x => x.no === no), left = o.items.filter(it => byProduct[it.id]);
    let added = 0;
    left.forEach(it => { for (let n = 0; n < it.qty; n++) if (Bag.add(it.id, it.size, it.color)) added++; else break; });
    if (added) openPanel('bag'); else if (!left.length) toast('These pieces are no longer available');
  }

  /* ---------- Service, About, Account ---------- */
  function renderService() {
    view.innerHTML = `<div class="paper page"><div class="block narrow">${services('h1')}</div>${recentlyViewed()}${footer()}</div>`;
  }

  function renderAbout() {
    view.innerHTML = `
      <div class="paper page">
        <section class="block narrow center about">
          <h1 class="h-lg">About JinJex</h1>
          <p>${TAGLINE}</p>
          <p class="soft">Every piece carries one of three seals.</p>
          <ul class="seals">${Object.entries(TIERS).map(([t, x]) => `
            <li><span class="seal"><img src="${IMG + x.emblem}" alt="" /></span><strong>${x.name}</strong><span>${COLLECTIONS.filter(c => c.tier === t).map(c => `<a href="#/collection/${c.id}">${c.name}</a>`).join(', ')}</span></li>`).join('')}</ul>
        </section>
        ${footer()}
      </div>`;
  }

  function renderAccount() {
    const rows = [['My Orders', '#/orders', orders.length], ['Wishlist', '#/wishlist', Wish.ids.length], ['Pre Orders', '#/preorders', Pre.ids.length]];
    view.innerHTML = `
      <div class="paper page">
        <section class="block narrow">
          <h1 class="h-lg center">My Account</h1>
          <p class="soft center">Member sign-in isn't open yet. Everything below is saved on this device.</p>
          <ul class="rows">${rows.map(([t, h, n]) => `<li><a href="${h}"><span>${t}</span><span>${n}</span></a></li>`).join('')}
            <li><button type="button" data-open="bag"><span>Prestige Cart</span><span>${Bag.count()}</span></button></li>
            <li class="get-app"><button type="button" data-install><span>Get the App</span><span aria-hidden="true">+</span></button></li></ul>
          ${store.get('jinjex-customer', null) ? '<button type="button" class="text-btn" data-forget>Delete my saved delivery details</button>' : ''}
        </section>
        ${recentlyViewed()}
        ${footer()}
      </div>`;
  }

  function renderNotFound() {
    view.innerHTML = `
      <div class="paper page"><section class="block narrow center"><h1 class="h-lg">Page not found</h1>
        <p class="soft">This page has moved or no longer exists.</p><a class="pill pill-line more" href="#/shop">Go to the Shop</a></section>${footer()}</div>`;
  }

  /* =========================================================
     ROUTER
     ========================================================= */
  let cleanup = null, routed = false;
  const header = $('.site-header');
  function onScroll() {
    header.classList.toggle('solid', window.scrollY > 40);
    document.documentElement.style.setProperty('--blur', Math.min(1, Math.max(0, window.scrollY / 140)).toFixed(2));   // deepens as you scroll
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    closePanels(true);
    pdp = null;
    const [page = '', id] = location.hash.replace(/^#\/?/, '').split('/');
    const c = byCollection[id], p = byProduct[id], pre = byPreorder[id], order = orders.find(o => o.no === id);
    let title = '', bar = 'grey', menu = page ? '' : 'Home', out;
    if (!page) out = renderHome();
    else if (page === 'collection' && c) { title = `${c.name} Collection`; bar = c.layout === 'colors' ? 'light' : 'dark'; menu = 'Shop'; renderCollection(c); }
    else if (page === 'product' && p) { title = `${byCollection[p.c].name} Collection`; bar = 'dark'; menu = 'Shop'; renderProduct(p); }
    else if (page === 'new') { title = `${PREORDERS[0].name} New Collection`; bar = 'dark'; menu = 'New'; out = renderPreorder(PREORDERS[0]); }
    else if (page === 'preorder' && pre) { title = `${pre.name} New Collection`; bar = 'dark'; menu = 'Pre Orders'; out = renderPreorder(pre); }
    else if (page === 'preorders') { title = menu = 'Pre Orders'; out = renderPreorders(); }
    else if (page === 'shop') { title = menu = 'Shop'; renderShop(); }
    else if (page === 'checkout' && (!id || pre)) { title = pre ? 'Pre Orders' : 'Checkout'; menu = pre ? title : ''; out = renderCheckout(pre); }
    else if (page === 'orders') { title = 'My Orders'; menu = 'My Account'; renderOrders(); }
    else if (page === 'order' && order) { title = 'Your Order'; renderOrder(order); }
    else if (page === 'wishlist') { title = menu = 'Wishlist'; renderWishlist(); }
    else if (page === 'service') { title = menu = 'Service'; renderService(); }
    else if (page === 'about' || page === 'house') { title = menu = 'About'; renderAbout(); }
    else if (page === 'account') { title = menu = 'My Account'; renderAccount(); }
    else { title = 'Not Found'; renderNotFound(); }
    cleanup = out || null;

    document.body.dataset.page = page || 'home';
    document.body.dataset.bar = page ? bar : 'home';
    $('meta[name=theme-color]').content = { grey: '#4a4a4a', dark: '#1f1f1f', light: '#8c8c8c' }[page && bar] || '#000000';   // phone status bar
    $('.header-title').textContent = title;
    document.title = page ? `${page === 'product' && p ? p.name : title} | ${BRAND}` : `${BRAND} — Maison of Prestige`;
    $('.menu-list').innerHTML = MENU.map(([t, h]) => `<li><a href="${h}" data-close ${t === menu ? 'aria-current="page"' : ''}>${t}</a></li>`).join('');

    window.scrollTo({ top: 0, behavior: 'instant' });
    if (routed) view.focus({ preventScroll: true });   // for keyboard and screen-reader users
    routed = true;
    onScroll();
  }

  /* =========================================================
     PANELS
     ========================================================= */
  const BACKGROUND = [header, view];   // made inert while a dialog is open
  let lastFocus = null, openEl = null;
  const setInert = on => BACKGROUND.forEach(el => el.toggleAttribute('inert', on));
  const setExpanded = (name, on) => $$(`.site-header [data-open="${name}"]`).forEach(b => b.setAttribute('aria-expanded', on));

  function openPanel(name) {
    const p = $('#panel-' + name);
    if (!p) return;
    const returnTo = openEl ? lastFocus : document.activeElement;
    closePanels(true);
    lastFocus = returnTo;
    openEl = p;
    if (name === 'search') renderSearch($('#search-input').value = '');
    if (name === 'bag') Bag.render();
    if (name === 'sizes') renderSizes();
    if (name === 'install') renderInstall();
    p.classList.add('open');
    p.removeAttribute('inert');
    setExpanded(name, true);
    setInert(true);
    document.body.classList.add('panel-open', 'scrim-on');
    setTimeout(() => { if (openEl === p) (name === 'search' ? $('#search-input') : $('.panel-close', p)).focus(); }, 80);
  }
  function closePanels(silent) {
    $$('.panel.open, .overlay.open, .sheet.open').forEach(p => {
      p.classList.remove('open');
      p.setAttribute('inert', '');
      setExpanded(p.id.replace('panel-', ''), false);
    });
    openEl = null;
    if (pdp) pdp.buying = false;
    setInert(false);
    document.body.classList.remove('panel-open', 'scrim-on');
    if (!silent && lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    lastFocus = null;
  }

  function renderSizes() {
    $('.size-options').innerHTML = SIZES.map(s => `<button type="button" data-size="${s}" aria-pressed="${!!pdp && pdp.size === s}">${s}</button>`).join('');
  }

  document.addEventListener('click', e => {
    const t = sel => e.target.closest(sel);
    let el;
    if ((el = t('[data-wish]'))) {
      const on = Wish.toggle(el.dataset.wish);
      $$(`[data-wish="${el.dataset.wish}"]`).forEach(b => b.setAttribute('aria-pressed', on));
      toast(on ? 'Added to your wishlist' : 'Removed from your wishlist');
      if (!on && document.body.dataset.page === 'wishlist') renderWishlist();
    } else if ((el = t('[data-size]')) && pdp) {
      const buying = pdp.buying;
      pdp.size = el.dataset.size;
      $('[data-open=sizes]', view).textContent = 'Size ' + pdp.size;
      closePanels();
      if (buying) buy();
    } else if ((el = t('[data-pre]'))) {
      const p = byPreorder[el.dataset.pre];   // only the cancel button carries data-pre
      Pre.set(p.id, false);
      window.open(whatsapp(`Hello JINJEX, please cancel my pre-order of *${p.name}*.\n\nName: ${customer.name || ''}`), '_blank', 'noopener');
      el.outerHTML = preButton(p, el.classList.contains('pill-accent') ? 'pill-accent' : 'pill-black');
      view.focus({ preventScroll: true });
      toast('Press send in WhatsApp to cancel your pre-order');
    } else if (t('[data-install]')) install();
    else if ((el = t('[data-again]'))) orderAgain(el.dataset.again);
    else if (t('[data-forget]')) { store.drop('jinjex-customer'); customer = {}; renderAccount(); toast('Your details were deleted'); }
    else if ((el = t('[data-soon]'))) { e.preventDefault(); toast(el.dataset.soon); }
    else if ((el = t('[data-open]'))) { e.preventDefault(); openPanel(el.dataset.open); }
    else if (t('[data-close]')) closePanels();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && openEl) { closePanels(); return; }
    if (e.key !== 'Tab' || !openEl) return;
    const f = $$('a[href], button:not([disabled]), input', openEl).filter(el => el.offsetParent !== null);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  document.addEventListener('submit', e => {
    if (!e.target.matches('[data-signup]')) return;
    e.preventDefault();
    toast("Email sign-up isn't open yet");   // nothing is stored until a mailing list is connected
  });

  /* ---------- Add to Home Screen ---------- */
  const standalone = matchMedia('(display-mode: standalone)');
  const markInstalled = on => document.body.classList.toggle('is-app', on);   // hides the install buttons
  markInstalled(standalone.matches || navigator.standalone === true);
  let installPrompt = null;   // Android and desktop Chrome/Edge hand us their own install dialog
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });
  window.addEventListener('appinstalled', () => { installPrompt = null; markInstalled(true); closePanels(); toast('JINJEX is on your device'); });

  async function install() {
    if (!installPrompt) { openPanel('install'); return; }
    const ask = installPrompt;
    installPrompt = null;   // each one can be used only once
    closePanels();
    try { await ask.prompt(); } catch { openPanel('install'); }
  }
  function renderInstall() {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    const inApp = /Instagram|FBAN|FBAV|TikTok|musical_ly/i.test(ua);   // these browsers cannot install apps
    const share = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>';
    const steps = [
      ...(inApp ? [`Open this page in ${ios ? 'Safari' : 'Chrome'}, using the menu in the corner`] : []),
      ...(ios ? [`Tap the Share button ${share} (it may be inside the ••• menu)`, 'Choose <b>Add to Home Screen</b>', 'Tap <b>Add</b>']
        : /Android/.test(ua) ? ['Open the browser menu <b>⋮</b>', 'Choose <b>Add to Home screen</b> or <b>Install app</b>', 'Confirm, and JINJEX appears with your apps']
        : ['On your phone, open <b>' + location.host + '</b>', 'On a computer, use the install icon in the address bar of Chrome or Edge'])
    ];
    $('.install-steps').innerHTML = steps.map(s => `<li><span>${s}</span></li>`).join('');
  }

  /* ---------- Search ---------- */
  function renderSearch(q) {
    q = q.trim().toLowerCase();
    const hits = PRODUCTS.filter(p => [p.name, byCollection[p.c].name, TIERS[byCollection[p.c].tier].name].some(s => s.toLowerCase().includes(q))).slice(0, 8);
    $('.search-results').innerHTML = hits.length ? hits.map(p => `
      <li><a href="#/product/${p.id}" data-close><span class="thumb">${photo(p.images[0], '')}</span><span>${esc(p.name)}<small>${esc(byCollection[p.c].name)} · ${naira(p.price)}</small></span></a></li>`).join('')
      : `<li class="empty">Nothing found for “${esc(q)}”.</li>`;
  }
  $('#search-input').addEventListener('input', e => renderSearch(e.target.value));

  /* =========================================================
     PRESTIGE CART
     ========================================================= */
  const Bag = (() => {
    const KEY = 'jinjex-bag', list = $('.bag-items'), countEl = $('.bag-count');
    const items = store.get(KEY, []).filter(it => byProduct[it.id]).map(it => ({ color: 'black', ...it }));
    const count = () => items.reduce((a, b) => a + b.qty, 0);
    const max = id => byProduct[id].limit || 10;
    const room = id => items.filter(it => it.id === id).reduce((a, b) => a + b.qty, 0) < max(id);
    const full = id => toast(`You can add up to ${max(id)} of this piece`);

    const total = () => items.reduce((a, it) => a + byProduct[it.id].price * it.qty, 0);

    function badge() { countEl.textContent = count(); countEl.hidden = !count(); }
    function save() { store.set(KEY, items); badge(); render(); summary(); }
    function clear() { items.length = 0; save(); }
    function add(id, size, col) {
      if (!room(id)) { full(id); return false; }
      const found = items.find(it => it.id === id && it.size === size && it.color === col);
      if (found) found.qty++;
      else items.push({ id, size, color: col, qty: 1 });
      items.sort((a, b) => PRODUCTS.indexOf(byProduct[a.id]) - PRODUCTS.indexOf(byProduct[b.id]) || SIZES.indexOf(a.size) - SIZES.indexOf(b.size));
      save();
      return true;
    }
    function render() {
      list.innerHTML = items.length ? items.map((it, k) => {
        const p = byProduct[it.id], c = COLORS.find(x => x.id === it.color) || COLORS[0];
        return `<li class="bag-item">
          <a class="bag-img" href="#/product/${p.id}" data-close>${photo(p.images[0], p.name)}</a>
          <div>
            <h3>${esc(p.name)}</h3>
            ${p.limit ? `<p class="bag-limit">Limited to ${p.limit}</p>` : ''}
            <p class="bag-line big"><span>${naira(p.price)}</span>${heart(p)}</p>
            <p class="bag-line"><span>Color</span><span class="dot-color" role="img" aria-label="${c.name}" style="--c:${c.hex}"></span></p>
            <p class="bag-line"><span>Sizes</span><b class="dot-size">${esc(it.size)}</b></p>
            <p class="bag-line qty"><span><button type="button" data-step="-1" data-k="${k}" aria-label="One less">−</button>${it.qty}<button type="button" data-step="1" data-k="${k}" aria-label="One more">+</button></span><button type="button" data-rm="${k}">Remove</button></p>
          </div></li>`;
      }).join('') : '<li class="bag-empty">Your cart is empty.</li>';
      $('.bag-subtotal').textContent = naira(total());
      $('.bag-total').hidden = $('#checkout-btn').hidden = !items.length;
    }
    list.addEventListener('click', e => {
      const b = e.target.closest('[data-step], [data-rm]');
      if (!b) return;
      const k = +(b.dataset.k ?? b.dataset.rm), it = items[k], step = +b.dataset.step;
      if (step === 1) { if (!room(it.id)) { full(it.id); return; } it.qty++; }
      else if (step === -1 && it.qty > 1) it.qty--;
      else items.splice(k, 1);
      save();
      ((step && $(`[data-step="${step}"][data-k="${k}"]`, list)) || $('#panel-bag .panel-close')).focus();
    });
    badge();
    return { add, render, count, total, clear, items: () => items };
  })();

  /* ---------- Boot ---------- */
  window.addEventListener('hashchange', route);
  route();

  // Offline support + "Add to Home Screen" (served over https or localhost only)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
