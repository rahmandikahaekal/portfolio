import { checkPassword, COOKIE, createSession, MAX_AGE } from '../../../lib/admin-auth';

const to = (location: string, cookie?: string) => new Response(null, { status: 303, headers: { Location: location, ...(cookie && { 'Set-Cookie': cookie }) } });

export async function POST(req: Request) {
  const form = await req.formData();
  const asked = String(form.get('next') ?? '');
  const next = /^\/(admin|keystatic)(\/|\?|$)/.test(asked) ? asked : '/admin';
  if (!(await checkPassword(String(form.get('password') ?? '')))) {
    await new Promise((r) => setTimeout(r, 1500)); // memperlambat tebak-tebakan
    return to(`/admin/login?error=1&next=${encodeURIComponent(next)}`);
  }
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return to(next, `${COOKIE}=${await createSession()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE}${secure}`);
}
