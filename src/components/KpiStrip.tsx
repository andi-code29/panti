import { formatMonthYearID, formatRupiah } from '../utils/formatters';

export interface SheetOption {
  key: string; // 'all' | '2026-07' | '2026-08' | '2026-09' | '2026-10'
  label: string;
}

interface KpiStripProps {
  selectedPeriod: string;
  onSelectPeriod: (period: string) => void;
  periodOptions: SheetOption[];
  openingBalance: number; // Sisa saldo sebelumnya (Rp 1.323.800 untuk Oktober / s/d Oktober)
  newDonations: number; // Donasi masuk bulan aktif (Rp 2.120.000 untuk Oktober)
  endingBalance: number; // Total saldo akhir (Rp 3.443.800 s/d Oktober)
  donorCount: number;
}

export function KpiStrip({
  selectedPeriod,
  onSelectPeriod,
  periodOptions,
  openingBalance,
  newDonations,
  endingBalance,
  donorCount,
}: KpiStripProps) {
  const isAll = selectedPeriod === 'all';
  const isOctoberOrAll = isAll || selectedPeriod === '2026-10';

  return (
    <section id="ringkasan" className="pb-4">
      <div className="container-xl">
        {/* Excel Sheet Period Switcher */}
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 no-print">
          <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
            <span className="fw-semibold" style={{ color: 'var(--ink-primary)' }}>
              Periode Sheet Excel:
            </span>{' '}
            <span className="text-muted">
              Pilih bulan untuk melihat sisa saldo bawaan dan total kas per sheet
            </span>
          </div>

          <div className="segmented-control flex-wrap" role="group" aria-label="Pilih periode sheet Excel">
            {periodOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => onSelectPeriod(opt.key)}
                className={`segmented-btn ${selectedPeriod === opt.key ? 'active' : ''}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="row g-3 g-lg-4">
          {/* Card 1: Sisa Saldo Sebelumnya */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="editorial-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="fw-medium" style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                  {selectedPeriod === '2026-07'
                    ? 'Saldo Awal (Pra-Juli)'
                    : isOctoberOrAll
                      ? 'Sisa Saldo Bulan Oktober'
                      : 'Sisa Saldo Bulan Lalu'}
                </span>
                <span className="fw-semibold" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                  Carry-Over
                </span>
              </div>
              <div
                className="font-mono-tabular fw-semibold mb-2"
                style={{ fontSize: '1.45rem', color: 'var(--ink-primary)' }}
              >
                {formatRupiah(openingBalance)}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                {selectedPeriod === '2026-07'
                  ? 'Saldo pertama tercatat di Sheet Juli'
                  : isOctoberOrAll
                    ? 'Sisa saldo akhir September masuk Oktober'
                    : 'Sisa saldo carry-over dari bulan sebelumnya'}
              </div>
            </div>
          </div>

          {/* Card 2: Pemasukan / Infaq Masuk */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="editorial-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="fw-medium" style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                  {isOctoberOrAll ? 'Pemasukan Bulan Oktober' : 'Donasi Masuk Bulan Ini'}
                </span>
                <span className="fw-semibold" style={{ fontSize: '0.78rem', color: 'var(--income-text)' }}>
                  <i className="bi bi-arrow-down-left me-1" aria-hidden="true" />
                  Kas Masuk
                </span>
              </div>
              <div
                className="font-mono-tabular fw-semibold mb-2"
                style={{ fontSize: '1.45rem', color: 'var(--income-text)' }}
              >
                {formatRupiah(newDonations)}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                <span className="font-mono-tabular fw-medium text-dark">{donorCount}</span> entri donasi &amp; infaq tercatat otomatis
              </div>
            </div>
          </div>

          {/* Card 3: Total Saldo s/d Oktober */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="editorial-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="fw-medium" style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                  {isOctoberOrAll ? 'Total sampai Oktober' : 'Sisa Saldo Akhir Sheet'}
                </span>
                <span
                  className="fw-semibold"
                  style={{
                    fontSize: '0.78rem',
                    color: endingBalance >= 0 ? 'var(--emerald-brand)' : 'var(--expense-text)',
                  }}
                >
                  {endingBalance >= 0 ? 'Surplus Aman' : 'Defisit Kas'}
                </span>
              </div>
              <div
                className="font-mono-tabular fw-semibold mb-2"
                style={{
                  fontSize: '1.45rem',
                  color: endingBalance >= 0 ? 'var(--emerald-brand)' : 'var(--expense-text)',
                }}
              >
                {formatRupiah(endingBalance)}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                {isOctoberOrAll
                  ? `Sisa saldo ${formatRupiah(openingBalance)} + donasi Oktober`
                  : 'Otomatis diperbarui dari Infaq & Pengeluaran'}
              </div>
            </div>
          </div>

          {/* Card 4: Panti Binaan */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="editorial-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="fw-medium" style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                  {isAll ? 'Panti Binaan' : 'Sheet Excel Aktif'}
                </span>
                <span className="fw-semibold" style={{ fontSize: '0.78rem', color: 'var(--amber-accent)' }}>
                  Paragon Peduli
                </span>
              </div>
              <div
                className="font-mono-tabular fw-semibold mb-2"
                style={{ fontSize: '1.35rem', color: 'var(--ink-primary)' }}
              >
                {isAll ? 'LKSA IZMI' : formatMonthYearID(selectedPeriod)}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                {isAll
                  ? 'Laporan s/d Oktober 2026 · Kota Bumi'
                  : 'Yayasan Panti Asuhan LKSA IZMI'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
