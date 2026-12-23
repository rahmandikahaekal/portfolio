import { configured } from '../../../lib/admin-auth';

export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const { error, next } = await searchParams;
  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-br from-[#eef1ff] to-[#e0f7fb] p-5 text-sm text-[#2b2f42]">
      <form method="post" action="/admin/session" className="w-full max-w-sm rounded-3xl border border-[#e6e9f4] bg-white p-8 shadow-xl">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#4f46e5] to-[#06b6d4] font-extrabold text-white">RH</span>
        <h1 className="mt-5 text-2xl font-bold">Masuk Dashboard</h1>
        <p className="mt-1 text-[#71758a]">Portfolio Dashboard</p>
        {configured() ? (
          <>
            <input type="hidden" name="next" value={next ?? '/admin'} />
            <label className="mt-6 block font-semibold">
              Password
              <input type="password" name="password" required autoFocus autoComplete="current-password" className="mt-2 w-full rounded-xl border border-[#d9def0] px-3 py-2.5 font-normal outline-none focus:border-[#4f46e5]" />
            </label>
            {error && <p role="alert" className="mt-3 text-[#b91c1c]">Password salah.</p>}
            <button type="submit" className="mt-5 w-full rounded-xl bg-gradient-to-r from-[#4f46e5] to-[#6d5ef8] py-2.5 font-semibold text-white">Masuk</button>
          </>
        ) : (
          <p className="mt-6 rounded-xl bg-[#fef3c7] p-3 text-[#92400e]">Password belum diatur. Isi environment variable <code>ADMIN_PASSWORD</code>, lalu jalankan atau deploy ulang.</p>
        )}
      </form>
    </main>
  );
}
