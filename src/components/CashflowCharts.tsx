import { useMemo, useState } from 'react';
import { Transaction } from '../types/finance';
import {
  formatCompactRupiah,
  formatMonthYearID,
  formatRupiah,
  formatShortMonthID,
  getMonthKey,
} from '../utils/formatters';

interface CashflowChartsProps {
  transactions: Transaction[];
}

interface MonthlyPoint {
  monthKey: string;
  label: string;
  fullLabel: string;
  income: number;
  expense: number;
  net: number;
}

export function CashflowCharts({ transactions }: CashflowChartsProps) {
  const [periodRange, setPeriodRange] = useState<'all' | '3m'>('all');
  const [chartMode, setChartMode] = useState<'bar' | 'net'>('bar');
  const [breakdownType, setBreakdownType] = useState<'pengeluaran' | 'pemasukan'>('pengeluaran');
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const monthlyData = useMemo<MonthlyPoint[]>(() => {
    const map = new Map<string, { income: number; expense: number }>();
    for (const tx of transactions) {
      const key = tx.periodMonth ?? getMonthKey(tx.date);
      const current = map.get(key) ?? { income: 0, expense: 0 };
      if (tx.type === 'pemasukan') {
        current.income += tx.amount;
      } else {
        current.expense += tx.amount;
      }
      map.set(key, current);
    }

    const sortedKeys = Array.from(map.keys()).sort();
    const slicedKeys = periodRange === '3m' ? sortedKeys.slice(-3) : sortedKeys;

    return slicedKeys.map((key) => {
      const entry = map.get(key)!;
      return {
        monthKey: key,
        label: formatShortMonthID(key),
        fullLabel: formatMonthYearID(key),
        income: entry.income,
        expense: entry.expense,
        net: entry.income - entry.expense,
      };
    });
  }, [transactions, periodRange]);

  const activePoint = useMemo(() => {
    if (monthlyData.length === 0) return null;
    return (
      monthlyData.find((item) => item.monthKey === hoveredMonth) ??
      monthlyData[monthlyData.length - 1]
    );
  }, [monthlyData, hoveredMonth]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    let grandTotal = 0;
    for (const tx of transactions) {
      if (tx.type === breakdownType) {
        map.set(tx.category, (map.get(tx.category) ?? 0) + tx.amount);
        grandTotal += tx.amount;
      }
    }
    return Array.from(map.entries())
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: grandTotal > 0 ? Math.round((amount / grandTotal) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [transactions, breakdownType]);

  const maxChartValue = useMemo(() => {
    if (monthlyData.length === 0) return 10_000_000;
    const maxVal = monthlyData.reduce((acc, m) => {
      if (chartMode === 'bar') {
        return Math.max(acc, m.income, m.expense);
      }
      return Math.max(acc, Math.abs(m.net));
    }, 0);
    return Math.max(maxVal, 5_000_000);
  }, [monthlyData, chartMode]);

  const svgWidth = 680;
  const svgHeight = 250;
  const padLeft = 64;
  const padRight = 20;
  const padTop = 18;
  const padBottom = 34;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  return (
    <section className="pb-4">
      <div className="container-xl">
        <div className="row g-4 align-items-stretch">
          {/* Left 8 cols: Monthly Cashflow SVG Chart */}
          <div className="col-12 col-lg-8 d-flex">
            <div className="editorial-card p-4 w-100 d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-3">
                  <div>
                    <h2 className="font-display fs-5 fw-semibold mb-1">
                      Arus Kas Bulanan Panti &amp; Baksos
                    </h2>
                    <p className="mb-0" style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                      Perbandingan pemasukan donasi terhadap realisasi penyaluran per bulan
                    </p>
                  </div>

                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <div className="segmented-control" role="group" aria-label="Pilih rentang bulan">
                      <button
                        type="button"
                        onClick={() => setPeriodRange('all')}
                        className={`segmented-btn ${periodRange === 'all' ? 'active' : ''}`}
                      >
                        Semua Bulan
                      </button>
                      <button
                        type="button"
                        onClick={() => setPeriodRange('3m')}
                        className={`segmented-btn ${periodRange === '3m' ? 'active' : ''}`}
                      >
                        3 Bulan
                      </button>
                    </div>

                    <div className="segmented-control" role="group" aria-label="Pilih tipe grafik">
                      <button
                        type="button"
                        onClick={() => setChartMode('bar')}
                        className={`segmented-btn ${chartMode === 'bar' ? 'active' : ''}`}
                      >
                        Masuk vs Keluar
                      </button>
                      <button
                        type="button"
                        onClick={() => setChartMode('net')}
                        className={`segmented-btn ${chartMode === 'net' ? 'active' : ''}`}
                      >
                        Selisih Kas
                      </button>
                    </div>
                  </div>
                </div>

                {/* Selected / Hovered Month Strip */}
                {activePoint && (
                  <div
                    className="editorial-card-subtle px-3 py-2 mb-3 d-flex flex-wrap align-items-center justify-content-between gap-3"
                    style={{ fontSize: '0.82rem' }}
                  >
                    <span className="fw-semibold" style={{ color: 'var(--ink-primary)' }}>
                      {activePoint.fullLabel}
                    </span>
                    <div className="d-flex flex-wrap align-items-center gap-4">
                      <span>
                        <span className="text-muted me-1">Pemasukan:</span>
                        <span className="font-mono-tabular fw-semibold" style={{ color: 'var(--income-text)' }}>
                          {formatRupiah(activePoint.income)}
                        </span>
                      </span>
                      <span>
                        <span className="text-muted me-1">Pengeluaran:</span>
                        <span className="font-mono-tabular fw-semibold" style={{ color: 'var(--expense-text)' }}>
                          {formatRupiah(activePoint.expense)}
                        </span>
                      </span>
                      <span>
                        <span className="text-muted me-1">Surplus/Defisit:</span>
                        <span
                          className="font-mono-tabular fw-semibold"
                          style={{
                            color: activePoint.net >= 0 ? 'var(--emerald-brand)' : 'var(--expense-text)',
                          }}
                        >
                          {formatRupiah(activePoint.net)}
                        </span>
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Responsive SVG Chart */}
              {monthlyData.length === 0 ? (
                <div className="py-5 text-center text-muted small">
                  Belum ada data transaksi bulanan untuk ditampilkan.
                </div>
              ) : (
                <div className="w-100">
                  <svg
                    viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                    className="w-100"
                    style={{ height: 'auto', maxHeight: '265px' }}
                    role="img"
                    aria-label="Grafik arus kas bulanan pemasukan dan pengeluaran"
                  >
                    {/* Horizontal Gridlines */}
                    {[0, 0.25, 0.5, 0.75, 1].map((step) => {
                      const y = padTop + plotH - step * plotH;
                      const tickValue = Math.round(maxChartValue * step);
                      return (
                        <g key={step}>
                          <line
                            x1={padLeft}
                            y1={y}
                            x2={svgWidth - padRight}
                            y2={y}
                            stroke="#e5e9e6"
                            strokeWidth="1"
                            strokeDasharray={step === 0 ? undefined : '3 3'}
                          />
                          <text
                            x={padLeft - 10}
                            y={y + 4}
                            textAnchor="end"
                            fill="#6c7972"
                            fontSize="10.5"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {step === 0 ? 'Rp 0' : formatCompactRupiah(tickValue)}
                          </text>
                        </g>
                      );
                    })}

                    {/* Bars */}
                    {monthlyData.map((point, index) => {
                      const groupW = plotW / monthlyData.length;
                      const groupX = padLeft + index * groupW;
                      const isActive = activePoint?.monthKey === point.monthKey;

                      if (chartMode === 'bar') {
                        const barW = Math.min(28, groupW * 0.28);
                        const gap = 6;
                        const incomeH = (point.income / maxChartValue) * plotH;
                        const expenseH = (point.expense / maxChartValue) * plotH;
                        const incomeX = groupX + groupW / 2 - barW - gap / 2;
                        const expenseX = groupX + groupW / 2 + gap / 2;

                        return (
                          <g
                            key={point.monthKey}
                            style={{ cursor: 'pointer' }}
                            onMouseEnter={() => setHoveredMonth(point.monthKey)}
                            onClick={() => setHoveredMonth(point.monthKey)}
                          >
                            <rect
                              x={groupX + 4}
                              y={padTop}
                              width={groupW - 8}
                              height={plotH}
                              rx="6"
                              fill={isActive ? 'rgba(20, 83, 45, 0.04)' : 'transparent'}
                            />
                            {/* Income Bar */}
                            <rect
                              x={incomeX}
                              y={padTop + plotH - incomeH}
                              width={barW}
                              height={Math.max(2, incomeH)}
                              rx="4"
                              fill="#15803d"
                              opacity={isActive ? 1 : 0.86}
                            />
                            {/* Expense Bar */}
                            <rect
                              x={expenseX}
                              y={padTop + plotH - expenseH}
                              width={barW}
                              height={Math.max(2, expenseH)}
                              rx="4"
                              fill="#c2410c"
                              opacity={isActive ? 1 : 0.86}
                            />
                            <text
                              x={groupX + groupW / 2}
                              y={svgHeight - 10}
                              textAnchor="middle"
                              fill={isActive ? '#141c18' : '#5e6b64'}
                              fontWeight={isActive ? '600' : '500'}
                              fontSize="11.5"
                              fontFamily="Plus Jakarta Sans, sans-serif"
                            >
                              {point.label}
                            </text>
                          </g>
                        );
                      }

                      // Net Surplus Bar
                      const barW = Math.min(38, groupW * 0.42);
                      const netH = (Math.abs(point.net) / maxChartValue) * plotH;
                      const barX = groupX + (groupW - barW) / 2;
                      return (
                        <g
                          key={point.monthKey}
                          style={{ cursor: 'pointer' }}
                          onMouseEnter={() => setHoveredMonth(point.monthKey)}
                          onClick={() => setHoveredMonth(point.monthKey)}
                        >
                          <rect
                            x={groupX + 4}
                            y={padTop}
                            width={groupW - 8}
                            height={plotH}
                            rx="6"
                            fill={isActive ? 'rgba(20, 83, 45, 0.04)' : 'transparent'}
                          />
                          <rect
                            x={barX}
                            y={padTop + plotH - netH}
                            width={barW}
                            height={Math.max(3, netH)}
                            rx="4"
                            fill={point.net >= 0 ? '#14532d' : '#b91c1c'}
                            opacity={isActive ? 1 : 0.88}
                          />
                          <text
                            x={groupX + groupW / 2}
                            y={svgHeight - 10}
                            textAnchor="middle"
                            fill={isActive ? '#141c18' : '#5e6b64'}
                            fontWeight={isActive ? '600' : '500'}
                            fontSize="11.5"
                            fontFamily="Plus Jakarta Sans, sans-serif"
                          >
                            {point.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  {/* Legend */}
                  <div
                    className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-2 border-top"
                    style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}
                  >
                    <div className="d-flex align-items-center gap-4">
                      {chartMode === 'bar' ? (
                        <>
                          <span className="d-inline-flex align-items-center gap-2">
                            <span
                              style={{
                                width: '10px',
                                height: '10px',
                                borderRadius: '2px',
                                backgroundColor: '#15803d',
                                display: 'inline-block',
                              }}
                            />
                            <span>Pemasukan Donasi</span>
                          </span>
                          <span className="d-inline-flex align-items-center gap-2">
                            <span
                              style={{
                                width: '10px',
                                height: '10px',
                                borderRadius: '2px',
                                backgroundColor: '#c2410c',
                                display: 'inline-block',
                              }}
                            />
                            <span>Pengeluaran &amp; Baksos</span>
                          </span>
                        </>
                      ) : (
                        <span className="d-inline-flex align-items-center gap-2">
                          <span
                            style={{
                              width: '10px',
                              height: '10px',
                              borderRadius: '2px',
                              backgroundColor: '#14532d',
                              display: 'inline-block',
                            }}
                          />
                          <span>Surplus Kas Bersih Bulanan</span>
                        </span>
                      )}
                    </div>
                    <span>Arahkan kursor atau klik batang bulan untuk detail</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right 4 cols: Category Allocation Breakdown */}
          <div className="col-12 col-lg-4 d-flex">
            <div className="editorial-card p-4 w-100 d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                  <div>
                    <h2 className="font-display fs-5 fw-semibold mb-1">
                      Alokasi per Kategori
                    </h2>
                    <p className="mb-0" style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                      Rincian porsi pemasukan &amp; pengeluaran
                    </p>
                  </div>
                </div>

                <div className="segmented-control w-100 mb-4" role="group" aria-label="Pilih kategori arus kas">
                  <button
                    type="button"
                    onClick={() => setBreakdownType('pengeluaran')}
                    className={`segmented-btn flex-grow-1 text-center ${
                      breakdownType === 'pengeluaran' ? 'active' : ''
                    }`}
                  >
                    Pengeluaran
                  </button>
                  <button
                    type="button"
                    onClick={() => setBreakdownType('pemasukan')}
                    className={`segmented-btn flex-grow-1 text-center ${
                      breakdownType === 'pemasukan' ? 'active' : ''
                    }`}
                  >
                    Pemasukan
                  </button>
                </div>

                <div className="d-flex flex-column gap-3">
                  {categoryBreakdown.length === 0 ? (
                    <p className="text-muted small mb-0">Belum ada data kategori.</p>
                  ) : (
                    categoryBreakdown.map((item) => (
                      <div key={item.category}>
                        <div className="d-flex align-items-baseline justify-content-between gap-2 mb-1">
                          <span
                            className="fw-medium text-truncate"
                            style={{ fontSize: '0.84rem', color: 'var(--ink-primary)' }}
                            title={item.category}
                          >
                            {item.category}
                          </span>
                          <span
                            className="font-mono-tabular fw-semibold flex-shrink-0"
                            style={{ fontSize: '0.82rem', color: 'var(--ink-primary)' }}
                          >
                            {item.percentage}%
                          </span>
                        </div>
                        <div className="progress-editorial mb-1" role="progressbar" aria-valuenow={item.percentage} aria-valuemin={0} aria-valuemax={100}>
                          <div
                            style={{
                              width: `${item.percentage}%`,
                              height: '100%',
                              backgroundColor:
                                breakdownType === 'pemasukan' ? '#15803d' : '#b45309',
                              transition: 'width 240ms cubic-bezier(0.16, 1, 0.3, 1)',
                            }}
                          />
                        </div>
                        <div
                          className="font-mono-tabular"
                          style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}
                        >
                          {formatRupiah(item.amount)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-3 mt-4 border-top" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                Proporsi dihitung otomatis dari seluruh buku kas aktif.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
