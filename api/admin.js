// The owner dashboard. Everything except "setup" and "login" needs a signed-in owner.
import { randomBytes } from 'node:crypto';
import { del } from '@vercel/blob';
import { Problem, checkPassword, endSession, handle, hashPassword, isOwner, json, note, readJson, sameSite, sameText, sql, startSession, tooMany } from './_lib.js';
import { refreshShop } from './_cache.js';
import '../js/catalog.js';

const COLLECTIONS = globalThis.JINJEX.COLLECTIONS.map(c => c.id);
const PHOTO = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/products\/[a-z0-9-]+\.(jpg|png|webp)$/;
const STATUSES = ['new', 'confirmed', 'delivered', 'cancelled'];

const storedPassword = async () => (await sql`select value from settings where key = 'password'`)[0]?.value;
function newPassword(pw) {
  if (typeof pw !== 'string' || pw.length < 10 || pw.length > 200) throw new Problem(400, 'Use a password of at least 10 characters');
  return hashPassword(pw);
}
const whole = (v, label, optional) => {
  if (optional && v === null) return null;
  if (!Number.isInteger(v) || v < 0 || v > 100000000) throw new Problem(400, `${label} must be a whole number`);
  return v;
};

function productFields(b, old) {
  const has = k => Object.hasOwn(b, k), f = { ...old };
  if (has('name')) {
    f.name = String(b.name).trim();
    if (!f.name || f.name.length > 60) throw new Problem(400, 'Give the piece a name (up to 60 letters)');
  }
  if (old.kind === 'product' && has('price')) {
    f.price = whole(b.price, 'Price');
    if (!f.price) throw new Problem(400, 'Give the piece a price');
  }
  if (has('limit')) f.edition = whole(b.limit, 'Limited to', true);
  if (has('hidden')) f.hidden = !!b.hidden;
  if (has('images')) {
    if (b.images !== null && (!Array.isArray(b.images) || b.images.length > 4 || b.images.some(u => !PHOTO.test(u)))) throw new Problem(400, 'Those photos could not be used');
    f.images = b.images?.length ? b.images : null;
  }
  if (old.kind === 'preorder' && has('closes')) {
    f.closes = new Date(b.closes);
    if (isNaN(f.closes)) throw new Problem(400, 'Choose a closing date');
  }
  return f;
}
const dropPhotos = async (before, after) => {
  const gone = (before || []).filter(u => PHOTO.test(u) && !(after || []).includes(u));
  if (gone.length) try { await del(gone); } catch (err) { console.warn('Old photos not removed:', err.message); }
};

