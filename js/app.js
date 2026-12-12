/* =========================================================
   JINJEX — app
   ========================================================= */
(() => {
  'use strict';

  /* ---------- Brand config (edit here) ---------- */
  const BRAND = 'JINJEX';
  const IMG = 'assets/img/';
  const money = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 });

  const COLLECTIONS = [
    {
      id: 'swagger', name: 'Swagger', tier: 'Lily Prestige', emblem: 'lily.png', img: 'swagger.jpg',
      accent: '#1c1c1c', pos: 'center 30%',
      line: 'Presence, before a word is spoken.',
      desc: 'Cut in heavyweight cotton and finished in onyx, Swagger is the uniform of quiet confidence — the Lily seal of the House stitched over the heart.'
    },
    {
      id: 'moments', name: 'Moments', tier: 'Diamond Prestige', emblem: 'diamond.png', img: 'moments.jpg',
      accent: '#4a1630', pos: 'center 40%',
      line: 'Made for the hour the sky turns to wine.',
      desc: 'Inspired by dusk over the city, Moments is drawn in deep plum and burnished ember — pieces for the evenings worth remembering.'
    },
    {
      id: 'albert', name: 'Albert', tier: 'Crown Prestige', emblem: 'crown.png', img: 'albert.jpg',
      accent: '#2c1658', pos: 'center 40%',
      line: 'Seen through the keyhole. Crowned in private.',
      desc: 'The highest tier of the House. Albert is numbered, limited and reserved for those who know where to look.'
    }
  ];
  const byCollection = Object.fromEntries(COLLECTIONS.map(c => [c.id, c]));

  // Prices climb with the tier: every Lily piece < every Diamond piece < every Crown piece.
  const PRODUCTS = [
    // Lily Prestige — Swagger (₦35k – ₦65k)
    { id: 'swagger-tee', c: 'swagger', name: 'Lily Seal Tee', price: 35000, pos: '50% 55%', z: 1.35 },
    { id: 'swagger-crew', c: 'swagger', name: 'Halo Crewneck', price: 48000, pos: '50% 20%', z: 1.25 },
    { id: 'spotlight-jogger', c: 'swagger', name: 'Spotlight Jogger', price: 52000, pos: '50% 92%', z: 1.1 },
    { id: 'swagger-hoodie', c: 'swagger', name: 'Swagger Hoodie — Onyx', price: 65000, pos: '50% 42%', z: 1.0, tag: 'Signature' },
    // Diamond Prestige — Moments (₦75k – ₦125k)
    { id: 'skyline-tee', c: 'moments', name: 'Skyline Tee', price: 75000, pos: '85% 50%', z: 1.3 },
    { id: 'horizon-cargo', c: 'moments', name: 'Horizon Cargo', price: 95000, pos: '50% 80%', z: 1.15 },
    { id: 'moments-hoodie', c: 'moments', name: 'Afterglow Hoodie', price: 110000, pos: '50% 45%', z: 1.0, tag: 'New' },
    { id: 'dusk-overshirt', c: 'moments', name: 'Dusk Overshirt', price: 125000, pos: '20% 55%', z: 1.4 },
    // Crown Prestige — Albert (₦150k – ₦250k)
    { id: 'crown-slide', c: 'albert', name: 'Crown Slide', price: 150000, pos: '55% 70%', z: 1.5 },
    { id: 'albert-lounge', c: 'albert', name: 'Albert Lounge Trouser', price: 185000, pos: '45% 62%', z: 1.35 },
    { id: 'lamplight-crew', c: 'albert', name: 'Lamplight Crewneck', price: 210000, pos: '85% 30%', z: 1.3 },
    { id: 'albert-hoodie', c: 'albert', name: 'Albert Keyhole Hoodie', price: 250000, pos: '40% 38%', z: 1.15, tag: 'Numbered' }
  ];
  // Enforce tier order (collection order) then price, whatever order items are added in above.
  const tierIndex = Object.fromEntries(COLLECTIONS.map((c, i) => [c.id, i]));
  PRODUCTS.sort((a, b) => tierIndex[a.c] - tierIndex[b.c] || a.price - b.price);
  const byProduct = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
  const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

  /* ---------- Helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
  };
  let toastTimer;
  function toast(msg) {
    const t = $('.toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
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
      ...COLLECTIONS.map(c => IMG + c.img),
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
     VIEWS
     ========================================================= */
  const view = $('#view');

  function productImg(p, cls = '') {
    const c = byCollection[p.c];
    return `<img class="${cls}" src="${IMG + c.img}" alt="${esc(p.name)}" loading="lazy" decoding="async"
      width="500" height="1000" style="object-position:${p.pos};--z:${p.z}" />`;
  }

  function card(p) {
    const c = byCollection[p.c];
    return `
      <a class="card reveal" href="#/product/${p.id}">
        <div class="card-media">
          ${productImg(p)}
          ${p.tag ? `<span class="card-tag">${esc(p.tag)}</span>` : ''}
        </div>
        <div class="card-body">
          <span class="eyebrow"><img src="${IMG + c.emblem}" alt="" />${esc(c.tier)}</span>
          <span class="card-name">${esc(p.name)}</span>
          <span class="card-price">${money.format(p.price)}</span>
        </div>
      </a>`;
  }

  function footer() {
    return `
      <footer class="site-footer">
        <div class="footer-emblems">
          ${COLLECTIONS.map(c => `<a href="#/collection/${c.id}" aria-label="${c.name}"><img src="${IMG + c.emblem}" alt="" /></a>`).join('')}
        </div>
        <form class="newsletter" data-newsletter>
          <input type="email" placeholder="Join the list for private drops" required aria-label="Email address" />
          <button type="submit">Join</button>
        </form>
        <nav class="footer-links">
          ${COLLECTIONS.map(c => `<a href="#/collection/${c.id}">${c.name}</a>`).join('')}
          <a href="#/house">The House</a>
          <a href="#/house#contact">Client Services</a>
        </nav>
        <p class="arise">ARISE</p>
        <p class="copy">© ${new Date().getFullYear()} ${BRAND}. All rights reserved.</p>
      </footer>`;
  }

  function tiersSection() {
    return `
      <section class="tiers">
        ${COLLECTIONS.map(c => `
          <a class="tier reveal" href="#/collection/${c.id}">
            <img src="${IMG + c.emblem}" alt="" />
            <h3>${esc(c.tier)}</h3>
            <p>${esc(c.line)}</p>
          </a>`).join('')}
      </section>`;
  }

  /* ---------- Home ---------- */
  function renderHome() {
    view.innerHTML = `
      <section class="hero" aria-roledescription="carousel" aria-label="Prestige collections">
        ${COLLECTIONS.map((c, i) => `
          <article class="slide${i === 0 ? ' active first' : ''}" aria-roledescription="slide" aria-label="${i + 1} of ${COLLECTIONS.length}">
            <div class="slide-backdrop" style="background-image:url('${IMG + c.img}')"></div>
            <img class="slide-img" src="${IMG + c.img}" alt="${esc(c.name)} campaign" style="object-position:${c.pos}" width="500" height="1000" ${i ? 'loading="lazy" decoding="async"' : 'fetchpriority="high"'} />
            <div class="slide-content">
              <h2 class="slide-title">${esc(c.name)}</h2>
              <p class="slide-sub">${esc(c.tier)}</p>
              <div><a class="btn btn-accent" style="--accent:${c.accent}" href="#/collection/${c.id}">Get Exclusive</a></div>
            </div>
          </article>`).join('')}
        <div class="hero-foot">
          <p class="arise">ARISE</p>
          <div class="dots">${COLLECTIONS.map((c, i) => `<button class="dot" aria-label="Show ${c.name}" data-i="${i}"><i></i></button>`).join('')}</div>
        </div>
        <div class="hero-counter"><span class="cur">01</span> / ${String(COLLECTIONS.length).padStart(2, '0')}</div>
      </section>
      <section class="section">
        ${COLLECTIONS.map(c => `
          <div class="tier-block">
            <div class="section-head">
              <h2><span class="eyebrow"><img src="${IMG + c.emblem}" alt="" />${esc(c.tier)}</span>${esc(c.name)}</h2>
              <a href="#/collection/${c.id}">View all</a>
            </div>
            <div class="grid">${PRODUCTS.filter(p => p.c === c.id).map(card).join('')}</div>
          </div>`).join('')}
      </section>
      ${tiersSection()}
      ${footer()}`;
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

  /* ---------- Collection ---------- */
  function renderCollection(id) {
    const c = byCollection[id];
    if (!c) return renderNotFound();
    const items = PRODUCTS.filter(p => p.c === id);
    view.innerHTML = `
      <div class="page page-enter">
        <section class="c-banner">
          <div class="slide-backdrop" style="background-image:url('${IMG + c.img}')"></div>
          <img class="slide-img" src="${IMG + c.img}" alt="${esc(c.name)} campaign" style="object-position:${c.pos}" />
          <div class="c-banner-text">
            <span class="eyebrow"><img src="${IMG + c.emblem}" alt="" />${esc(c.tier)}</span>
            <h1>${esc(c.name)}</h1>
            <p>${esc(c.desc)}</p>
          </div>
        </section>
        <section class="section">
          <div class="section-head">
            <h2>The Collection</h2>
            <label class="sort">
              <span>${items.length} pieces · Sort</span>
              <select id="sort-select" aria-label="Sort by price">
                <option value="asc">Price: low to high</option>
                <option value="desc">Price: high to low</option>
              </select>
            </label>
          </div>
          <div class="grid" id="collection-grid"></div>
        </section>
        ${tiersSection()}
        ${footer()}
      </div>`;

    const sel = $('#sort-select', view), grid = $('#collection-grid', view);
    sel.value = store.get('jinjex-sort', 'asc') === 'desc' ? 'desc' : 'asc';
    const draw = () => {
      const list = [...items].sort((a, b) => sel.value === 'desc' ? b.price - a.price : a.price - b.price);
      grid.innerHTML = list.map(card).join('');
      observeReveals();
    };
    sel.addEventListener('change', () => { store.set('jinjex-sort', sel.value); draw(); });
    draw();
  }

  /* ---------- Product ---------- */
  function renderProduct(id) {
    const p = byProduct[id];
    if (!p) return renderNotFound();
    const c = byCollection[p.c];
    const more = PRODUCTS.filter(x => x.c === p.c && x.id !== p.id);
    view.innerHTML = `
      <div class="page page-enter">
        <a class="back-link" href="#/collection/${c.id}">← ${esc(c.name)}</a>
        <section class="pdp">
          <div class="pdp-media">${productImg(p)}</div>
          <div class="pdp-info">
            <span class="eyebrow"><img src="${IMG + c.emblem}" alt="" />${esc(c.tier)}</span>
            <h1>${esc(p.name)}</h1>
            <div class="pdp-price">${money.format(p.price)}</div>
            <p class="pdp-desc">${esc(c.desc)}</p>
            <div class="opt-label"><span>Size · <span class="size-picked">Select</span></span><button class="link-btn" data-open="sizes">Size guide</button></div>
            <div class="sizes" role="radiogroup" aria-label="Size">${SIZES.map(s => `<button class="size" role="radio" aria-checked="false" data-size="${s}">${s}</button>`).join('')}</div>
            <div class="opt-label"><span>Quantity</span></div>
            <div class="qty qty-lg" aria-label="Quantity">
              <button data-q="-1" aria-label="Decrease quantity">−</button><output aria-live="polite">1</output><button data-q="1" aria-label="Increase quantity">+</button>
            </div>
            <div class="pdp-actions">
              <button class="btn btn-accent btn-block" style="--accent:${c.accent}" data-add="${p.id}">Add to Bag</button>
              <button class="btn btn-ghost btn-block" data-open="bag">View Bag</button>
              <button class="link-btn share-btn" data-share>Share this piece</button>
            </div>
            <div class="details">
              <details open><summary>Details</summary><p>Heavyweight cotton, garment dyed. Embroidered ${esc(c.tier)} emblem. Relaxed, dropped-shoulder fit — take your usual size.</p></details>
              <details><summary>Delivery &amp; Returns</summary><p>Complimentary delivery on orders over ${money.format(150000)}. Returns accepted within 14 days in original condition.</p></details>
              <details><summary>Care</summary><p>Wash cold, inside out. Do not tumble dry. Iron on reverse, avoiding the emblem.</p></details>
            </div>
          </div>
        </section>
        <section class="section">
          <div class="section-head"><h2>Also in ${esc(c.name)}</h2></div>
          <div class="grid">${more.map(card).join('')}</div>
        </section>
        ${footer()}
      </div>`;

    let size = null, qty = 1;
    $$('.size', view).forEach(b => b.addEventListener('click', () => {
      $$('.size', view).forEach(x => { x.classList.remove('selected'); x.setAttribute('aria-checked', 'false'); });
      b.classList.add('selected');
      b.setAttribute('aria-checked', 'true');
      size = b.dataset.size;
      $('.size-picked', view).textContent = size;
    }));
    const qOut = $('.qty-lg output', view);
    $$('[data-q]', view).forEach(b => b.addEventListener('click', () => {
      qty = Math.min(10, Math.max(1, qty + +b.dataset.q));
      qOut.textContent = qty;
    }));
    $('[data-add]', view).addEventListener('click', () => {
      if (!size) { toast('Please select a size'); $('.sizes', view).classList.add('nudge'); setTimeout(() => $('.sizes', view)?.classList.remove('nudge'), 600); return; }
      Bag.add(p.id, size, qty);
      toast(qty > 1 ? `${qty} added to your bag` : 'Added to your bag');
    });
    $('[data-share]', view).addEventListener('click', async () => {
      const data = { title: `${p.name} — ${BRAND}`, text: `${p.name} · ${c.tier}`, url: location.href };
      try {
        if (navigator.share) await navigator.share(data);
        else { await navigator.clipboard.writeText(location.href); toast('Link copied'); }
      } catch (err) { if (err && err.name !== 'AbortError') toast('Could not share'); }
    });
  }

  /* ---------- House ---------- */
  function renderHouse() {
    view.innerHTML = `
      <div class="page page-enter">
        <section class="house-hero">
          <img src="${IMG}logo.png" alt="${BRAND}" />
          <h1>The House of ${BRAND}</h1>
          <p>${BRAND} was built on a single word — <em>arise</em>. Every piece is issued under one of three seals:
          the Lily, the Diamond and the Crown. Each marks a tier of the House, and each is made in limited number.</p>
        </section>
        ${tiersSection()}
        <section class="section house-hero" id="contact">
          <h1 style="font-size:1.6rem">Client Services</h1>
          <p>For private appointments, sizing advice or order enquiries, write to the House and a client advisor will reply within one working day.</p>
          <p style="margin-top:28px"><a class="btn btn-ghost" href="mailto:hello@example.com">Write to us</a></p>
        </section>
        ${footer()}
      </div>`;
  }

  function renderNotFound() {
    view.innerHTML = `
      <div class="page page-enter">
        <section class="house-hero">
          <img src="${IMG}crown.png" alt="" style="width:60px" />
          <h1>Not Found</h1>
          <p>This piece has left the House.</p>
          <p style="margin-top:28px"><a class="btn btn-ghost" href="#/">Return Home</a></p>
        </section>
        ${footer()}
      </div>`;
  }

  /* ---------- Router ---------- */
  let cleanup = null, routed = false;
  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    closePanels();
    const raw = location.hash.replace(/^#/, '') || '/';
    const [path, anchor] = raw.split('#');
    const parts = path.split('/').filter(Boolean);
    let title = `${BRAND} — Maison of Prestige`;
    if (!parts.length) cleanup = renderHome() || null;
    else if (parts[0] === 'collection' && byCollection[parts[1]]) {
      const c = byCollection[parts[1]];
      title = `${c.name} — ${c.tier} | ${BRAND}`;
      renderCollection(parts[1]);
    } else if (parts[0] === 'product' && byProduct[parts[1]]) {
      const p = byProduct[parts[1]];
      title = `${p.name} — ${money.format(p.price)} | ${BRAND}`;
      renderProduct(parts[1]);
    } else if (parts[0] === 'house') { title = `The House | ${BRAND}`; renderHouse(); }
    else { title = `Not Found | ${BRAND}`; renderNotFound(); }
    document.title = title;

    const target = anchor && document.getElementById(anchor);
    if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 300);
    else window.scrollTo(0, 0);
    // Move focus to the new page for keyboard and screen-reader users (not on first load)
    if (routed) view.focus({ preventScroll: true });
    routed = true;
    observeReveals();
    onScroll();
  }

  /* ---------- Scroll reveal ---------- */
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      }), { rootMargin: '0px 0px -8% 0px' })
    : null;
  function observeReveals() {
    $$('.reveal', view).forEach((el, k) => {
      el.style.transitionDelay = (k % 4) * 0.08 + 's';
      io ? io.observe(el) : el.classList.add('in');
    });
  }

  /* ---------- Header state ---------- */
  const header = $('.site-header');
  function onScroll() { header.classList.toggle('solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* =========================================================
     PANELS
     ========================================================= */
  const DRAWERS = ['menu', 'bag'];
  const BACKGROUND = [$('.site-header'), $('#view')];   // made inert while a dialog is open
  let lastFocus = null, openEl = null;
  const setInert = on => BACKGROUND.forEach(el => { on ? el.setAttribute('inert', '') : el.removeAttribute('inert'); });
  const setExpanded = (name, on) => $$(`.site-header [data-open="${name}"]`).forEach(b => b.setAttribute('aria-expanded', on));

  function openPanel(name) {
    const p = $('#panel-' + name);
    if (!p) return;
    const returnTo = openEl ? lastFocus : document.activeElement;
    closePanels(true);
    lastFocus = returnTo;
    openEl = p;
    p.classList.add('open');
    p.removeAttribute('inert');
    setExpanded(name, true);
    setInert(true);
    document.body.classList.add('panel-open');
    if (DRAWERS.includes(name)) document.body.classList.add('scrim-on');
    if (name === 'search') { renderSearch(''); setTimeout(() => $('#search-input').focus(), 80); }
    else setTimeout(() => $('.panel-close', p).focus(), 80);
    if (name === 'bag') Bag.render();
  }
  function closePanels(silent) {
    $$('.panel.open, .overlay.open').forEach(p => {
      p.classList.remove('open');
      p.setAttribute('inert', '');
      setExpanded(p.id.replace('panel-', ''), false);
    });
    openEl = null;
    setInert(false);
    document.body.classList.remove('panel-open', 'scrim-on');
    if (!silent && lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    if (!silent) lastFocus = null;
  }

  document.addEventListener('click', e => {
    const open = e.target.closest('[data-open]');
    if (open) { e.preventDefault(); openPanel(open.dataset.open); return; }
    if (e.target.closest('[data-close]')) closePanels();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && openEl) { closePanels(); return; }
    if (e.key !== 'Tab' || !openEl) return;
    // Keep keyboard focus inside the open dialog
    const f = $$('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])', openEl)
      .filter(el => el.offsetParent !== null || el === document.activeElement);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  document.addEventListener('submit', e => {
    if (e.target.matches('[data-newsletter]')) {
      e.preventDefault();
      e.target.reset();
      toast('You are on the list');
    }
  });

  // Menu content
  $('.menu-collections').innerHTML = COLLECTIONS.map(c => `
    <li><a href="#/collection/${c.id}" data-close>
      <img src="${IMG + c.emblem}" alt="" />
      <span><strong>${esc(c.name)}</strong><small>${esc(c.tier)}</small></span>
    </a></li>`).join('');

  /* ---------- Search ---------- */
  const results = $('.search-results');
  function renderSearch(q) {
    q = q.trim().toLowerCase();
    const hits = PRODUCTS.filter(p => {
      const c = byCollection[p.c];
      return !q || [p.name, c.name, c.tier].some(s => s.toLowerCase().includes(q));
    }).slice(0, 8);
    results.innerHTML = hits.length ? hits.map(p => {
      const c = byCollection[p.c];
      return `<li><a href="#/product/${p.id}">
        ${productImg(p)}
        <span><div class="r-name">${esc(p.name)}</div><div class="r-meta">${esc(c.name)} · ${money.format(p.price)}</div></span>
      </a></li>`;
    }).join('') : `<li class="empty">Nothing found for “${esc(q)}”.</li>`;
  }
  $('#search-input').addEventListener('input', e => renderSearch(e.target.value));

  /* ---------- Account ---------- */
  $('#account-form').addEventListener('submit', e => {
    e.preventDefault();
    e.target.reset();
    closePanels();
    toast('Welcome to the Circle');
  });

  /* =========================================================
     BAG
     ========================================================= */
  const Bag = (() => {
    const KEY = 'jinjex-bag';
    let items = store.get(KEY, []).filter(it => byProduct[it.id]);
    const list = $('.bag-items');
    const countEl = $('.bag-count');

    function save() { store.set(KEY, items); badge(); render(); }
    function badge() {
      const n = items.reduce((a, b) => a + b.qty, 0);
      countEl.textContent = n;
      countEl.hidden = !n;
    }
    function add(id, size, n = 1) {
      const found = items.find(it => it.id === id && it.size === size);
      found ? (found.qty += n) : items.push({ id, size, qty: n });
      items.sort((a, b) => PRODUCTS.indexOf(byProduct[a.id]) - PRODUCTS.indexOf(byProduct[b.id]) || SIZES.indexOf(a.size) - SIZES.indexOf(b.size));
      save();
    }
    function render() {
      if (!items.length) {
        list.innerHTML = `<li class="bag-empty">Your bag is empty.<br />Begin with the <a href="#/collection/swagger" data-close style="text-decoration:underline">Swagger</a> collection.</li>`;
      } else {
        list.innerHTML = items.map((it, k) => {
          const p = byProduct[it.id];
          return `<li class="bag-item">
            ${productImg(p)}
            <div>
              <div class="b-name">${esc(p.name)}</div>
              <div class="b-meta">Size ${it.size} · ${money.format(p.price)}</div>
              <div class="qty"><button data-dec="${k}" aria-label="Decrease">−</button><span>${it.qty}</span><button data-inc="${k}" aria-label="Increase">+</button></div>
            </div>
            <button class="b-remove" data-rm="${k}">Remove</button>
          </li>`;
        }).join('');
      }
      const sub = items.reduce((a, it) => a + byProduct[it.id].price * it.qty, 0);
      $('.bag-subtotal').textContent = money.format(sub);
      $('#checkout-btn').disabled = !items.length;
    }
    list.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.inc) items[+b.dataset.inc].qty++;
      else if (b.dataset.dec) { const it = items[+b.dataset.dec]; if (--it.qty < 1) items.splice(+b.dataset.dec, 1); }
      else if (b.dataset.rm) items.splice(+b.dataset.rm, 1);
      else return;
      save();
    });
    $('#checkout-btn').addEventListener('click', () => toast('Checkout opens with the next drop'));
    badge();
    return { add, render };
  })();

  /* ---------- Boot ---------- */
  window.addEventListener('hashchange', route);
  route();

  // Offline support + "Add to Home Screen" (served over https or localhost only)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
