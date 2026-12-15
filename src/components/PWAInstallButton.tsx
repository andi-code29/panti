import { useEffect, useState } from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'outline' | 'solid' | 'footer';
  label?: string;
}

export function PWAInstallButton({
  variant = 'outline',
  label = 'Instal Aplikasi',
}: PWAInstallButtonProps) {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isAndroid,
    isEmbedded,
    isOfflineReady,
    isWarmingCache,
    warmOfflineCache,
    install,
  } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showGuide]);

  // Sembunyikan tombol jika sudah berjalan sebagai aplikasi native standalone
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  const buttonClass =
    variant === 'solid'
      ? 'btn btn-brand btn-sm d-inline-flex align-items-center gap-2 text-nowrap'
      : variant === 'footer'
        ? 'btn btn-sm btn-outline-light d-inline-flex align-items-center gap-2 text-nowrap'
        : 'btn btn-brand-outline btn-sm d-inline-flex align-items-center gap-2 text-nowrap';

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '/';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={buttonClass}
        title="Instal aplikasi native Baksos Kemas Zona C (tersedia offline)"
      >
        <i className="bi bi-download" aria-hidden="true" />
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
                    <div className="small text-muted">Aplikasi Native · Tersedia Offline</div>
                    <h2 id="pwaGuideTitle" className="modal-title font-display fs-5 fw-semibold">
                      Instal Aplikasi Baksos Kemas Zona C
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
                  {/* Status Kesiapan Offline */}
                  <div className="editorial-card-subtle p-3 mb-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
                    <div>
                      <div className="fw-semibold small" style={{ color: 'var(--emerald-brand)' }}>
                        <i
                          className={`bi ${isOfflineReady ? 'bi-check-circle-fill' : 'bi-cloud-arrow-down'} me-2`}
                          aria-hidden="true"
                        />
                        {isOfflineReady
                          ? 'Data & Foto Siap Mode Offline'
                          : 'Siapkan Penyimpanan Offline'}
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                        Seluruh buku kas, foto dokumentasi, Infaq &amp; Pengeluaran tetap berjalan
                        tanpa internet.
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-brand-outline btn-sm text-nowrap"
                      onClick={warmOfflineCache}
                      disabled={isWarmingCache}
                    >
                      {isWarmingCache ? 'Menyimpan...' : isOfflineReady ? 'Perbarui Offline' : 'Simpan Offline'}
                    </button>
                  </div>

                  {isEmbedded && (
                    <div className="alert alert-warning py-2 px-3 small mb-3">
                      <div className="fw-semibold mb-1">
                        Buka di Browser Penuh untuk Instalasi Native
                      </div>
                      <div className="mb-2">
                        Mode pratinjau memblokir jendela instalasi aplikasi perangkat. Buka halaman
                        penuh di Chrome/Edge (Android/PC) atau Safari (iOS) untuk menginstal
                        langsung.
                      </div>
                      <a
                        href={currentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-brand btn-sm d-inline-flex align-items-center gap-2"
                      >
                        <i className="bi bi-box-arrow-up-right" aria-hidden="true" />
                        <span>Buka di Tab Browser Penuh</span>
                      </a>
                    </div>
                  )}

                  {isInstallable && (
                    <div className="mb-3">
                      <button
                        type="button"
                        onClick={install}
                        className="btn btn-brand w-100 d-flex align-items-center justify-content-center gap-2"
                      >
                        <i className="bi bi-phone" aria-hidden="true" />
                        <span>Instal Aplikasi Native Sekarang</span>
                      </button>
                    </div>
                  )}

                  {!isIOS && (
                    <div className="editorial-card-subtle p-3 mb-3">
                      <div className="fw-semibold small mb-2" style={{ color: 'var(--emerald-brand)' }}>
                        <i className="bi bi-android2 me-2" aria-hidden="true" />
                        Android &amp; Desktop (Chrome / Edge)
                      </div>
                      <ol
                        className="small mb-0 ps-3 d-flex flex-column gap-1"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        <li>
                          Buka link aplikasi di <strong>Google Chrome</strong> atau{' '}
                          <strong>Microsoft Edge</strong> (di luar mode pratinjau).
                        </li>
                        <li>
                          Ketuk ikon <strong>Instal Aplikasi</strong> di bilah alamat atau buka menu
                          (<strong>⋮</strong>) lalu pilih <strong>Instal aplikasi</strong> (paket
                          aplikasi native WebAPK, bukan sekadar pintasan).
                        </li>
                        <li>
                          Aplikasi otomatis terpasang di daftar aplikasi perangkat dan dapat dibuka{' '}
                          <strong>100% offline</strong>.
                        </li>
                      </ol>
                    </div>
                  )}

                  {(!isAndroid || isIOS) && (
                    <div className="editorial-card-subtle p-3">
                      <div className="fw-semibold small mb-2" style={{ color: 'var(--ink-primary)' }}>
                        <i className="bi bi-apple me-2" aria-hidden="true" />
                        iPhone / iPad (Safari)
                      </div>
                      <ol
                        className="small mb-0 ps-3 d-flex flex-column gap-1"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        <li>
                          Buka halaman ini di browser <strong>Safari</strong>.
                        </li>
                        <li>
                          Ketuk tombol <strong>Bagikan / Share</strong> (
                          <i className="bi bi-box-arrow-up" aria-hidden="true" />) lalu pilih{' '}
                          <strong>Tambahkan Aplikasi Standalone</strong> di layar iOS agar berjalan
                          layar penuh tanpa Safari dan tetap berjalan offline.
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
                    Selesai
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
        style={{ backgroundColor: '#14532d' }}
      >
        <i className="bi bi-wifi-off" aria-hidden="true" />
        <span>Mode Offline Aktif — Aplikasi &amp; Buku Kas tersimpan lokal</span>
      </div>
    </div>
  );
}
