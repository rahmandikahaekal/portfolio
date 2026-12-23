import '../globals.css';
import '../keystatic/dashboard.css';
import type { ReactNode } from 'react';

export const metadata = { title: 'Dashboard', robots: { index: false, follow: false } };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body className="dash">{children}</body>
    </html>
  );
}
