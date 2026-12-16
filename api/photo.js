// Stores one product photo for the signed-in owner and returns its address.
import { randomUUID } from 'node:crypto';
import { put } from '@vercel/blob';
import { Problem, handle, isOwner, json, sameSite } from './_lib.js';

const kindOf = b =>
  b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? ['jpg', 'image/jpeg']
  : b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' ? ['png', 'image/png']
  : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' ? ['webp', 'image/webp']
  : null;

export const POST = handle(async request => {
  sameSite(request);
  if (!(await isOwner(request))) throw new Problem(401, 'Please sign in');
  const body = Buffer.from(await request.arrayBuffer());
  if (body.length > 4000000) throw new Problem(413, 'That photo is too large');
  const kind = kindOf(body);   // judged by its contents, not its name
  if (!kind) throw new Problem(400, 'Use a JPG, PNG or WebP photo');
  const { url } = await put(`products/${randomUUID()}.${kind[0]}`, body, { access: 'public', contentType: kind[1] });
  return json({ url });
});
