import { useMemo, useState } from 'react';
import { Transaction, TransactionType } from '../types/finance';
import {
  formatDateID,
  formatMonthYearID,
  formatRupiah,
  getMonthKey,
} from '../utils/formatters';

interface TransactionTableProps {
  transactions: Transaction[];
  selectedPeriod: string;
  onSelectPeriod: (period: string) => void;
  onOpenInfaqModal: () => void;
  onOpenExpenseModal: () => void;
  onDelete: (id: string) => void;
  onViewDetail: (tx: Transaction) => void;
  onExportFilteredCsv: (filtered: Transaction[]) => void;
  onResetSampleData: () => void;
}

export function TransactionTable({
  transactions,
  selectedPeriod,
  onSelectPeriod,
  onOpenInfaqModal,
  onOpenExpenseModal,
  onDelete,
  onViewDetail,
  onExportFilteredCsv,
  onResetSampleData,
}: TransactionTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'date_desc' | 'date_asc' | 'amount_desc'>('date_desc');
  const [page, setPage] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const pageSize = 12;

  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    for (const tx of transactions) {
      if (typeFilter === 'all' || tx.type === typeFilter) {
        set.add(tx.category);
      }
    }
    return Array.from(set).sort();
  }, [transactions, typeFilter]);

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    for (const tx of transactions) {
      set.add(tx.periodMonth ?? getMonthKey(tx.date));
    }
    return Array.from(set).sort().reverse();
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const result = transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (
        selectedPeriod !== 'all' &&
        (tx.periodMonth ?? getMonthKey(tx.date)) !== selectedPeriod
      ) {
        return false;
      }
      if (query) {
        const searchable =
          `${tx.referenceCode} ${tx.description} ${tx.counterparty} ${tx.category} ${tx.pic}`.toLowerCase();
        if (!searchable.includes(query)) return false;
      }
      return true;
    });

    return result.sort((a, b) => {
      if (sortOrder === 'date_asc') return a.date.localeCompare(b.date);
      if (sortOrder === 'amount_desc') return b.amount - a.amount;
      return b.date.localeCompare(a.date);
    });
  }, [transactions, searchQuery, typeFilter, categoryFilter, selectedPeriod, sortOrder]);

  const filteredCounts = useMemo(() => {
    let incomeCount = 0;
    let expenseCount = 0;
    for (const tx of filteredTransactions) {
      if (tx.type === 'pemasukan') incomeCount += 1;
      else expenseCount += 1;
    }
    return { incomeCount, expenseCount };
  }, [filteredTransactions]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredTransactions.slice(start, start + pageSize);
  }, [filteredTransactions, safePage]);

  const clearFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    onSelectPeriod('all');
    setSortOrder('date_desc');
    setPage(1);
  };

  const hasActiveFilter =
    searchQuery !== '' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    selectedPeriod !== 'all';

  return (
    <section id="buku-kas" className="pb-5">
      <div className="container-xl">
        <div className="editorial-card p-4">
          {/* Header & Automatic Menu Actions */}
          <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-4">
            <div>
              <h2 className="font-display fs-4 fw-semibold mb-1">
                Buku Kas Pemasukan &amp; Pengeluaran Otomatis
              </h2>
              <p className="mb-0" style={{ fontSize: '0.875rem', color: 'var(--ink-muted)' }}>
                Transaksi masuk otomatis dari fitur Infaq dan Pengeluaran lengkap dengan lampiran bukti.
              </p>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2 no-print">
              <button
                type="button"
                onClick={onOpenInfaqModal}
                className="btn btn-brand btn-sm d-inline-flex align-items-center gap-1 text-nowrap"
              >
                <i className="bi bi-heart-fill" aria-hidden="true" />
                <span>Infaq</span>
              </button>
              <button
                type="button"
                onClick={onOpenExpenseModal}
                className="btn btn-brand-outline btn-sm d-inline-flex align-items-center gap-1 text-nowrap"
              >
                <i className="bi bi-receipt" aria-hidden="true" />
                <span>Pengeluaran</span>
              </button>
              <button
                type="button"
                onClick={() => onExportFilteredCsv(filteredTransactions)}
                className="btn btn-brand-outline btn-sm d-inline-flex align-items-center gap-1 text-nowrap"
              >
                <i className="bi bi-file-earmark-spreadsheet" aria-hidden="true" />
                <span>Ekspor CSV</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn btn-brand-outline btn-sm d-inline-flex align-items-center gap-1 text-nowrap"
              >
                <i className="bi bi-printer" aria-hidden="true" />
                <span>Cetak</span>
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="btn btn-brand-outline btn-sm d-inline-flex align-items-center gap-1 text-nowrap"
                  title="Kembalikan data resmi Excel"
                >
                  <i className="bi bi-arrow-counterclockwise" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              ) : (
                <div className="d-inline-flex align-items-center gap-1 border rounded px-2 py-1 bg-light">
                  <span className="small text-muted me-1">Reset data?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetSampleData();
                      setConfirmReset(false);
                      clearFilters();
                    }}
                    className="btn btn-danger btn-sm py-0 px-2"
                  >
                    Ya
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="btn btn-light btn-sm py-0 px-2 border"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bootstrap Filter Controls Row */}
          <div className="row g-2 g-md-3 align-items-center mb-4 no-print">
            <div className="col-12 col-lg-4">
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-white border-end-0 text-muted">
                  <i className="bi bi-search" aria-hidden="true" />
                </span>
                <input
                  type="search"
                  className="form-control border-start-0"
                  placeholder="Cari uraian, donatur, penerima, kode..."
                  value={searchQuery}
                  aria-label="Cari transaksi kas"
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            </div>

            <div className="col-12 col-sm-auto">
              <div className="segmented-control" role="group" aria-label="Filter jenis transaksi">
                <button
                  type="button"
                  onClick={() => {
                    setTypeFilter('all');
                    setCategoryFilter('all');
                    setPage(1);
                  }}
                  className={`segmented-btn ${typeFilter === 'all' ? 'active' : ''}`}
                >
                  Semua
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTypeFilter('pemasukan');
                    setCategoryFilter('all');
                    setPage(1);
                  }}
                  className={`segmented-btn ${typeFilter === 'pemasukan' ? 'active' : ''}`}
                >
                  Pemasukan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTypeFilter('pengeluaran');
                    setCategoryFilter('all');
                    setPage(1);
                  }}
                  className={`segmented-btn ${typeFilter === 'pengeluaran' ? 'active' : ''}`}
                >
                  Pengeluaran
                </button>
              </div>
            </div>

            <div className="col-6 col-sm-4 col-lg-2">
              <select
                className="form-select form-select-sm"
                aria-label="Filter kategori"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">Semua Kategori</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-6 col-sm-4 col-lg-2">
              <select
                className="form-select form-select-sm"
                aria-label="Filter bulan"
                value={selectedPeriod}
                onChange={(e) => {
                  onSelectPeriod(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">Semua Bulan</option>
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {formatMonthYearID(m)}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-sm-4 col-lg-auto ms-lg-auto">
              <select
                className="form-select form-select-sm"
                aria-label="Urutkan transaksi"
                value={sortOrder}
                onChange={(e) =>
                  setSortOrder(e.target.value as 'date_desc' | 'date_asc' | 'amount_desc')
                }
              >
                <option value="date_desc">Terbaru</option>
                <option value="date_asc">Terlama</option>
                <option value="amount_desc">Nominal Terbesar</option>
              </select>
            </div>
          </div>

          {/* Filtered Count Summary Bar */}
          <div
            className="editorial-card-subtle px-3 py-2 mb-3 d-flex flex-wrap align-items-center justify-content-between gap-3"
            style={{ fontSize: '0.82rem' }}
          >
            <div className="d-flex flex-wrap align-items-center gap-2 text-muted">
              <span>
                Menampilkan <strong className="text-dark font-mono-tabular">{filteredTransactions.length}</strong> catatan buku kas
              </span>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="btn btn-link btn-sm p-0 text-decoration-underline ms-2"
                  style={{ color: 'var(--emerald-brand)', fontSize: '0.8rem' }}
                >
                  Hapus filter
                </button>
              )}
            </div>

            <div className="d-flex flex-wrap align-items-center gap-3 text-muted">
              <span>
                <span className="font-mono-tabular fw-semibold" style={{ color: 'var(--income-text)' }}>
                  {filteredCounts.incomeCount}
                </span>{' '}
                catatan infaq/masuk
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <span className="font-mono-tabular fw-semibold" style={{ color: 'var(--expense-text)' }}>
                  {filteredCounts.expenseCount}
                </span>{' '}
                catatan penyaluran/keluar
              </span>
            </div>
          </div>

          {/* Ledger Table or Empty State */}
          {paginatedRows.length === 0 ? (
            <div className="text-center py-5 border rounded-3 bg-light bg-opacity-50">
              <i className="bi bi-journal-x fs-2 text-muted d-block mb-2" aria-hidden="true" />
              <h3 className="fs-6 fw-semibold mb-1">Tidak ada transaksi yang cocok</h3>
              <p className="text-muted small mb-3">
                Coba ubah kata kunci pencarian atau filter bulan, atau catat lewat Infaq / Pengeluaran.
              </p>
              <div className="d-flex justify-content-center gap-2">
                {hasActiveFilter && (
                  <button type="button" onClick={clearFilters} className="btn btn-brand-outline btn-sm">
                    Reset Filter
                  </button>
                )}
                <button type="button" onClick={onOpenInfaqModal} className="btn btn-brand btn-sm">
                  Catat Infaq
                </button>
              </div>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle ledger-table mb-0">
                <thead>
                  <tr>
                    <th scope="col">Tanggal &amp; Kode</th>
                    <th scope="col">Jenis</th>
                    <th scope="col">Uraian &amp; Pihak Terkait</th>
                    <th scope="col">Kategori</th>
                    <th scope="col">Metode</th>
                    <th scope="col" className="text-end">
                      Nominal
                    </th>
                    <th scope="col" className="text-end no-print">
                      Bukti / Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedRows.map((tx) => {
                    const isIncome = tx.type === 'pemasukan';
                    return (
                      <tr key={tx.id}>
                        <td className="text-nowrap">
                          <div className="font-mono-tabular fw-medium" style={{ fontSize: '0.82rem' }}>
                            {formatDateID(tx.date)}
                          </div>
                          <div className="font-mono-tabular" style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                            {tx.referenceCode}
                          </div>
                        </td>
                        <td className="text-nowrap">
                          <span
                            className="fw-semibold d-inline-flex align-items-center gap-1"
                            style={{
                              fontSize: '0.8rem',
                              color: isIncome ? 'var(--income-text)' : 'var(--expense-text)',
                            }}
                          >
                            <i
                              className={`bi ${
                                isIncome ? 'bi-arrow-down-left' : 'bi-arrow-up-right'
                              }`}
                              aria-hidden="true"
                            />
                            <span>{isIncome ? 'Pemasukan' : 'Pengeluaran'}</span>
                          </span>
                        </td>
                        <td style={{ minWidth: '240px', maxWidth: '340px' }}>
                          <div className="fw-medium text-truncate" title={tx.description}>
                            {tx.description}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                            {isIncome ? 'Donatur: ' : 'Penerima: '}
                            <span>{tx.counterparty}</span>
                            {tx.attachmentUrl && (
                              <>
                                <span className="mx-1" aria-hidden="true">·</span>
                                <span style={{ color: 'var(--emerald-brand)' }}>
                                  <i className="bi bi-paperclip me-1" aria-hidden="true" />
                                  Lampiran terlampir
                                </span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="text-nowrap" style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                          {tx.category}
                        </td>
                        <td className="text-nowrap" style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                          {tx.paymentMethod}
                        </td>
                        <td
                          className="text-end font-mono-tabular fw-semibold text-nowrap"
                          style={{
                            color: isIncome ? 'var(--income-text)' : 'var(--expense-text)',
                          }}
                        >
                          {isIncome ? '+' : '-'} {formatRupiah(tx.amount)}
                        </td>
                        <td className="text-end text-nowrap no-print">
                          {confirmDeleteId === tx.id ? (
                            <div className="d-inline-flex align-items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onDelete(tx.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="btn btn-danger btn-sm py-0 px-2"
                                style={{ fontSize: '0.75rem' }}
                              >
                                Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="btn btn-light border btn-sm py-0 px-2"
                                style={{ fontSize: '0.75rem' }}
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <div className="btn-group btn-group-sm" role="group" aria-label={`Aksi untuk ${tx.referenceCode}`}>
                              <button
                                type="button"
                                onClick={() => onViewDetail(tx)}
                                className="btn btn-light border"
                                title="Lihat detail & lampiran bukti"
                                aria-label={`Detail ${tx.referenceCode}`}
                              >
                                <i className="bi bi-eye" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(tx.id)}
                                className="btn btn-light border text-danger"
                                title="Hapus transaksi"
                                aria-label={`Hapus ${tx.referenceCode}`}
                              >
                                <i className="bi bi-trash" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          {totalPages > 1 && (
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 pt-3 mt-3 border-top no-print">
              <div className="small text-muted">
                Halaman <span className="font-mono-tabular fw-semibold text-dark">{safePage}</span> dari{' '}
                <span className="font-mono-tabular fw-semibold text-dark">{totalPages}</span>
              </div>
              <nav aria-label="Navigasi halaman buku kas">
                <ul className="pagination pagination-sm mb-0">
                  <li className={`page-item ${safePage <= 1 ? 'disabled' : ''}`}>
                    <button
                      type="button"
                      className="page-link"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={safePage <= 1}
                    >
                      Sebelumnya
                    </button>
                  </li>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(
                      (pageNum) =>
                        pageNum === 1 ||
                        pageNum === totalPages ||
                        Math.abs(pageNum - safePage) <= 1
                    )
                    .reduce<(number | 'ellipsis')[]>((acc, pageNum, idx, arr) => {
                      if (idx > 0 && pageNum - arr[idx - 1] > 1) {
                        acc.push('ellipsis');
                      }
                      acc.push(pageNum);
                      return acc;
                    }, [])
                    .map((item, idx) =>
                      item === 'ellipsis' ? (
                        <li key={`el-${idx}`} className="page-item disabled">
                          <span className="page-link">...</span>
                        </li>
                      ) : (
                        <li
                          key={item}
                          className={`page-item ${item === safePage ? 'active' : ''}`}
                        >
                          <button
                            type="button"
                            className="page-link"
                            style={
                              item === safePage
                                ? {
                                    backgroundColor: 'var(--emerald-brand)',
                                    borderColor: 'var(--emerald-brand)',
                                    color: '#fff',
                                  }
                                : { color: 'var(--ink-primary)' }
                            }
                            onClick={() => setPage(item)}
                          >
                            {item}
                          </button>
                        </li>
                      )
                    )}
                  <li className={`page-item ${safePage >= totalPages ? 'disabled' : ''}`}>
                    <button
                      type="button"
                      className="page-link"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={safePage >= totalPages}
                    >
                      Berikutnya
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
