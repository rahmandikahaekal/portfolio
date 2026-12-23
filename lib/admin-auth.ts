/* Kunci dashboard: password dari env ADMIN_PASSWORD, sesi berupa cookie bertanda tangan HMAC. */
export const COOKIE = 'pf-admin';
export const MAX_AGE = 60 * 60 * 24 * 7;

const enc = new TextEncoder();
async function hmac(data: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(process.env.ADMIN_PASSWORD!), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(data)))].map((b) => b.toString(16).padStart(2, '0')).join('');
}
// lama perbandingan tidak bergantung pada posisi karakter yang berbeda
function same(a: string, b: string) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length || 0);
  return diff === 0;
}

export const configured = () => !!process.env.ADMIN_PASSWORD;

export async function checkPassword(input: string) {
  return configured() && same(await hmac(input), await hmac(process.env.ADMIN_PASSWORD!));
}
export async function createSession() {
  const expires = String(Date.now() + MAX_AGE * 1000);
  return `${expires}.${await hmac(expires)}`;
}
export async function validSession(value: string | undefined) {
  if (!configured() || !value) return false;
  const [expires, signature = ''] = value.split('.');
  return Number(expires) > Date.now() && same(signature, await hmac(expires));
}
