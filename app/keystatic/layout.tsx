import '../globals.css';
import './dashboard.css';
import AdminRedirect from '../admin/_ui/redirect';
import type { ReactNode } from 'react';

export const metadata = { title: 'Dashboard', robots: { index: false, follow: false } };

// Sekali saja: mulai dalam mode terang. Setelah itu pilihan di tombol tema yang dipakai.
const lightFirst = `try{if(!localStorage.getItem('pf-dash-theme')){localStorage.setItem('keystatic-color-scheme','light');localStorage.setItem('pf-dash-theme','1')}}catch(e){}`;

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: lightFirst }} />
      </head>
      <body className="dash">
        {children}
        <AdminRedirect />
      </body>
    </html>
  );
}
