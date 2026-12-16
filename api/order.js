// Records an order in the dashboard when a customer opens WhatsApp from the checkout.
import { Problem, handle, json, note, readJson, sameSite, sql, tooMany } from './_lib.js';
import '../js/catalog.js';

const { SIZES, COLORS } = globalThis.JINJEX;
const text = (v, max, label) => {
  const s = typeof v === 'string' ? v.trim() : '';
  if (!s || s.length > max) throw new Problem(400, `Please check the ${label}`);
  return s;
};

export const POST = handle(async request => {
  sameSite(request);
  const b = await readJson(request);
  if (!/^JX-\d{6}-[A-Z2-9]{4}$/.test(b.no)) throw new Problem(400, 'Invalid order number');
  const c = b.customer || {};
  const name = text(c.name, 80, 'name'), phone = text(c.phone, 20, 'phone number');
  const address = text(c.address, 200, 'address'), state = text(c.state, 80, 'city and state');
  if (!/^\+?[0-9 -]{7,20}$/.test(phone)) throw new Problem(400, 'Please check the phone number');
  if (!Array.isArray(b.items) || !b.items.length || b.items.length > 20) throw new Problem(400, 'Invalid items');

  // Names and prices come from the database, never from the visitor's browser.
  const rows = await sql`select id, kind, name, price from products where id = any(${b.items.map(it => String(it?.id))})`;
  const kind = b.pre ? 'preorder' : 'product';
  const items = b.items.map(it => {
    const p = it && rows.find(r => r.id === it.id && r.kind === kind);
    const color = COLORS.find(x => x.id === it?.color);
    if (!p || !SIZES.includes(it.size) || !Number.isInteger(it.qty) || it.qty < 1 || it.qty > 20 || (kind === 'product' && !color)) throw new Problem(400, 'Invalid items');
    return { id: p.id, name: p.name, price: p.price, size: it.size, color: color ? color.name : null, qty: it.qty };
  });
  const total = items.reduce((a, it) => a + (it.price || 0) * it.qty, 0);
  const seen = Number.isInteger(b.total) && b.total >= 0 && b.total < 2e9 ? b.total : null;

  if (await tooMany(request, 'order', 30, 60)) throw new Problem(429, 'Too many orders from this connection');
  await note(request, 'order');
  await sql`insert into orders (no, kind, name, phone, address, state, note, items, total, seen_total)
            values (${b.no}, ${kind}, ${name}, ${phone}, ${address}, ${state}, ${String(b.note || '').trim().slice(0, 300)}, ${JSON.stringify(items)}, ${total}, ${seen})
            on conflict (no) do nothing`;   // a retry of the same order is ignored
  return json({ ok: true });
});
