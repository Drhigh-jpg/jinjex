import { dangerouslyDeleteByTag } from '@vercel/functions';

/** Makes a dashboard change show in the shop straight away: the next visit reads the database again.
 *  Without it the shop catches up within 10 minutes. */
export async function refreshShop() {
  try { await dangerouslyDeleteByTag('catalog'); } catch (err) { console.warn('Shop cache not cleared:', err.message); }
}