const actions = {
  async state() {
    const [orders, products, [sales]] = await Promise.all([
      sql`select no, created_at, kind, status, name, phone, address, state, note, items, total, seen_total from orders order by created_at desc limit 500`,
      sql`select id, kind, collection, name, price, edition as "limit", stock, hidden, images, closes, custom from products order by created_at, id`,
      sql`select coalesce(sum(total), 0)::int as total, count(*)::int as n from orders where status in ('confirmed', 'delivered')
          and created_at >= date_trunc('month', now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos'`
    ]);
    return { orders, products, sales };
  },

  // Confirming takes the pieces out of stock; cancelling or going back to "new" returns them.
  // Each is one statement, so it happens completely or not at all.
  async 'order-status'({ no, status }) {
    if (!STATUSES.includes(status)) throw new Problem(400, 'Unknown status');
    const take = status === 'confirmed' || status === 'delivered';
    try {
      await sql`
        with was as (select no, stock_taken, items from orders where no = ${String(no)} for update),
        upd as (update orders o set status = ${status}, stock_taken = ${take} from was where o.no = was.no),
        lines as (select x->>'id' as id, sum((x->>'qty')::int)::int as qty from was, jsonb_array_elements(was.items) x where was.stock_taken <> ${take} group by 1)
        update products p set stock = p.stock ${take ? sql`-` : sql`+`} lines.qty from lines where p.id = lines.id and p.stock is not null`;
    } catch (err) {
      if (err.code === '23514') throw new Problem(409, 'Not enough stock left for this order. Update the stock first.');
      throw err;
    }
    await refreshShop();
  },
  async 'order-delete'({ no }) {
    await sql`delete from orders where no = ${String(no)}`;
  },

  async 'product-save'(b) {
    const [old] = await sql`select * from products where id = ${String(b.id)}`;
    if (!old) throw new Problem(404, 'That piece no longer exists');
    const f = productFields(b, old), setStock = Object.hasOwn(b, 'stock'), stock = setStock ? whole(b.stock, 'Stock', true) : null;
    await sql`update products set name = ${f.name}, price = ${f.price}, edition = ${f.edition}, hidden = ${f.hidden}, images = ${f.images && JSON.stringify(f.images)}::jsonb,
              closes = ${f.closes}, stock = case when ${setStock} then ${stock}::int else stock end where id = ${old.id}`;
    await dropPhotos(old.images, f.images);
    await refreshShop();
  },
  async 'product-add'(b) {
    if (!COLLECTIONS.includes(b.collection)) throw new Problem(400, 'Choose a collection');
    if (!b.images?.length) throw new Problem(400, 'Add at least one photo');
    const f = productFields({ name: '', price: 0, limit: null, ...b }, { kind: 'product', hidden: false });
    const slug = f.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'piece';
    await sql`insert into products (id, kind, collection, name, price, edition, stock, hidden, images, custom)
              values (${`${slug}-${randomBytes(3).toString('hex')}`}, 'product', ${b.collection}, ${f.name}, ${f.price}, ${f.edition}, ${whole(b.stock ?? null, 'Stock', true)}, ${f.hidden}, ${JSON.stringify(f.images)}::jsonb, true)`;
    await refreshShop();
  },
  async 'product-delete'({ id }) {
    const [gone] = await sql`delete from products where id = ${String(id)} and custom returning images`;
    if (!gone) throw new Problem(400, 'Original pieces can be hidden, not deleted');
    await dropPhotos(gone.images, []);
    await refreshShop();
  },

  async password({ current, next }, request) {
    if (await tooMany(request, 'login', 8, 15)) throw new Problem(429, 'Too many tries. Wait 15 minutes.');
    if (!checkPassword(String(current), await storedPassword())) { await note(request, 'login'); throw new Problem(403, 'Your current password is not right'); }
    const hash = newPassword(next);
    await sql.transaction([sql`update settings set value = ${hash} where key = 'password'`, sql`delete from sessions`]);   // signs out every device
    return json({ ok: true }, 200, await startSession());
  }
};

export const POST = handle(async request => {
  sameSite(request);
  const b = await readJson(request);

  if (b.do === 'setup' || b.do === 'login') {
    if (await tooMany(request, 'login', 8, 15)) throw new Problem(429, 'Too many tries. Wait 15 minutes.');
    const stored = await storedPassword();
    if (b.do === 'setup') {
      if (stored) throw new Problem(400, 'A password is already set. Sign in instead.');
      if (!process.env.SETUP_CODE || !sameText(String(b.code).trim(), process.env.SETUP_CODE)) { await note(request, 'login'); throw new Problem(403, 'That setup code is not right'); }
      const made = await sql`insert into settings (key, value) values ('password', ${newPassword(b.password)}) on conflict do nothing returning key`;
      if (!made.length) throw new Problem(400, 'A password is already set. Sign in instead.');
    } else if (!stored || !checkPassword(String(b.password), stored)) {
      await note(request, 'login');
      throw new Problem(403, 'That password is not right');
    }
    return json({ ok: true }, 200, await startSession());
  }

  if (!(await isOwner(request))) return json({ error: 'Please sign in', setup: !(await storedPassword()) }, 401);
  if (b.do === 'logout') return json({ ok: true }, 200, await endSession(request));
  if (typeof b.do !== 'string' || !Object.hasOwn(actions, b.do)) throw new Problem(400, 'Unknown action');
  const out = await actions[b.do](b, request);
  return out instanceof Response ? out : json(out || { ok: true });
});
