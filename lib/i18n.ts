export const locales = ['en', 'id'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export const localeNames: Record<Locale, string> = {
  en: 'English',
  id: 'Bahasa Indonesia',
};

export function isLocale(v: string): v is Locale {
  return (locales as readonly string[]).includes(v);
}

export type Bi = { en: string; id: string };
export const t = (v: Bi | undefined, lang: Locale) => (v ? v[lang] || v.en : '');

const dict = {
  en: {
    nav: { home: 'Home', projects: 'Projects', skills: 'Skills', blog: 'Blog', contact: 'Contact' },
    hero: { hello: "Hi, I'm", viewWork: 'View my work', readBlog: 'Read the blog' },
    sections: {
      about: 'About',
      featured: 'Featured work',
      allProjects: 'All projects',
      skills: 'Skills',
      latestPosts: 'Latest posts',
      contact: 'Get in touch',
    },
    groups: { developer: 'Developer', video: 'Video', all: 'All' },
    projects: { visit: 'Visit', empty: 'No projects yet.' },
    blog: { title: 'Blog', empty: 'No posts yet.', back: '← Back to blog', readMore: 'Read more' },
    contact: { text: "Let's work together. Send me an email or find me here:", resume: 'Download resume' },
    footer: 'All rights reserved.',
    language: 'Language',
  },
  id: {
    nav: { home: 'Beranda', projects: 'Proyek', skills: 'Skill', blog: 'Blog', contact: 'Kontak' },
    hero: { hello: 'Halo, saya', viewWork: 'Lihat karya saya', readBlog: 'Baca blog' },
    sections: {
      about: 'Tentang',
      featured: 'Karya pilihan',
      allProjects: 'Semua proyek',
      skills: 'Skill',
      latestPosts: 'Tulisan terbaru',
      contact: 'Hubungi saya',
    },
    groups: { developer: 'Developer', video: 'Video', all: 'Semua' },
    projects: { visit: 'Kunjungi', empty: 'Belum ada proyek.' },
    blog: { title: 'Blog', empty: 'Belum ada tulisan.', back: '← Kembali ke blog', readMore: 'Baca selengkapnya' },
    contact: { text: 'Mari berkolaborasi. Kirim email atau temukan saya di sini:', resume: 'Unduh CV' },
    footer: 'Hak cipta dilindungi.',
    language: 'Bahasa',
  },
} as const;

export type Dict = (typeof dict)['en'];
export const getDict = (lang: Locale): Dict => dict[lang] as unknown as Dict;
