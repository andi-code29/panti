import { useState } from 'react';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  onOpenInfaqModal: () => void;
  onOpenExpenseModal: () => void;
}

export function Navbar({ onOpenInfaqModal, onOpenExpenseModal }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: '#ringkasan', label: 'Ringkasan' },
    { href: '#buku-kas', label: 'Buku Kas' },
    { href: '#program-baksos', label: 'Program Baksos' },
    { href: '#galeri-foto', label: 'Galeri Foto' },
  ];

  return (
    <header className="site-header no-print">
      <div className="container-xl py-3">
        <div className="d-flex align-items-center justify-content-between gap-3">
          {/* Zone 1: Single-line Wordmark */}
          <a
            href="#top"
            className="font-display fw-semibold fs-5 text-decoration-none text-nowrap flex-shrink-0"
            style={{ color: 'var(--ink-primary)', letterSpacing: '-0.015em' }}
          >
            Baksos Kemas Zona C
          </a>

          {/* Zone 2: 4 Single-line Navigation Links (Desktop) */}
          <nav
            aria-label="Navigasi utama"
            className="d-none d-lg-flex align-items-center gap-4"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="nav-editorial-link"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Menu Infaq & Menu Pengeluaran + Mobile Toggle */}
          <div className="d-flex align-items-center gap-2 flex-shrink-0">
            <div className="d-none d-xl-inline-flex">
              <PWAInstallButton variant="outline" label="Unduh App" />
            </div>

            <button
              type="button"
              onClick={onOpenInfaqModal}
              className="btn btn-brand btn-sm px-3 py-2 text-nowrap flex-shrink-0 d-inline-flex align-items-center gap-2"
            >
              <i className="bi bi-heart-fill" aria-hidden="true" />
              <span>Infaq</span>
            </button>

            <button
              type="button"
              onClick={onOpenExpenseModal}
              className="btn btn-brand-outline btn-sm px-3 py-2 text-nowrap flex-shrink-0 d-none d-sm-inline-flex align-items-center gap-2"
            >
              <i className="bi bi-receipt" aria-hidden="true" />
              <span>Pengeluaran</span>
            </button>

            <button
              type="button"
              className="btn btn-brand-outline d-lg-none px-2 py-2"
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              <i
                className={`bi ${mobileMenuOpen ? 'bi-x-lg' : 'bi-list'}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Navigasi seluler"
            className="d-lg-none pt-3 mt-3 border-top d-flex flex-wrap align-items-center gap-3"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="nav-editorial-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenExpenseModal();
              }}
              className="btn btn-brand-outline btn-sm d-inline-flex align-items-center gap-1"
            >
              <i className="bi bi-receipt" aria-hidden="true" />
              <span>Pengeluaran</span>
            </button>
            <PWAInstallButton variant="outline" label="Download Aplikasi" />
          </nav>
        )}
      </div>
    </header>
  );
}
