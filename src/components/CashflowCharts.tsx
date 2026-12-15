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
  selectedPeriod: string;
  onSelectPeriod: (period: string) => void;
}

interface MonthlyPoint {
  monthKey: string;
  label: string;
  fullLabel: string;
  openingBalance: number;
  newIncome: number;
  sheetIncomeWithCarryOver: number;
  expense: number;
  net: number;
  endingBalance: number;
}

export function CashflowCharts({
  transactions,
  selectedPeriod,
  onSelectPeriod,
}: CashflowChartsProps) {
  const [periodRange, setPeriodRange] = useState<'all' | '3m'>('all');
  const [chartMode, setChartMode] = useState<'bar' | 'saldo'>('bar');
  const [rightTab, setRightTab] = useState<'sheet' | 'pemasukan' | 'pengeluaran'>('sheet');
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const allMonthlyData = useMemo<MonthlyPoint[]>(() => {
    const map = new Map<
      string,
      { initialBalance: number; newDonations: number; expense: number }
    >();

    for (const tx of transactions) {
      const key = tx.periodMonth ?? getMonthKey(tx.date);
      const current = map.get(key) ?? {
        initialBalance: 0,
        newDonations: 0,
        expense: 0,
      };
      if (tx.type === 'pemasukan') {
        if (tx.category === 'Saldo Awal (Pra-Juli 2026)') {
          current.initialBalance += tx.amount;
        } else {
          current.newDonations += tx.amount;
        }
      } else {
        current.expense += tx.amount;
      }
      map.set(key, current);
    }

    const sortedKeys = Array.from(map.keys()).sort();
    let runningBalance = 0;

    return sortedKeys.map((key) => {
      const entry = map.get(key)!;
      const opening = runningBalance + entry.initialBalance;
      const sheetAvailable = opening + entry.newDonations;
      const ending = sheetAvailable - entry.expense;
      runningBalance = ending;

      return {
        monthKey: key,
        label: formatShortMonthID(key),
        fullLabel: formatMonthYearID(key),
        openingBalance: opening,
        newIncome: entry.newDonations,
        sheetIncomeWithCarryOver: sheetAvailable,
        expense: entry.expense,
        net: entry.newDonations - entry.expense,
        endingBalance: ending,
      };
    });
  }, [transactions]);

  const monthlyData = useMemo(() => {
    return periodRange === '3m' ? allMonthlyData.slice(-3) : allMonthlyData;
  }, [allMonthlyData, periodRange]);

  const activePoint = useMemo(() => {
    if (monthlyData.length === 0) return null;
    if (hoveredMonth) {
      const hovered = monthlyData.find((item) => item.monthKey === hoveredMonth);
      if (hovered) return hovered;
    }
    if (selectedPeriod !== 'all') {
      const selected = monthlyData.find((item) => item.monthKey === selectedPeriod);
      if (selected) return selected;
    }
    return monthlyData[monthlyData.length - 1];
  }, [monthlyData, hoveredMonth, selectedPeriod]);

  const scopedTransactions = useMemo(() => {
    if (selectedPeriod === 'all') return transactions;
    return transactions.filter(
      (tx) => (tx.periodMonth ?? getMonthKey(tx.date)) === selectedPeriod
    );
  }, [transactions, selectedPeriod]);

  const categoryBreakdown = useMemo(() => {
    if (rightTab === 'sheet') return [];
    const map = new Map<string, number>();
    let grandTotal = 0;
    for (const tx of scopedTransactions) {
      if (tx.type === rightTab) {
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
  }, [scopedTransactions, rightTab]);

  const maxChartValue = useMemo(() => {
    if (monthlyData.length === 0) return 4_000_000;
    const maxVal = monthlyData.reduce((acc, m) => {
      if (chartMode === 'bar') {
        return Math.max(acc, m.newIncome, m.expense);
      }
      return Math.max(acc, m.endingBalance);
    }, 0);
    return Math.max(maxVal, 2_500_000);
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
                      Arus Kas &amp; Sisa Saldo per Sheet Excel
                    </h2>
                    <p className="mb-0" style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                      Grafik donasi masuk, penyaluran, dan akumulasi saldo akhir per sheet Excel
                    </p>
                  </div>

                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <div className="segmented-control" role="group" aria-label="Pilih rentang bulan">
                      <button
                        type="button"
                        onClick={() => setPeriodRange('all')}
                        className={`segmented-btn ${periodRange === 'all' ? 'active' : ''}`}
                      >
                        Semua Sheet
                      </button>
                      <button
                        type="button"
                        onClick={() => setPeriodRange('3m')}
                        className={`segmented-btn ${periodRange === '3m' ? 'active' : ''}`}
                      >
                        3 Terakhir
                      </button>
                    </div>

                    <div className="segmented-control" role="group" aria-label="Pilih tipe grafik">
                      <button
                        type="button"
                        onClick={() => setChartMode('bar')}
                        className={`segmented-btn ${chartMode === 'bar' ? 'active' : ''}`}
                      >
                        Donasi vs Keluar
                      </button>
                      <button
                        type="button"
                        onClick={() => setChartMode('saldo')}
                        className={`segmented-btn ${chartMode === 'saldo' ? 'active' : ''}`}
                      >
                        Sisa Saldo
                      </button>
                    </div>
                  </div>
                </div>

                {/* Selected / Hovered Month Strip */}
                {activePoint && (
                  <div
                    className="editorial-card-subtle px-3 py-2 mb-3 d-flex flex-wrap align-items-center justify-content-between gap-3"
                    style={{ fontSize: '0.8rem' }}
                  >
                    <span className="fw-semibold" style={{ color: 'var(--ink-primary)' }}>
                      Sheet {activePoint.fullLabel}
                    </span>
                    <div className="d-flex flex-wrap align-items-center gap-3 gap-xl-4">
                      <span>
                        <span className="text-muted me-1">Sisa Lalu/Awal:</span>
                        <span className="font-mono-tabular fw-semibold text-dark">
                          {formatRupiah(activePoint.openingBalance)}
                        </span>
                      </span>
                      <span>
                        <span className="text-muted me-1">Donasi:</span>
                        <span className="font-mono-tabular fw-semibold" style={{ color: 'var(--income-text)' }}>
                          {formatRupiah(activePoint.newIncome)}
                        </span>
                      </span>
                      <span>
                        <span className="text-muted me-1">Total Saldo:</span>
                        <span className="font-mono-tabular fw-semibold" style={{ color: 'var(--emerald-brand)' }}>
                          {formatRupiah(activePoint.endingBalance)}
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
                    aria-label="Grafik arus kas bulanan pemasukan dan saldo"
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
                        const incomeH = (point.newIncome / maxChartValue) * plotH;
                        const expenseH = (point.expense / maxChartValue) * plotH;
                        const incomeX = groupX + groupW / 2 - barW - gap / 2;
                        const expenseX = groupX + groupW / 2 + gap / 2;

                        return (
                          <g
                            key={point.monthKey}
                            style={{ cursor: 'pointer' }}
                            onMouseEnter={() => setHoveredMonth(point.monthKey)}
                            onMouseLeave={() => setHoveredMonth(null)}
                            onClick={() =>
                              onSelectPeriod(
                                selectedPeriod === point.monthKey ? 'all' : point.monthKey
                              )
                            }
                          >
                            <rect
                              x={groupX + 4}
                              y={padTop}
                              width={groupW - 8}
                              height={plotH}
                              rx="6"
                              fill={isActive ? 'rgba(20, 83, 45, 0.05)' : 'transparent'}
                            />
                            <rect
                              x={incomeX}
                              y={padTop + plotH - incomeH}
                              width={barW}
                              height={Math.max(2, incomeH)}
                              rx="4"
                              fill="#15803d"
                              opacity={isActive ? 1 : 0.85}
                            />
                            <rect
                              x={expenseX}
                              y={padTop + plotH - expenseH}
                              width={barW}
                              height={point.expense > 0 ? Math.max(3, expenseH) : 0}
                              rx="4"
                              fill="#c2410c"
                              opacity={isActive ? 1 : 0.85}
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

                      const barW = Math.min(40, groupW * 0.44);
                      const saldoH = (Math.max(0, point.endingBalance) / maxChartValue) * plotH;
                      const barX = groupX + (groupW - barW) / 2;
                      return (
                        <g
                          key={point.monthKey}
                          style={{ cursor: 'pointer' }}
                          onMouseEnter={() => setHoveredMonth(point.monthKey)}
                          onMouseLeave={() => setHoveredMonth(null)}
                          onClick={() =>
                            onSelectPeriod(
                              selectedPeriod === point.monthKey ? 'all' : point.monthKey
                            )
                          }
                        >
                          <rect
                            x={groupX + 4}
                            y={padTop}
                            width={groupW - 8}
                            height={plotH}
                            rx="6"
                            fill={isActive ? 'rgba(20, 83, 45, 0.05)' : 'transparent'}
                          />
                          <rect
                            x={barX}
                            y={padTop + plotH - saldoH}
                            width={barW}
                            height={Math.max(3, saldoH)}
                            rx="4"
                            fill="#14532d"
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
                            <span>Donasi Baru Bulanan</span>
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
                          <span>Sisa Saldo Akhir per Sheet</span>
                        </span>
                      )}
                    </div>
                    <span>Klik batang bulan untuk memfilter sheet</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right 4 cols: Rekap Sheet & Alokasi */}
          <div className="col-12 col-lg-4 d-flex">
            <div className="editorial-card p-4 w-100 d-flex flex-column justify-content-between">
              <div>
                <div className="mb-3">
                  <h2 className="font-display fs-5 fw-semibold mb-1">
                    Rekap Sheet &amp; Alokasi
                  </h2>
                  <p className="mb-0" style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                    {selectedPeriod === 'all'
                      ? 'Rekonsiliasi seluruh sheet Excel aktif'
                      : `Rincian sheet ${formatMonthYearID(selectedPeriod)}`}
                  </p>
                </div>

                <div className="segmented-control w-100 mb-4" role="group" aria-label="Pilih tab rekap kas">
                  <button
                    type="button"
                    onClick={() => setRightTab('sheet')}
                    className={`segmented-btn flex-grow-1 text-center ${
                      rightTab === 'sheet' ? 'active' : ''
                    }`}
                  >
                    Per Sheet
                  </button>
                  <button
                    type="button"
                    onClick={() => setRightTab('pemasukan')}
                    className={`segmented-btn flex-grow-1 text-center ${
                      rightTab === 'pemasukan' ? 'active' : ''
                    }`}
                  >
                    Pemasukan
                  </button>
                  <button
                    type="button"
                    onClick={() => setRightTab('pengeluaran')}
                    className={`segmented-btn flex-grow-1 text-center ${
                      rightTab === 'pengeluaran' ? 'active' : ''
                    }`}
                  >
                    Alokasi Belanja
                  </button>
                </div>

                {rightTab === 'sheet' ? (
                  <div className="table-responsive">
                    <table className="table table-sm align-middle mb-0" style={{ fontSize: '0.78rem' }}>
                      <thead>
                        <tr className="text-muted">
                          <th className="fw-semibold border-bottom pb-2">Sheet</th>
                          <th className="fw-semibold border-bottom pb-2 text-end">Sisa Lalu</th>
                          <th className="fw-semibold border-bottom pb-2 text-end">Donasi</th>
                          <th className="fw-semibold border-bottom pb-2 text-end">Saldo Akhir</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allMonthlyData.map((row) => {
                          const isSelected = selectedPeriod === row.monthKey;
                          return (
                            <tr
                              key={row.monthKey}
                              onClick={() =>
                                onSelectPeriod(isSelected ? 'all' : row.monthKey)
                              }
                              style={{
                                cursor: 'pointer',
                                backgroundColor: isSelected ? '#f2f7f4' : undefined,
                              }}
                            >
                              <td className="py-2 fw-medium">{row.label}</td>
                              <td className="py-2 text-end font-mono-tabular text-muted">
                                {formatCompactRupiah(row.openingBalance)}
                              </td>
                              <td className="py-2 text-end font-mono-tabular" style={{ color: 'var(--income-text)' }}>
                                {formatCompactRupiah(row.newIncome)}
                              </td>
                              <td className="py-2 text-end font-mono-tabular fw-semibold" style={{ color: 'var(--emerald-brand)' }}>
                                {formatRupiah(row.endingBalance)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {categoryBreakdown.length === 0 ? (
                      <p className="text-muted small mb-0">
                        {rightTab === 'pengeluaran'
                          ? 'Belum ada transaksi pengeluaran pada bulan ini.'
                          : 'Belum ada transaksi pemasukan pada periode ini.'}
                      </p>
                    ) : (
                      categoryBreakdown.map((item) => (
                        <div key={item.category}>
                          <div className="d-flex align-items-baseline justify-content-between gap-2 mb-1">
                            <span
                              className="fw-medium text-truncate"
                              style={{ fontSize: '0.83rem', color: 'var(--ink-primary)' }}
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
                          <div
                            className="progress-editorial mb-1"
                            role="progressbar"
                            aria-valuenow={item.percentage}
                            aria-valuemin={0}
                            aria-valuemax={100}
                          >
                            <div
                              style={{
                                width: `${item.percentage}%`,
                                height: '100%',
                                backgroundColor:
                                  rightTab === 'pemasukan' ? '#15803d' : '#b45309',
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
                )}
              </div>

              <div className="pt-3 mt-4 border-top" style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                {rightTab === 'sheet'
                  ? 'Sisa saldo bulan lalu + donasi − pengeluaran = saldo akhir sheet.'
                  : 'Otomatis diperbarui dari sinkronisasi Excel & input Infaq/Pengeluaran.'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
