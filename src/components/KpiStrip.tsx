import { formatMonthYearID, formatRupiah } from '../utils/formatters';

export interface SheetOption {
  key: string; // 'all' | '2026-07' | '2026-08' | ...
  label: string;
}

interface KpiStripProps {
  selectedPeriod: string;
  latestMonthKey: string;
  onSelectPeriod: (period: string) => void;
  periodOptions: SheetOption[];
  openingBalance: number;
  newDonations: number;
  endingBalance: number;
  donorCount: number;
}

export function KpiStrip({
  selectedPeriod,
  latestMonthKey,
  onSelectPeriod,
  periodOptions,
  openingBalance,
  newDonations,
  endingBalance,
  donorCount,
}: KpiStripProps) {
  const isAll = selectedPeriod === 'all';
  const activeMonthKey = isAll ? latestMonthKey : selectedPeriod;
  const activeMonthLabel = activeMonthKey ? formatMonthYearID(activeMonthKey) : 'Terbaru';
  const activeMonthShort = activeMonthLabel.split(' ')[0] || 'Terbaru';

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
              Tersinkron otomatis dengan sheet terbaru di OneDrive Excel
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
                  {activeMonthKey === '2026-07'
                    ? 'Saldo Awal (Pra-Juli)'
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
                {activeMonthKey === '2026-07'
                  ? 'Saldo pertama tercatat di Sheet Juli'
                  : `Sisa saldo sebelumnya masuk sheet ${activeMonthShort}`}
              </div>
            </div>
          </div>

          {/* Card 2: Pemasukan / Donasi Masuk */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="editorial-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="fw-medium" style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                  Pemasukan {activeMonthShort}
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
                <span className="font-mono-tabular fw-medium text-dark">{donorCount}</span> entri donasi &amp; infaq di sheet ini
              </div>
            </div>
          </div>

          {/* Card 3: Total Saldo s/d Bulan Aktif */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="editorial-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="fw-medium" style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                  {isAll ? `Total sampai ${activeMonthShort}` : `Sisa Saldo ${activeMonthShort}`}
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
                Sisa lalu {formatRupiah(openingBalance)} + masuk − keluar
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
                {isAll ? 'LKSA IZMI' : activeMonthLabel}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                {isAll
                  ? `Laporan aktif s/d ${activeMonthLabel} · Kota Bumi`
                  : 'Yayasan Panti Asuhan LKSA IZMI'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
