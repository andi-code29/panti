import { ORGANIZATION_INFO } from '../data/initialData';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  onExportCsv: () => void;
  onOpenSourceInfo: () => void;
}

export function Footer({ onExportCsv, onOpenSourceInfo }: FooterProps) {
  return (
    <footer className="site-footer py-5 mt-3">
      <div className="container-xl">
        <div className="row g-4 pb-4 border-bottom" style={{ borderColor: '#24352c' }}>
          {/* Column 1: Foundation Identity */}
          <div className="col-12 col-lg-5">
            <div className="font-display fs-5 fw-semibold text-white mb-2">
              {ORGANIZATION_INFO.communityName} · Paragon Peduli
            </div>
            <p className="small mb-3" style={{ color: '#b8c6be', maxWidth: '48ch' }}>
              {ORGANIZATION_INFO.orphanageName} — menampung anak-anak yatim piatu dan kaum duafa
              dengan dukungan bakti sosial tim Kemas Zona C Paragon.
            </p>
            <div className="small" style={{ color: '#9ab0a4' }}>
              <div>{ORGANIZATION_INFO.address}</div>
            </div>
          </div>

          {/* Column 2: Navigation & Reports */}
          <div className="col-6 col-lg-3">
            <div className="fw-semibold text-white small mb-3">Navigasi &amp; Tautan Resmi</div>
            <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
              <li>
                <a href="#ringkasan">Ringkasan Kas</a>
              </li>
              <li>
                <a href="#buku-kas">Buku Kas Lengkap</a>
              </li>
              <li>
                <a href="#program-baksos">Program Bakti Sosial</a>
              </li>
              <li>
                <a href="#galeri-foto">Galeri Dokumentasi</a>
              </li>
              <li>
                <a
                  href={ORGANIZATION_INFO.financialReportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Laporan Keuangan OneDrive
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onExportCsv}
                  className="btn btn-link p-0 small footer-link-btn text-start"
                >
                  Unduh Laporan CSV
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Source & Attribution */}
          <div className="col-6 col-lg-4">
            <div className="fw-semibold text-white small mb-3">Sumber Informasi &amp; Pengembang</div>
            <p className="small mb-3" style={{ color: '#b8c6be' }}>
              Data profil panti, link laporan keuangan, serta folder dokumentasi diambil dari situs
              resmi Baksos Kemas Zona C.
            </p>
            <div className="d-flex flex-wrap gap-2 no-print">
              <a
                href={ORGANIZATION_INFO.sourceSiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-2"
              >
                <i className="bi bi-box-arrow-up-right" aria-hidden="true" />
                <span>Situs Sumber</span>
              </a>
              <button
                type="button"
                onClick={onOpenSourceInfo}
                className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-2"
              >
                <i className="bi bi-code-square" aria-hidden="true" />
                <span>Detail Kredit</span>
              </button>
              <PWAInstallButton variant="footer" label="Instal Aplikasi" />
            </div>
          </div>
        </div>

        <div className="pt-4 d-flex flex-wrap align-items-center justify-content-between gap-3 small">
          <div style={{ color: '#9ab0a4' }}>
            &copy; 2026 Baksos Kemas Zona C — Paragon Peduli · LKSA IZMI
          </div>
          <div className="fw-semibold text-white">
            Source by <span style={{ color: '#86efac' }}>ANDI MUHAMMAD IQBAL</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
