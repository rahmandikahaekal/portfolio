import Link from 'next/link';
import type { Dict, Locale } from '@/lib/i18n';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeToggle from './ThemeToggle';

export default function Header({ lang, dict, name }: { lang: Locale; dict: Dict; name: string }) {
  const links = [
    { href: `/${lang}/projects`, label: dict.nav.projects },
    { href: `/${lang}/about`, label: dict.nav.about },
    { href: `/${lang}#expertise`, label: dict.nav.expertise },
    { href: `/${lang}/blog`, label: dict.nav.blog },
    { href: `/${lang}#contact`, label: dict.nav.contact },
  ];
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3">
        <Link href={`/${lang}`} className="flex items-center gap-2 text-sm font-semibold">
          <span className="h-2 w-2 rounded-full bg-accent" />
          {name}
        </Link>
        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-fg">
              {l.label}
            </Link>
          ))}
          <LanguageSwitcher lang={lang} label={dict.language} />
          <ThemeToggle label={dict.theme} />
        </nav>
      </div>
    </header>
  );
}
