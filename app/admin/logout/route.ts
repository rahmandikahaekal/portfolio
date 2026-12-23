import { COOKIE } from '../../../lib/admin-auth';

export function POST() {
  return new Response(null, { status: 303, headers: { Location: '/admin/login', 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0` } });
}
