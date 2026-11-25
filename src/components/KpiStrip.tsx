import { formatRupiah } from '../utils/formatters';

interface KpiStripProps {
  totalIncome: number;
  totalExpense: number;
  incomeCount: number;
  expenseCount: number;
}

export function KpiStrip({
  totalIncome,
  totalExpense,
  incomeCount,
  expenseCount,
}: KpiStripProps) {
  const balance = totalIncome - totalExpense;
  const distributionRate =
    totalIncome > 0 ? Math.min(100, Math.round((totalExpense / totalIncome) * 100)) : 0;

  return (
    <section id="ringkasan" className="pb-4">
      <div className="container-xl">
        <div className="row g-3 g-lg-4">
          {/* Card 1: Total Pemasukan */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="editorial-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="fw-medium" style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                  Total Pemasukan
                </span>
                <span className="fw-semibold" style={{ fontSize: '0.78rem', color: 'var(--income-text)' }}>
                  <i className="bi bi-arrow-down-left me-1" aria-hidden="true" />
                  Kas Masuk
                </span>
              </div>
              <div
                className="font-mono-tabular fw-semibold mb-2"
                style={{ fontSize: '1.45rem', color: 'var(--ink-primary)' }}
              >
                {formatRupiah(totalIncome)}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                <span className="font-mono-tabular">{incomeCount}</span> transaksi donasi &amp; hibah tercatat
              </div>
            </div>
          </div>

          {/* Card 2: Total Pengeluaran */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="editorial-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="fw-medium" style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                  Total Pengeluaran
                </span>
                <span className="fw-semibold" style={{ fontSize: '0.78rem', color: 'var(--expense-text)' }}>
                  <i className="bi bi-arrow-up-right me-1" aria-hidden="true" />
                  Penyaluran
                </span>
              </div>
              <div
                className="font-mono-tabular fw-semibold mb-2"
                style={{ fontSize: '1.45rem', color: 'var(--ink-primary)' }}
              >
                {formatRupiah(totalExpense)}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                <span className="font-mono-tabular">{expenseCount}</span> realisasi baksos &amp; operasional
              </div>
            </div>
          </div>

          {/* Card 3: Saldo Kas Tersedia */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="editorial-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="fw-medium" style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                  Saldo Kas Tersedia
                </span>
                <span
                  className="fw-semibold"
                  style={{
                    fontSize: '0.78rem',
                    color: balance >= 0 ? 'var(--emerald-brand)' : 'var(--expense-text)',
                  }}
                >
                  {balance >= 0 ? 'Surplus Aman' : 'Defisit Kas'}
                </span>
              </div>
              <div
                className="font-mono-tabular fw-semibold mb-2"
                style={{
                  fontSize: '1.45rem',
                  color: balance >= 0 ? 'var(--emerald-brand)' : 'var(--expense-text)',
                }}
              >
                {formatRupiah(balance)}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                Rasio penyaluran dana <span className="font-mono-tabular fw-medium">{distributionRate}%</span>
              </div>
            </div>
          </div>

          {/* Card 4: Panti Binaan */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="editorial-card p-4 h-100">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="fw-medium" style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                  Panti Binaan
                </span>
                <span className="fw-semibold" style={{ fontSize: '0.78rem', color: 'var(--amber-accent)' }}>
                  Paragon Peduli
                </span>
              </div>
              <div
                className="font-mono-tabular fw-semibold mb-2"
                style={{ fontSize: '1.35rem', color: 'var(--ink-primary)' }}
              >
                LKSA IZMI
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                Periode Juli–November 2026 · Kota Bumi
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
