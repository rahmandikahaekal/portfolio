import Link from 'next/link';
import type { Dict, Locale } from '@/lib/i18n';
import LanguageSwitcher from './LanguageSwitcher';

export default function Header({ lang, dict, name }: { lang: Locale; dict: Dict; name: string }) {
  const links = [
    { href: `/${lang}/projects`, label: dict.nav.projects },
    { href: `/${lang}#skills`, label: dict.nav.skills },
    { href: `/${lang}/blog`, label: dict.nav.blog },
    { href: `/${lang}#contact`, label: dict.nav.contact },
  ];
  return (
    <header className="sticky top-0 z-10 border-b border-ink/10 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-3">
        <Link href={`/${lang}`} className="font-display text-lg font-semibold">
          {name}
        </Link>
        <nav className="flex flex-wrap items-center gap-5 text-sm">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-accent">
              {l.label}
            </Link>
          ))}
          <LanguageSwitcher lang={lang} label={dict.language} />
        </nav>
      </div>
    </header>
  );
}
