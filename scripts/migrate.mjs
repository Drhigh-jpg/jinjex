// Creates the database tables and adds any catalogue pieces that are not there yet.
// Safe to run again: it never overwrites what was changed in the dashboard.
//   npm run migrate
import { neon } from '@neondatabase/serverless';
import '../js/catalog.js';

const sql = neon(process.env.DATABASE_URL);
const { PRODUCTS, PREORDERS } = globalThis.JINJEX;

await sql.transaction([
  sql`create table if not exists products (
    id text primary key, kind text not null check (kind in ('product', 'preorder')), collection text, name text not null,
    price int, edition int, stock int check (stock >= 0), hidden boolean not null default false, images jsonb, closes timestamptz,
    custom boolean not null default false, created_at timestamptz not null default clock_timestamp())`,
  sql`create table if not exists orders (
    no text primary key, created_at timestamptz not null default now(), kind text not null,
    status text not null default 'new' check (status in ('new', 'confirmed', 'delivered', 'cancelled')), stock_taken boolean not null default false,
    name text not null, phone text not null, address text not null, state text not null, note text not null default '',
    items jsonb not null, total int not null, seen_total int)`,
  sql`create index if not exists orders_recent on orders (created_at desc)`,
  sql`create table if not exists settings (key text primary key, value text not null)`,
  sql`create table if not exists sessions (token text primary key, expires timestamptz not null)`,
  sql`create table if not exists attempts (bucket text not null, at timestamptz not null default now())`,
  sql`create index if not exists attempts_bucket on attempts (bucket, at)`,
  ...PRODUCTS.map(p => sql`insert into products (id, kind, collection, name, price, edition, stock)
    values (${p.id}, 'product', ${p.c}, ${p.name}, ${p.price}, ${p.limit ?? null}, ${p.limit ?? null}) on conflict do nothing`),
  ...PREORDERS.map(p => sql`insert into products (id, kind, name, edition, stock, closes)
    values (${p.id}, 'preorder', ${p.name}, ${p.limit}, ${p.limit}, ${p.closes}) on conflict do nothing`)
]);
const [{ n }] = await sql`select count(*)::int n from products`;
console.log(`Database ready: ${n} pieces`);
