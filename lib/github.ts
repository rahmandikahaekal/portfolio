export type Contributions = { total: number; days: { date: string; level: number }[] };

/** Grafik kontribusi publik GitHub, di-cache sehari. null kalau gagal diambil. */
export async function getContributions(profileUrl: string | null | undefined): Promise<Contributions | null> {
  const user = profileUrl?.match(/github\.com\/([\w-]+)/)?.[1];
  if (!user) return null;
  try {
    const res = await fetch(`https://github.com/users/${user}/contributions`, { next: { revalidate: 86400 } });
    if (!res.ok) return null;
    const html = await res.text();
    const days = [...html.matchAll(/data-date="([\d-]+)"[^>]*?data-level="(\d)"/g)]
      .map((m) => ({ date: m[1], level: Number(m[2]) }))
      .sort((a, b) => a.date.localeCompare(b.date));
    const total = html.match(/([\d,]+)\s+contributions?\s+in/)?.[1];
    if (!days.length || !total) return null;
    return { total: Number(total.replace(/,/g, '')), days };
  } catch {
    return null;
  }
}
