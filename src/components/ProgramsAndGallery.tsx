import { CharityProgram, ExpenseCategory, GalleryPhoto, Transaction } from '../types/finance';
import { formatRupiah } from '../utils/formatters';
import { ResilientImage } from './ResilientImage';

interface ProgramsAndGalleryProps {
  programs: CharityProgram[];
  photos: GalleryPhoto[];
  transactions: Transaction[];
  onDonateForProgram: (category: ExpenseCategory, programTitle: string) => void;
  onSelectPhoto: (photo: GalleryPhoto) => void;
}

export function ProgramsAndGallery({
  programs,
  photos,
  transactions,
  onDonateForProgram,
  onSelectPhoto,
}: ProgramsAndGalleryProps) {
  const getProgramRealized = (category: ExpenseCategory) => {
    return transactions
      .filter((tx) => tx.type === 'pengeluaran' && tx.category === category)
      .reduce((sum, tx) => sum + tx.amount, 0);
  };

  return (
    <>
      {/* Section: Active Baksos & Orphanage Programs */}
      <section id="program-baksos" className="pb-5">
        <div className="container-xl">
          <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
            <div>
              <div
                className="fw-semibold mb-1"
                style={{ fontSize: '0.8rem', color: 'var(--emerald-brand)' }}
              >
                Penyaluran Amanah Terjadwal
              </div>
              <h2 className="font-display fs-3 fw-semibold mb-1">
                Program Bakti Sosial &amp; Pembinaan Panti
              </h2>
              <p className="mb-0" style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', maxWidth: '64ch' }}>
                Realisasi anggaran setiap program dihitung langsung dari transaksi pengeluaran pada buku kas di atas.
              </p>
            </div>
          </div>

          <div className="row g-4">
            {programs.map((program) => {
              const realized = getProgramRealized(program.category);
              const pct = Math.min(100, Math.round((realized / program.targetBudget) * 100));

              return (
                <div key={program.id} className="col-12 col-md-6 col-lg-4 d-flex">
                  <article className="editorial-card overflow-hidden d-flex flex-column w-100">
                    <div style={{ height: '215px', overflow: 'hidden', borderBottom: '1px solid var(--border-hairline)' }}>
                      <ResilientImage
                        src={program.imageUrl}
                        alt={program.imageAlt}
                        className="w-100 h-100 object-fit-cover"
                        fallbackTitle={program.title}
                      />
                    </div>

                    <div className="p-4 d-flex flex-column justify-content-between flex-grow-1">
                      <div>
                        <div
                          className="mb-2 d-flex flex-wrap align-items-center gap-2"
                          style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}
                        >
                          <span className="fw-semibold" style={{ color: 'var(--emerald-brand)' }}>
                            {program.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{program.beneficiaries}</span>
                        </div>

                        <h3 className="font-display fs-5 fw-semibold mb-2">
                          {program.title}
                        </h3>

                        <p className="mb-4" style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                          {program.description}
                        </p>
                      </div>

                      <div>
                        <div className="d-flex align-items-baseline justify-content-between mb-1">
                          <span className="small text-muted">Tersalurkan</span>
                          <span className="font-mono-tabular fw-semibold small" style={{ color: 'var(--emerald-brand)' }}>
                            {pct}%
                          </span>
                        </div>

                        <div
                          className="progress-editorial mb-2"
                          role="progressbar"
                          aria-valuenow={pct}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <div
                            style={{
                              width: `${pct}%`,
                              height: '100%',
                              backgroundColor: 'var(--emerald-brand)',
                              transition: 'width 240ms cubic-bezier(0.16, 1, 0.3, 1)',
                            }}
                          />
                        </div>

                        <div
                          className="d-flex align-items-center justify-content-between font-mono-tabular mb-3"
                          style={{ fontSize: '0.8rem' }}
                        >
                          <span className="fw-semibold text-dark">{formatRupiah(realized)}</span>
                          <span className="text-muted">Target {formatRupiah(program.targetBudget)}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onDonateForProgram(program.category, program.title)}
                          className="btn btn-brand-outline w-100 d-inline-flex align-items-center justify-content-center gap-2 no-print"
                        >
                          <i className="bi bi-plus-circle" aria-hidden="true" />
                          <span>Catat Penyaluran Program</span>
                        </button>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section: Documentary Photo Gallery */}
      <section id="galeri-foto" className="pb-5">
        <div className="container-xl">
          <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
            <div>
              <div
                className="fw-semibold mb-1"
                style={{ fontSize: '0.8rem', color: 'var(--emerald-brand)' }}
              >
                Dokumentasi Kegiatan Panti Asuhan
              </div>
              <h2 className="font-display fs-3 fw-semibold mb-1">
                Galeri Foto &amp; Arsip Baksos Kemas Zona C
              </h2>
              <p className="mb-0" style={{ fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
                Dokumentasi kegiatan pada 31/08/2026, 11/09/2026, dan 23/10/2026 di LKSA IZMI beserta tautan Google Drive asli.
              </p>
            </div>
          </div>

          <div className="row g-4">
            {photos.map((photo) => (
              <div key={photo.id} className="col-12 col-sm-6 col-lg-4">
                <button
                  type="button"
                  onClick={() => onSelectPhoto(photo)}
                  className="btn p-0 text-start w-100 border-0 bg-transparent gallery-card-btn h-100"
                >
                  <div className="editorial-card p-3 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="gallery-photo-wrap mb-3">
                        <ResilientImage
                          src={photo.imageUrl}
                          alt={photo.imageAlt}
                          fallbackTitle={photo.title}
                        />
                      </div>

                      <div
                        className="d-flex align-items-center gap-2 mb-1"
                        style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}
                      >
                        <span className="fw-semibold" style={{ color: 'var(--emerald-brand)' }}>
                          {photo.figureNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{photo.categoryLabel}</span>
                      </div>

                      <h3
                        className="fw-semibold mb-1"
                        style={{ fontSize: '0.95rem', color: 'var(--ink-primary)', lineHeight: 1.35 }}
                      >
                        {photo.title}
                      </h3>

                      <p
                        className="mb-2"
                        style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', lineHeight: 1.45 }}
                      >
                        {photo.caption}
                      </p>
                    </div>

                    <div
                      className="pt-2 border-top d-flex align-items-center justify-content-between"
                      style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}
                    >
                      <span>{photo.dateLabel}</span>
                      <span className="fw-semibold" style={{ color: 'var(--emerald-brand)' }}>
                        {photo.driveFolderUrl ? 'Lihat & Drive' : 'Lihat Foto'}{' '}
                        <i className="bi bi-arrows-angle-expand ms-1" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
