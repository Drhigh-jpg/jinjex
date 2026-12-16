import { invalidateByTag } from '@vercel/functions';

/** Makes a dashboard change show in the shop straight away. Without it the shop catches up within 10 minutes. */
export async function refreshShop() {
  try { await invalidateByTag('catalog'); } catch (err) { console.warn('Shop cache not cleared:', err.message); }
}
