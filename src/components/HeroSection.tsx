import { ORGANIZATION_INFO } from '../data/initialData';
import { PWAInstallButton } from './PWAInstallButton';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onOpenInfaqModal: () => void;
  onOpenExpenseModal: () => void;
  onExportCsv: () => void;
  onSyncNow: () => void;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  sourceSiteUrl?: string;
  financialReportUrl?: string;
}

export function HeroSection({
  onOpenInfaqModal,
  onOpenExpenseModal,
  onExportCsv,
  onSyncNow,
  isSyncing,
  lastSyncedAt,
  sourceSiteUrl = ORGANIZATION_INFO.sourceSiteUrl,
  financialReportUrl = ORGANIZATION_INFO.financialReportUrl,
}: HeroSectionProps) {
  const formattedSyncTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <section id="top" className="py-4 py-lg-5">
      <div className="container-xl">
        <div className="row g-4 align-items-stretch">
          {/* Left Narrative Column */}
          <div className="col-12 col-lg-6 d-flex">
            <div className="editorial-card p-4 p-lg-5 d-flex flex-column justify-content-between w-100">
              <div>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <img
                    src={ORGANIZATION_INFO.logoUrl}
                    alt="Logo resmi Yayasan Panti Asuhan Yatim Piatu dan Dhuafa LKSA IZMI"
                    width={46}
                    height={46}
                    className="rounded-2 object-fit-contain border bg-white p-1 flex-shrink-0"
                  />
                  <div
                    className="d-flex flex-wrap align-items-center gap-2"
                    style={{ fontSize: '0.8125rem', color: 'var(--ink-muted)' }}
                  >
                    <span className="fw-semibold" style={{ color: 'var(--emerald-brand)' }}>
                      {ORGANIZATION_INFO.programTag}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Bakti Sosial Panti Asuhan</span>
                  </div>
                </div>

                <h1
                  className="font-display fw-semibold mb-3 text-balance"
                  style={{
                    fontSize: 'clamp(1.85rem, 3vw, 2.65rem)',
                    lineHeight: 1.15,
                    color: 'var(--ink-primary)',
                  }}
                >
                  {ORGANIZATION_INFO.orphanageName}
                </h1>

                <p
                  className="mb-3"
                  style={{
                    fontSize: '0.975rem',
                    color: 'var(--ink-secondary)',
                    maxWidth: '58ch',
                  }}
                >
                  {ORGANIZATION_INFO.summary}
                </p>

                <p
                  className="mb-4"
                  style={{
                    fontSize: '0.88rem',
                    color: 'var(--ink-muted)',
                    maxWidth: '58ch',
                  }}
                >
                  Terkoneksi via API langsung dengan situs resmi Baksos Kemas Zona C dan file{' '}
                  <strong>LAP KEUANGAN PANTI ASUHAN 2026.xlsx</strong> sehingga nominal sisa saldo
                  serta pemasukan selalu selaras otomatis.
                </p>
              </div>

              <div>
                <div className="d-flex flex-wrap align-items-center gap-2 gap-sm-3 mb-4">
                  <button
                    type="button"
                    onClick={onOpenInfaqModal}
                    className="btn btn-brand d-inline-flex align-items-center gap-2 text-nowrap"
                  >
                    <i className="bi bi-heart-fill" aria-hidden="true" />
                    <span>Infaq</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenExpenseModal}
                    className="btn btn-brand-outline d-inline-flex align-items-center gap-2 text-nowrap"
                  >
                    <i className="bi bi-receipt" aria-hidden="true" />
                    <span>Pengeluaran</span>
                  </button>
                  <button
                    type="button"
                    onClick={onSyncNow}
                    disabled={isSyncing}
                    className="btn btn-brand-outline d-inline-flex align-items-center gap-2 text-nowrap"
                  >
                    <i className="bi bi-arrow-repeat" aria-hidden="true" />
                    <span>{isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Excel'}</span>
                  </button>
                  <a
                    href={financialReportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-brand-outline d-inline-flex align-items-center gap-2 text-nowrap"
                  >
                    <i className="bi bi-file-earmark-excel" aria-hidden="true" />
                    <span>Excel OneDrive</span>
                  </a>
                  <button
                    type="button"
                    onClick={onExportCsv}
                    className="btn btn-brand-outline d-inline-flex align-items-center gap-2 text-nowrap"
                  >
                    <i className="bi bi-download" aria-hidden="true" />
                    <span>Unduh CSV</span>
                  </button>
                  <PWAInstallButton variant="outline" label="Download App (Android/iOS)" />
                </div>

                <div
                  className="pt-3 border-top d-flex flex-wrap align-items-center gap-3"
                  style={{ fontSize: '0.8125rem', color: 'var(--ink-muted)' }}
                >
                  <span>Kota Bumi, Tangerang, Banten</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {formattedSyncTime
                      ? `Sinkronisasi API pukul ${formattedSyncTime}`
                      : 'Terkoneksi API Excel & Situs'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <a
                    href={sourceSiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-decoration-underline"
                    style={{ color: 'var(--emerald-brand)' }}
                  >
                    Situs Baksos Kemas Zona C
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Documentary Photo Column */}
          <div className="col-12 col-lg-6 d-flex">
            <div className="hero-photo-frame w-100">
              <ResilientImage
                src={ORGANIZATION_INFO.heroPhotoUrl}
                alt="Tim Kemas Zona C PT Paragon bersama anak-anak asuh di depan Yayasan Panti Asuhan LKSA IZMI"
                className="w-100 h-100 object-fit-cover"
                fallbackTitle="Baksos Kemas Zona C — LKSA IZMI"
              />
              <div className="hero-scrim">
                <div
                  className="text-white-50 mb-1"
                  style={{ fontSize: '0.78rem', letterSpacing: '0.02em' }}
                >
                  Dokumentasi Resmi · 23 Oktober 2026
                </div>
                <p className="text-white fw-medium mb-0" style={{ fontSize: '0.95rem', maxWidth: '52ch' }}>
                  Tim Kemas Zona C PT Paragon bersama anak-anak asuh Yayasan LKSA IZMI, Kota Bumi, Tangerang.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
