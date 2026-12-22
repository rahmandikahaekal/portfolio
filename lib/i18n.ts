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
    nav: { projects: 'Projects', about: 'About', expertise: 'Expertise', blog: 'Blog', contact: 'Contact' },
    hero: { hello: "I'm", viewWork: 'View case studies', contactMe: 'Contact me' },
    sections: {
      featured: 'Selected Projects',
      featuredSub: 'Case studies from real work: the problem, what I did, and how it turned out.',
      allProjects: 'All projects',
      experience: 'Experience',
      experienceSub: 'Work history, most recent first.',
      moreAbout: 'More about me',
      expertise: 'How I Can Help',
      expertiseSub: 'Main areas of work. Scope is adjusted to your needs and goals.',
      skills: 'Tools & Skills',
      latestPosts: 'Latest Articles',
      allPosts: 'All articles',
      contactTitle: "Let's work together.",
      contactSub: 'Open for projects, freelance, collaboration, and career opportunities.',
    },
    groups: { developer: 'Developer', video: 'Video', all: 'All' },
    projects: { title: 'Projects', sub: 'A collection of web and video work.', readCase: 'Read case study', visit: 'Visit project', empty: 'No projects yet.', back: '← Back to projects' },
    about: { title: 'About' },
    blog: { title: 'Blog', sub: 'Notes and write-ups from day-to-day work.', empty: 'No posts yet.', back: '← Back to blog', minRead: 'min read' },
    contact: { email: 'Email me', resume: 'Download resume' },
    footer: 'All rights reserved.',
    language: 'Language',
    theme: 'Toggle theme',
    desktop: { home: 'Desktop', profile: 'Profile', contributions: 'contributions in the last year', close: 'Close window' },
  },
  id: {
    nav: { projects: 'Proyek', about: 'Tentang', expertise: 'Keahlian', blog: 'Blog', contact: 'Kontak' },
    hero: { hello: 'Saya', viewWork: 'Lihat studi kasus', contactMe: 'Hubungi saya' },
    sections: {
      featured: 'Proyek Pilihan',
      featuredSub: 'Studi kasus dari pekerjaan nyata: masalahnya, yang saya kerjakan, dan hasilnya.',
      allProjects: 'Semua proyek',
      experience: 'Pengalaman',
      experienceSub: 'Riwayat pekerjaan, dari yang terbaru.',
      moreAbout: 'Selengkapnya tentang saya',
      expertise: 'Bagaimana Saya Membantu',
      expertiseSub: 'Area kerja utama. Cakupan disesuaikan dengan kebutuhan dan tujuan Anda.',
      skills: 'Tools & Skill',
      latestPosts: 'Artikel Terbaru',
      allPosts: 'Semua artikel',
      contactTitle: 'Mari bekerja sama.',
      contactSub: 'Terbuka untuk proyek, freelance, kolaborasi, dan peluang karier.',
    },
    groups: { developer: 'Developer', video: 'Video', all: 'Semua' },
    projects: { title: 'Proyek', sub: 'Kumpulan karya web dan video.', readCase: 'Baca studi kasus', visit: 'Kunjungi proyek', empty: 'Belum ada proyek.', back: '← Kembali ke proyek' },
    about: { title: 'Tentang' },
    blog: { title: 'Blog', sub: 'Catatan dan tulisan dari pekerjaan sehari-hari.', empty: 'Belum ada tulisan.', back: '← Kembali ke blog', minRead: 'menit baca' },
    contact: { email: 'Kirim email', resume: 'Unduh CV' },
    footer: 'Hak cipta dilindungi.',
    language: 'Bahasa',
    theme: 'Ganti tema',
    desktop: { home: 'Desktop', profile: 'Profil', contributions: 'kontribusi setahun terakhir', close: 'Tutup jendela' },
  },
} as const;

export type Dict = (typeof dict)['en'];
export const getDict = (lang: Locale): Dict => dict[lang] as unknown as Dict;
