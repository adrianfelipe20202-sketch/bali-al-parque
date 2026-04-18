'use client';

import Link from 'next/link';
import { useState } from 'react';

const NAV_LINKS = [
  { href: '/', label: 'Inicio' },
  { href: '/menu', label: 'Menu' },
  { href: '/mapa-restaurante', label: 'Zonas' },
  { href: '/mi-reserva', label: 'Mi Reserva' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-color)] bg-[var(--bg-primary)]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">🌴</span>
          <div>
            <h1 className="text-lg font-bold text-[var(--accent-gold)] tracking-wider uppercase">
              Bali al Parque
            </h1>
            <p className="text-[10px] text-[var(--text-muted)] tracking-widest uppercase">
              Restaurante & Bar
            </p>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-5">
          {NAV_LINKS.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-[var(--text-secondary)] hover:text-[var(--accent-gold)] transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/reservar"
            className="px-5 py-2 bg-[var(--accent-gold)] text-[var(--bg-primary)] rounded-lg font-semibold text-sm hover:bg-[var(--accent-gold-light)] transition-colors"
          >
            Reservar
          </Link>
        </nav>

        <button
          className="md:hidden text-[var(--text-secondary)]"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-4 flex flex-col gap-3">
          {NAV_LINKS.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-[var(--text-secondary)]"
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/reservar"
            className="px-5 py-2 bg-[var(--accent-gold)] text-[var(--bg-primary)] rounded-lg font-semibold text-sm text-center"
            onClick={() => setMenuOpen(false)}
          >
            Reservar
          </Link>
        </div>
      )}
    </header>
  );
}
