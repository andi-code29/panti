import { useEffect, useState } from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'outline' | 'solid' | 'footer';
  label?: string;
}

export function PWAInstallButton({
  variant = 'outline',
  label = 'Install App',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showGuide]);

  // Sembunyikan tombol jika aplikasi sudah berjalan dalam mode standalone (terinstall)
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        return;
      }
      return;
    }
    setShowGuide(true);
  };

  const buttonClass =
    variant === 'solid'
      ? 'btn btn-brand btn-sm d-inline-flex align-items-center gap-2 text-nowrap'
      : variant === 'footer'
        ? 'btn btn-sm btn-outline-light d-inline-flex align-items-center gap-2 text-nowrap'
        : 'btn btn-brand-outline btn-sm d-inline-flex align-items-center gap-2 text-nowrap';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={buttonClass}
        title="Pasang aplikasi Baksos Kemas Zona C di HP Android atau iOS"
      >
        <i className="bi bi-phone" aria-hidden="true" />
        <span>{label}</span>
      </button>

      {showGuide && (
        <>
          <div className="modal-backdrop fade show" onClick={() => setShowGuide(false)} />
          <div
            className="modal fade show d-block"
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwaGuideTitle"
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '14px' }}>
                <div className="modal-header border-bottom px-4 py-3">
                  <div>
                    <div className="small text-muted">Aplikasi Layar Utama (PWA)</div>
                    <h2 id="pwaGuideTitle" className="modal-title font-display fs-5 fw-semibold">
                      Pasang di Android &amp; iPhone / iPad
                    </h2>
                  </div>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Tutup panduan instalasi"
                    onClick={() => setShowGuide(false)}
                  />
                </div>

                <div className="modal-body p-4">
                  <p className="small mb-3" style={{ color: 'var(--ink-secondary)' }}>
                    Pasang website <strong>Baksos Kemas Zona C</strong> langsung ke layar utama HP
                    agar bisa dibuka cepat layaknya aplikasi dan tetap terbaca saat koneksi lemah.
                  </p>

                  {!isIOS && (
                    <div className="editorial-card-subtle p-3 mb-3">
                      <div className="fw-semibold small mb-2" style={{ color: 'var(--emerald-brand)' }}>
                        <i className="bi bi-android2 me-2" aria-hidden="true" />
                        Pengguna Android (Chrome / Edge)
                      </div>
                      <ol className="small mb-0 ps-3 d-flex flex-column gap-1" style={{ color: 'var(--ink-secondary)' }}>
                        <li>
                          Buka link aplikasi ini langsung di browser <strong>Google Chrome</strong> (bukan di dalam pratinjau).
                        </li>
                        <li>
                          Ketuk ikon menu titik tiga (<strong>⋮</strong>) di pojok kanan atas Chrome.
                        </li>
                        <li>
                          Pilih <strong>Instal aplikasi</strong> atau <strong>Tambahkan ke layar utama</strong>, lalu ketuk <strong>Instal</strong>.
                        </li>
                      </ol>
                    </div>
                  )}

                  {(!isAndroid || isIOS) && (
                    <div className="editorial-card-subtle p-3">
                      <div className="fw-semibold small mb-2" style={{ color: 'var(--ink-primary)' }}>
                        <i className="bi bi-apple me-2" aria-hidden="true" />
                        Pengguna iOS / iPhone / iPad (Safari)
                      </div>
                      <ol className="small mb-0 ps-3 d-flex flex-column gap-1" style={{ color: 'var(--ink-secondary)' }}>
                        <li>
                          Buka halaman ini menggunakan browser <strong>Safari</strong>.
                        </li>
                        <li>
                          Ketuk tombol <strong>Bagikan / Share</strong> (<i className="bi bi-box-arrow-up" aria-hidden="true" />) di bilah bawah Safari.
                        </li>
                        <li>
                          Gulir ke bawah lalu pilih <strong>Tambah ke Layar Utama (Add to Home Screen)</strong>, kemudian ketuk <strong>Tambah</strong>.
                        </li>
                      </ol>
                    </div>
                  )}
                </div>

                <div className="modal-footer border-top px-4 py-3">
                  <button
                    type="button"
                    className="btn btn-brand"
                    onClick={() => setShowGuide(false)}
                  >
                    Mengerti
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      className="position-fixed bottom-0 start-0 p-3 no-print"
      style={{ zIndex: 1060 }}
      role="status"
      aria-live="polite"
    >
      <div
        className="px-3 py-2 rounded-3 shadow-lg d-inline-flex align-items-center gap-2 text-white small fw-medium"
        style={{ backgroundColor: '#b45309' }}
      >
        <i className="bi bi-wifi-off" aria-hidden="true" />
        <span>Mode Offline — Menampilkan data buku kas tersimpan</span>
      </div>
    </div>
  );
}
