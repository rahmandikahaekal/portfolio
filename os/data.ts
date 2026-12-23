export type Site = {
  lang: 'en' | 'id';
  name: string; role: string; location: string; badge: string; showBadge: boolean; tagline: string; about: string;
  photo: string; email: string; resumeUrl: string | null;
  city: { name: string; short: string; lat: number; lon: number; tz: string; tzLabel: string };
  github: string; githubUser: string; linkedin: string; repo: string;
  contributions: { total: number; days: { date: string; level: number }[] } | null;
  projects: { slug: string; title: string; summary: string; year: string; role: string; client: string; category: string; url: string | null; tags: string[]; featured: boolean; cover: string | null; body: string; work: string | null; workShows: 'role' | 'media' }[];
  posts: { slug: string; title: string; excerpt: string; date: string; category: string; cover: string | null; body: string }[];
  experience: { slug: string; company: string; period: string; role: string; summary: string; type: string; location: string; description: string; media: { title: string; image: string | null; url: string | null }[] }[];
  skills: { name: string; group: string }[];
};

export const apps = {
  finder: { name: 'Finder', icon: 'finder', w: 940, h: 560 },
  safari: { name: 'Safari', icon: 'safari', w: 860, h: 540 },
  blog: { name: 'Writing Log', icon: 'folder-documents', w: 740, h: 540 },
  contacts: { name: 'Contacts', icon: 'contacts', w: 640, h: 560 },
  notes: { name: 'Notes', icon: 'notes', w: 780, h: 500 },
  terminal: { name: 'Terminal', icon: 'terminal', w: 640, h: 420 },
  cv: { name: 'Preview', icon: 'preview', w: 740, h: 580 },
  mail: { name: 'Mail', icon: 'mail', w: 580, h: 460 },
  settings: { name: 'System Settings', icon: 'settings', w: 780, h: 540 },
  weather: { name: 'Weather', icon: 'weather', w: 340, h: 320 },
} as const;
export type AppId = keyof typeof apps;

export const routes: Partial<Record<AppId, string>> = { finder: '/projects', contacts: '/about', blog: '/blog', cv: '/resume' };
export function fromPath(path: string): { app: AppId; slug?: string } | null {
  const [, , section, slug] = path.split('/');
  const app = (Object.keys(routes) as AppId[]).find((k) => routes[k] === `/${section}`);
  return app ? { app, slug } : null;
}
export const icon = (name: string) => `/macos-icons/${name}.svg`;
