/* =========================================================
   JINJEX — owner dashboard
   ========================================================= */
(() => {
  'use strict';

  const { COLLECTIONS, PRODUCTS, PREORDERS } = window.JINJEX;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const naira = n => '₦' + Number(n).toLocaleString('en-NG');
  const app = $('#app'), editor = $('#editor');
  const STATUS = { new: 'New', confirmed: 'Confirmed', delivered: 'Delivered', cancelled: 'Cancelled' };
  const LAGOS = { timeZone: 'Africa/Lagos' };
  const when = d => new Date(d).toLocaleString('en-GB', { ...LAGOS, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  let data = null, tab = 'orders', show = '', find = '';

  let timer;
  function toast(msg, bad) {
    const t = $('.toast', editor.open ? editor : document) || $('.toast');
    t.textContent = msg;
    t.className = 'toast show' + (bad ? ' bad' : '');
    clearTimeout(timer);
    timer = setTimeout(() => { t.className = 'toast'; }, 4000);
  }

  async function call(body, url = '/api/admin') {
    const raw = body instanceof Blob;
    let res, out = {};
    try {
      res = await fetch(url, { method: 'POST', headers: { 'Content-Type': raw ? body.type : 'application/json' }, body: raw ? body : JSON.stringify(body) });
      out = await res.json();
    } catch { throw new Error('No connection. Check your internet and try again.'); }
    if (res.ok) return out;
    if (res.status === 401) { editor.close(); signIn(out.setup); }
    throw Object.assign(new Error(out.error || 'Something went wrong'), { status: res.status });
  }
  /** Runs a change with its button switched off, then shows the latest data. */
  async function act(btn, body, done) {
    btn.disabled = true;
    try {
      await call(body);
      editor.close();
      await load();
      if (done) toast(done);
      return true;
    } catch (err) { toast(err.message, true); } finally { btn.disabled = false; }
  }
  async function load() {
    data = await call({ do: 'state' });
    draw();
  }

  /* ---------- Sign in ---------- */
  function signIn(setup) {
    data = null;
    app.innerHTML = `
      <form class="sign">
        <img src="/assets/icons/icon-192.png" alt="JINJEX" width="84" height="84" />
        <h1>${setup ? 'Set up your dashboard' : 'Owner dashboard'}</h1>
        ${setup ? '<label>Setup code<input name="code" required autocomplete="off" autocapitalize="off" spellcheck="false" /></label>' : ''}
        <label>${setup ? 'Choose a password (10 characters or more)' : 'Password'}<input name="password" type="password" required ${setup ? 'minlength="10" autocomplete="new-password"' : 'autocomplete="current-password"'} /></label>
        <button class="main">${setup ? 'Save and open' : 'Sign in'}</button>
        <p><a href="/">Back to the shop</a></p>
      </form>`;
    const form = $('.sign');
    $('input', form).focus();
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const b = $('button', form), f = form.elements;
      b.disabled = true;
      try { await call({ do: setup ? 'setup' : 'login', code: f.code?.value, password: f.password.value }); await load(); }
      catch (err) { toast(err.message, true); b.disabled = false; }
    });
  }

  /* ---------- Page frame ---------- */
  function draw() {
    const fresh = data.orders.filter(o => o.status === 'new').length;
    app.innerHTML = `
      <header>
        <a class="brand" href="/" target="_blank" rel="noopener" aria-label="Open the shop">JINJEX</a>
        <nav>${[['orders', 'Orders'], ['pieces', 'Pieces'], ['settings', 'Settings']].map(([id, t]) =>
          `<button type="button" data-tab="${id}" ${tab === id ? 'aria-current="page"' : ''}>${t}${id === 'orders' && fresh ? `<b>${fresh}</b>` : ''}</button>`).join('')}</nav>
      </header>
      <div class="body"></div>`;
    ({ orders: drawOrders, pieces: drawPieces, settings: drawSettings })[tab]();
  }

  /* ---------- Orders ---------- */
  const chat = o => {
    const n = o.phone.replace(/\D/g, '').replace(/^0/, '234');
    return `https://wa.me/${n}?text=${encodeURIComponent(`Hello ${o.name}, this is JINJEX about your order ${o.no}. `)}`;
  };
  const steps = {   // what can be done next, the main action first
    new: [['confirmed', 'Confirm order'], ['cancelled', 'Cancel']],
    confirmed: [['delivered', 'Mark delivered'], ['cancelled', 'Cancel']],
    delivered: [['confirmed', 'Not delivered yet']],
    cancelled: [['new', 'Reopen']]
  };
  const orderCard = o => `
    <article class="order">
      <p class="top"><b>${esc(o.no)}</b><span class="tag ${o.status}">${STATUS[o.status]}</span></p>
      <p class="soft">${when(o.created_at)}${o.kind === 'preorder' ? ' · Pre-order' : ''}</p>
      <ul>${o.items.map(it => `<li><span>${it.qty} × ${esc(it.name)}<small>${[it.color, 'size ' + it.size].filter(Boolean).map(esc).join(', ')}</small></span><span>${it.price ? naira(it.price * it.qty) : ''}</span></li>`).join('')}</ul>
      ${o.total ? `<p class="top"><span>Subtotal</span><b>${naira(o.total)}</b></p>` : ''}
      ${o.seen_total !== null && o.seen_total !== o.total ? `<p class="warn">The customer's message may say ${naira(o.seen_total)}, because the price had just changed.</p>` : ''}
      <p class="who"><b>${esc(o.name)}</b><br>${esc(o.phone)}<br>${esc(o.address)}, ${esc(o.state)}${o.note ? `<br><i>“${esc(o.note)}”</i>` : ''}</p>
      <div class="acts">
        ${steps[o.status].map(([s, t], i) => `<button type="button" class="${i ? '' : 'main'}" data-status="${s}" data-no="${esc(o.no)}">${t}</button>`).join('')}
        <a class="btn" href="${esc(chat(o))}" target="_blank" rel="noopener">WhatsApp</a>
        ${o.status === 'cancelled' ? `<button type="button" class="danger" data-delete="${esc(o.no)}">Delete</button>` : ''}
      </div>
    </article>`;
  function drawOrders() {
    const count = s => data.orders.filter(o => o.status === s).length;
    $('.body').innerHTML = `
      <section class="stats">
        <p><b>${count('new')}</b>New orders</p>
        <p><b>${count('confirmed')}</b>To deliver</p>
        <p><b>${naira(data.sales.total)}</b>Confirmed this month (${data.sales.n})</p>
      </section>
      <div class="tools">
        <div class="chips">${[['', 'All'], ...Object.entries(STATUS)].map(([id, t]) => `<button type="button" data-show="${id}" aria-pressed="${show === id}">${t}</button>`).join('')}</div>
        <input type="search" placeholder="Name, phone or order number" aria-label="Find an order" value="${esc(find)}" />
      </div>
      <p class="soft hint">An order appears here when a customer opens WhatsApp from the checkout. Check that their message arrived before you confirm it. Confirming takes the pieces out of stock.</p>
      <div class="list"></div>`;
    const list = () => {
      const q = find.trim().toLowerCase();
      const hits = data.orders.filter(o => (!show || o.status === show) && (!q || [o.no, o.name, o.phone].some(x => x.toLowerCase().includes(q))));
      $('.list').innerHTML = hits.map(orderCard).join('') || `<p class="empty">${data.orders.length ? 'No orders match.' : 'No orders yet. They will show here as they come in.'}</p>`;
    };
    $('.tools input').addEventListener('input', e => { find = e.target.value; list(); });
    list();
  }

  /* ---------- Pieces ---------- */
  const builtIn = id => PRODUCTS.find(p => p.id === id) || PREORDERS.find(p => p.id === id);
  const photos = p => p.images?.length ? p.images : builtIn(p.id) ? [builtIn(p.id).thumb || builtIn(p.id).images[0].src] : [];
  const src = u => /^https:/.test(u) ? u : '/' + u;
  const row = p => `
    <button type="button" class="piece" data-edit="${esc(p.id)}">
      <img src="${esc(src(photos(p)[0] || 'assets/icons/icon-192.png'))}" alt="" loading="lazy" />
      <span><b>${esc(p.name)}</b><small>${p.kind === 'preorder' ? 'Closes ' + when(p.closes) : naira(p.price)}</small></span>
      <span class="state">${p.hidden ? '<i class="tag cancelled">Hidden</i>' : p.stock === 0 ? '<i class="tag new">Sold out</i>' : `<small>${p.stock === null ? 'Stock not counted' : p.stock + ' left'}</small>`}</span>
    </button>`;
  function drawPieces() {
    const group = (title, list) => list.length ? `<h2>${esc(title)}</h2><div class="pieces">${list.map(row).join('')}</div>` : '';
    const of = c => data.products.filter(p => p.collection === c && p.kind === 'product').sort((a, b) => a.price - b.price);
    $('.body').innerHTML = `
      <div class="tools"><p class="soft">Tap a piece to change its price, stock or photos.</p><button type="button" class="main" data-add>Add a piece</button></div>
      ${COLLECTIONS.map(c => group(c.name, of(c.id))).join('')}
      ${group('Pre Orders', data.products.filter(p => p.kind === 'preorder'))}`;
  }

  // Shrinks a photo before sending it. This also strips hidden data such as the place it was taken.
  async function shrink(file) {
    let bmp;
    try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { throw new Error('That file is not a photo this browser can open. Use JPG or PNG.'); }
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise(r => c.toBlob(r, 'image/jpeg', 0.86));
  }

  function edit(p) {
    const isNew = !p, pre = p?.kind === 'preorder';
    let images = p?.images ? [...p.images] : [], busy = 0;
    const num = (name, label, value, hint) => `<label>${label}<input name="${name}" type="number" inputmode="numeric" min="0" step="1" value="${value ?? ''}" ${hint ? `placeholder="${hint}"` : 'required'} /></label>`;
    editor.innerHTML = `
      <form>
        <div class="top"><h2 id="editor-title">${isNew ? 'Add a piece' : esc(p.name)}</h2><button type="button" class="x" data-x aria-label="Close">✕</button></div>
        ${isNew ? `<label>Collection<select name="collection">${COLLECTIONS.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>` : ''}
        <label>Name<input name="name" required maxlength="60" value="${esc(p?.name)}" /></label>
        ${pre ? `<label>Pre-orders close (Lagos time)<input name="closes" type="datetime-local" required value="${new Date(p.closes).toLocaleString('sv-SE', LAGOS).slice(0, 16).replace(' ', 'T')}" /></label>` : num('price', 'Price in naira (₦)', p?.price)}
        <div class="two">${num('stock', 'In stock now', p?.stock, 'Not counted')}${num('limit', 'Shown as “Limited to”', p?.limit, 'Not shown')}</div>
        <p class="soft">Leave stock empty if you don't want to count it. At 0 the piece shows as Sold Out.</p>
        <fieldset><legend>Photos (up to ${pre ? 1 : 4}, the first is the main one)</legend><div class="photos"></div></fieldset>
        <label class="tick"><input name="hidden" type="checkbox" ${p?.hidden ? 'checked' : ''} /> Hide from the shop</label>
        <button class="main save">${isNew ? 'Add to the shop' : 'Save changes'}</button>
        ${p?.custom ? '<button type="button" class="danger" data-remove>Delete this piece</button>' : ''}
      </form><div class="toast" role="status"></div>`;
    const form = $('form', editor), f = form.elements, max = pre ? 1 : 4;
    const drawPhotos = () => {
      $('.photos', editor).innerHTML = `${images.map((u, i) => `<span class="ph"><img src="${esc(u)}" alt="Photo ${i + 1}" />
          <button type="button" data-drop="${i}" aria-label="Remove photo ${i + 1}">✕</button>${i ? `<button type="button" class="first" data-first="${i}">Make main</button>` : ''}</span>`).join('')}
        ${!images.length && !isNew ? `<span class="ph"><img src="${esc(src(photos({ id: p.id })[0] || 'assets/icons/icon-192.png'))}" alt="Built-in photo" /><small>Built-in photo</small></span>` : ''}
        ${images.length < max ? `<label class="ph add">${busy ? 'Uploading…' : 'Add photo'}<input type="file" accept="image/*" ${max > 1 ? 'multiple' : ''} ${busy ? 'disabled' : ''} /></label>` : ''}`;
      $('.save', editor).disabled = !!busy;
    };
    drawPhotos();
    $('.photos', editor).addEventListener('change', async e => {
      const files = [...e.target.files].slice(0, max - images.length);
      busy = files.length;
      drawPhotos();
      for (const file of files) {
        try { images.push((await call(await shrink(file), '/api/photo')).url); } catch (err) { toast(err.message, true); }
        busy--;
        if (form.isConnected) drawPhotos();
      }
    });
    editor.onclick = e => {
      const t = e.target;
      if (t.closest('[data-x]') || t === editor) editor.close();
      else if (t.dataset.drop) { images.splice(+t.dataset.drop, 1); drawPhotos(); }
      else if (t.dataset.first) { images.unshift(...images.splice(+t.dataset.first, 1)); drawPhotos(); }
      else if (t.closest('[data-remove]') && confirm(`Delete ${p.name} for good?`)) act(t, { do: 'product-delete', id: p.id }, 'Piece deleted');
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      const n = k => f[k].value === '' ? null : Number(f[k].value);
      const b = { do: isNew ? 'product-add' : 'product-save', name: f.name.value, limit: n('limit'), hidden: f.hidden.checked, images: images.length ? images : null };
      // Only send stock if it was changed here, so a sale made meanwhile is not undone.
      if (isNew || n('stock') !== p.stock) b.stock = n('stock');
      if (isNew) b.collection = f.collection.value; else b.id = p.id;
      if (pre) b.closes = f.closes.value + ':00+01:00'; else b.price = n('price');
      act($('.save', editor), b, isNew ? 'Added to the shop' : 'Saved. The shop is updated.');
    });
    editor.showModal();
  }

  /* ---------- Settings ---------- */
  function drawSettings() {
    $('.body').innerHTML = `
      <form class="card">
        <h2>Change password</h2>
        <input type="text" autocomplete="username" value="JINJEX owner" hidden />
        <label>Current password<input name="current" type="password" required autocomplete="current-password" /></label>
        <label>New password (10 characters or more)<input name="next" type="password" required minlength="10" autocomplete="new-password" /></label>
        <button class="main">Change password</button>
        <p class="soft">This signs out every other device.</p>
      </form>
      <div class="card"><h2>Sign out</h2><p class="soft">Do this if you are on a shared phone or computer.</p><button type="button" data-out>Sign out</button></div>`;
    $('form.card').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target.elements;
      act($('button', e.target), { do: 'password', current: f.current.value, next: f.next.value }, 'Password changed');
    });
  }

  app.addEventListener('click', async e => {
    const t = e.target.closest('button');
    if (!t) return;
    const d = t.dataset;
    if (d.tab) { tab = d.tab; draw(); window.scrollTo(0, 0); }
    else if ('show' in d) { show = d.show; drawOrders(); }
    else if (d.status) {
      if (d.status === 'cancelled' && !confirm('Cancel this order? Any stock it took goes back.')) return;
      act(t, { do: 'order-status', no: d.no, status: d.status }, `Order ${STATUS[d.status].toLowerCase()}`);
    }
    else if (d.delete) { if (confirm('Delete this order and the customer details in it? This cannot be undone.')) act(t, { do: 'order-delete', no: d.delete }, 'Order deleted'); }
    else if (d.edit) edit(data.products.find(p => p.id === d.edit));
    else if ('add' in d) edit();
    else if ('out' in d) { try { await call({ do: 'logout' }); signIn(false); } catch (err) { toast(err.message, true); } }
  });

  // Looks for new orders while the dashboard is on screen, without disturbing what is being typed.
  async function poll() {
    if (document.hidden || !data || editor.open || tab !== 'orders' || /INPUT/.test(document.activeElement.tagName)) return;
    const had = new Set(data.orders.map(o => o.no)), y = window.scrollY;
    try { await load(); window.scrollTo(0, y); } catch { return; }
    const n = data.orders.filter(o => !had.has(o.no)).length;
    if (n) toast(`${n} new order${n > 1 ? 's' : ''}`);
  }
  setInterval(poll, 60000);
  document.addEventListener('visibilitychange', poll);

  load().catch(err => { if (err.status !== 401) { app.innerHTML = `<p class="loading">${esc(err.message)}</p>`; } });
})();
