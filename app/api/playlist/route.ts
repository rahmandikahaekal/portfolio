/**
 * Daftar video sebuah playlist publik. Dipakai widget musik kalau YouTube
 * menolak menyematkan playlist-nya, padahal video di dalamnya bisa diputar.
 */
export async function GET(request: Request) {
  const list = new URL(request.url).searchParams.get('list') ?? '';
  if (!/^[\w-]{12,64}$/.test(list)) return Response.json({ ids: [] }, { status: 400 });
  try {
    const res = await fetch(`https://www.youtube.com/playlist?list=${list}`, {
      headers: { 'user-agent': 'Mozilla/5.0', 'accept-language': 'en', cookie: 'CONSENT=YES+1' },
      cache: 'no-store',
    });
    const html = await res.text();
    const found = html.matchAll(new RegExp(`"videoId":"([\\w-]{11})","playlistId":"${list}"`, 'g'));
    const ids = [...new Set([...found].map((m) => m[1]))];
    return Response.json({ ids }, { headers: ids.length ? { 'cache-control': 'public, max-age=600' } : {} });
  } catch {
    return Response.json({ ids: [] }, { status: 502 });
  }
}
