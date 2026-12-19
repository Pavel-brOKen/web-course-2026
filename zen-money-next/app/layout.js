import Link from 'next/link';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-sans',
  weight: ['400', '500', '600', '700'],
});

const mono = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-mono',
  weight: ['500', '600'],
});

export const metadata = {
  title: 'Zen-Money — Smart Finance OS',
  description: 'Персональный финансовый трекер нового поколения',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru" className={`${jakarta.variable} ${mono.variable}`}>
      <body>
        <div className="ambient-glow glow-1" />
        <div className="ambient-glow glow-2" />

        <div className="app-shell">
          <header className="top-nav">
            <Link href="/" className="brand">
              <div className="brand-orb">
                <span>✦</span>
              </div>
              <div className="brand-text">
                <span className="brand-name">Zen-Money</span>
                <span className="brand-tag">FINANCE OS · 26</span>
              </div>
            </Link>

            <nav className="nav-pills">
              <Link href="/" className="nav-pill">
                Дашборд
              </Link>
              <Link href="/add" className="nav-pill accent">
                <span>+</span> Новая операция
              </Link>
            </nav>
          </header>

          <main className="main-content">{children}</main>
        </div>
      </body>
    </html>
  );
}
