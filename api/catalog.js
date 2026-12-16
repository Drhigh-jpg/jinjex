// What the shop shows: current names, prices, stock and photos.
import { handle, json, sql } from './_lib.js';

export const GET = handle(async () => {
  const rows = await sql`select id, kind, collection as c, name, price, edition as "limit", case when stock > 10 then 10 else stock end as stock, images, closes
                         from products where not hidden order by created_at, id`;
  // Cached at the edge; the dashboard clears it after every change (see _cache.js).
  return json({ items: rows }, 200, {
    'Cache-Control': 'public, max-age=0, must-revalidate',
    'Vercel-CDN-Cache-Control': 'max-age=600, stale-while-revalidate=60',
    'Vercel-Cache-Tag': 'catalog'
  });
});
