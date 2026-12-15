import { useCallback, useEffect, useMemo, useState } from 'react';
import { CashflowCharts } from './components/CashflowCharts';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { KpiStrip, SheetOption } from './components/KpiStrip';
import {
  ExpenseModal,
  InfaqModal,
  PhotoLightboxModal,
  SourceInfoModal,
  TransactionDetailModal,
} from './components/Modals';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/PWAInstallButton';
import { ProgramsAndGallery } from './components/ProgramsAndGallery';
import { TransactionTable } from './components/TransactionTable';
import {
  CHARITY_PROGRAMS,
  GALLERY_PHOTOS,
  INITIAL_TRANSACTIONS,
  ORGANIZATION_INFO,
} from './data/initialData';
import {
  ExpenseCategory,
  GalleryPhoto,
  LiveSyncResponse,
  Transaction,
} from './types/finance';
import { exportTransactionsToCsv, formatShortMonthID, getMonthKey } from './utils/formatters';

const LOCAL_ENTRIES_STORAGE_KEY = 'baksos_kemas_zonac_local_entries_v1';
const SYNCED_CACHE_STORAGE_KEY = 'baksos_kemas_zonac_live_cache_v1';

function readCachedLiveSync(): Partial<LiveSyncResponse> | null {
  try {
    const raw = localStorage.getItem(SYNCED_CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LiveSyncResponse>;
    if (parsed && Array.isArray(parsed.transactions) && parsed.transactions.length > 0) {
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export default function App() {
  const initialCachedSync = useMemo(() => readCachedLiveSync(), []);

  const [excelTransactions, setExcelTransactions] = useState<Transaction[]>(() => {
    if (initialCachedSync?.transactions && initialCachedSync.transactions.length > 0) {
      return initialCachedSync.transactions;
    }
    return INITIAL_TRANSACTIONS.map((t) => ({ ...t, source: 'excel' as const }));
  });

  const [localEntries, setLocalEntries] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_ENTRIES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(
    () => initialCachedSync?.lastSyncedAt ?? null
  );
  const [liveSiteUrl, setLiveSiteUrl] = useState<string>(
    () => initialCachedSync?.sourceSiteUrl ?? ORGANIZATION_INFO.sourceSiteUrl
  );
  const [liveExcelUrl, setLiveExcelUrl] = useState<string>(
    () => initialCachedSync?.financialReportUrl ?? ORGANIZATION_INFO.financialReportUrl
  );

  const [selectedPeriod, setSelectedPeriod] = useState<string>('all');
  const [infaqModalOpen, setInfaqModalOpen] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [presetExpenseCategory, setPresetExpenseCategory] = useState<ExpenseCategory | undefined>(
    undefined
  );
  const [presetExpensePurpose, setPresetExpensePurpose] = useState<string | undefined>(undefined);

  const [detailTx, setDetailTx] = useState<Transaction | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);
  const [sourceModalOpen, setSourceModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleHashShortcut = () => {
      if (window.location.hash === '#infaq') {
        setInfaqModalOpen(true);
      } else if (window.location.hash === '#pengeluaran') {
        setExpenseModalOpen(true);
      }
    };
    handleHashShortcut();
    window.addEventListener('hashchange', handleHashShortcut);
    return () => window.removeEventListener('hashchange', handleHashShortcut);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_ENTRIES_STORAGE_KEY, JSON.stringify(localEntries));
    } catch {
      // Ignore storage quota errors
    }
  }, [localEntries]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const syncWithApi = useCallback(async (forceRefresh = false, showFeedback = false) => {
    setIsSyncing(true);
    try {
      const endpoint = forceRefresh
        ? '/api/sync-keuangan?refresh=1'
        : '/api/sync-keuangan';
      const response = await fetch(endpoint, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = (await response.json()) as LiveSyncResponse;
      if (Array.isArray(data.transactions) && data.transactions.length > 0) {
        setExcelTransactions(data.transactions);
        try {
          localStorage.setItem(
            SYNCED_CACHE_STORAGE_KEY,
            JSON.stringify({
              transactions: data.transactions,
              lastSyncedAt: data.lastSyncedAt,
              sourceSiteUrl: data.sourceSiteUrl,
              financialReportUrl: data.financialReportUrl,
            })
          );
        } catch {
          // Ignore quota limits
        }
      }
      if (data.sourceSiteUrl) setLiveSiteUrl(data.sourceSiteUrl);
      if (data.financialReportUrl) setLiveExcelUrl(data.financialReportUrl);
      if (data.lastSyncedAt) setLastSyncedAt(data.lastSyncedAt);

      if (showFeedback) {
        setToastMessage(
          data.excelConnected
            ? 'Data pemasukan & saldo berhasil disinkronkan dan disimpan untuk mode offline.'
            : 'Tersambung dengan Situs Kemas Zona C (menggunakan arsip terbaru).'
        );
      }
    } catch {
      if (showFeedback) {
        setToastMessage('Perangkat sedang offline — menampilkan buku kas yang tersimpan lokal.');
      }
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    syncWithApi(false, false);
  }, [syncWithApi]);

  const transactions = useMemo<Transaction[]>(() => {
    return [...localEntries, ...excelTransactions];
  }, [localEntries, excelTransactions]);

  const { periodOptions, periodMetrics, latestMonthKey } = useMemo(() => {
    const map = new Map<
      string,
      {
        initialBalance: number;
        newIncome: number;
        expense: number;
        donorCount: number;
      }
    >();

    for (const tx of transactions) {
      const key = tx.periodMonth ?? getMonthKey(tx.date);
      const curr = map.get(key) ?? {
        initialBalance: 0,
        newIncome: 0,
        expense: 0,
        donorCount: 0,
      };
      if (tx.type === 'pemasukan') {
        if (tx.category === 'Saldo Awal (Pra-Juli 2026)') {
          curr.initialBalance += tx.amount;
        } else {
          curr.newIncome += tx.amount;
          curr.donorCount += 1;
        }
      } else {
        curr.expense += tx.amount;
      }
      map.set(key, curr);
    }

    const sortedMonths = Array.from(map.keys()).sort();
    const latestMonthKey = sortedMonths[sortedMonths.length - 1] ?? '2026-12';
    const options: SheetOption[] = [
      { key: 'all', label: `Terbaru (${formatShortMonthID(latestMonthKey)})` },
      ...sortedMonths.map((m) => ({ key: m, label: formatShortMonthID(m) })),
    ];

    let runningBalance = 0;
    const perMonthMetrics = new Map<
      string,
      {
        openingBalance: number;
        newDonations: number;
        endingBalance: number;
        donorCount: number;
      }
    >();

    for (const m of sortedMonths) {
      const entry = map.get(m)!;
      const openingBalance = runningBalance + entry.initialBalance;
      const endingBalance = openingBalance + entry.newIncome - entry.expense;

      perMonthMetrics.set(m, {
        openingBalance,
        newDonations: entry.newIncome,
        endingBalance,
        donorCount: entry.donorCount,
      });

      runningBalance = endingBalance;
    }

    const activeMetrics =
      selectedPeriod !== 'all' && perMonthMetrics.has(selectedPeriod)
        ? perMonthMetrics.get(selectedPeriod)!
        : latestMonthKey && perMonthMetrics.has(latestMonthKey)
          ? perMonthMetrics.get(latestMonthKey)!
          : {
              openingBalance: 0,
              newDonations: 0,
              endingBalance: 0,
              donorCount: 0,
            };

    return { periodOptions: options, periodMetrics: activeMetrics, latestMonthKey };
  }, [transactions, selectedPeriod]);

  const openInfaqModal = () => {
    setInfaqModalOpen(true);
  };

  const openExpenseModal = (category?: ExpenseCategory, purpose?: string) => {
    setPresetExpenseCategory(category);
    setPresetExpensePurpose(purpose);
    setExpenseModalOpen(true);
  };

  const handleSubmitInfaq = (payload: {
    donorName: string;
    amount: number;
    attachmentUrl: string;
    attachmentName: string;
  }) => {
    const today = new Date().toISOString().slice(0, 10);
    const activeMonth = selectedPeriod !== 'all' ? selectedPeriod : latestMonthKey;
    const nextNum = String(transactions.length + 1).padStart(3, '0');

    const newTx: Transaction = {
      id: `infaq-${Date.now()}`,
      referenceCode: `INF-ZC-${nextNum}`,
      date: today,
      periodMonth: activeMonth,
      type: 'pemasukan',
      category: 'Donatur Kemas Zona C (Transfer)',
      description: `Infaq dari ${payload.donorName}`,
      counterparty: payload.donorName,
      amount: payload.amount,
      paymentMethod: 'QRIS Yayasan',
      pic: 'Otomatis · Infaq',
      notes: `Bukti lampiran SS: ${payload.attachmentName}`,
      attachmentUrl: payload.attachmentUrl,
      attachmentName: payload.attachmentName,
      source: 'local',
    };

    setLocalEntries((prev) => [newTx, ...prev]);
    setInfaqModalOpen(false);
    setToastMessage(`Infaq dari ${payload.donorName} otomatis masuk ke Buku Kas & Saldo.`);
  };

  const handleSubmitExpense = (payload: {
    amount: number;
    purpose: string;
    category: ExpenseCategory;
    attachmentUrl: string;
    attachmentName: string;
  }) => {
    const today = new Date().toISOString().slice(0, 10);
    const activeMonth = selectedPeriod !== 'all' ? selectedPeriod : latestMonthKey;
    const nextNum = String(transactions.length + 1).padStart(3, '0');

    const newTx: Transaction = {
      id: `exp-${Date.now()}`,
      referenceCode: `KLR-ZC-${nextNum}`,
      date: today,
      periodMonth: activeMonth,
      type: 'pengeluaran',
      category: payload.category,
      description: payload.purpose,
      counterparty: 'Penyaluran LKSA IZMI',
      amount: payload.amount,
      paymentMethod: 'Tunai Bendahara',
      pic: 'Otomatis · Pengeluaran',
      notes: `File lampiran dokumentasi: ${payload.attachmentName}`,
      attachmentUrl: payload.attachmentUrl,
      attachmentName: payload.attachmentName,
      source: 'local',
    };

    setLocalEntries((prev) => [newTx, ...prev]);
    setExpenseModalOpen(false);
    setToastMessage('Pengeluaran otomatis tercatat ke Buku Kas & mengurangi saldo.');
  };

  const handleDeleteTransaction = (id: string) => {
    const isLocal = localEntries.some((item) => item.id === id);
    if (isLocal) {
      setLocalEntries((prev) => prev.filter((item) => item.id !== id));
      setToastMessage('Catatan tambahan berhasil dihapus dari buku kas.');
    } else {
      setExcelTransactions((prev) => prev.filter((item) => item.id !== id));
      setToastMessage('Baris disembunyikan sementara (klik Sinkronkan Excel untuk memuat ulang).');
    }
  };

  const handleResetData = () => {
    setLocalEntries([]);
    setSelectedPeriod('all');
    syncWithApi(true, true);
  };

  const handleExportCsv = (rows: Transaction[] = transactions) => {
    const today = new Date().toISOString().slice(0, 10);
    exportTransactionsToCsv(rows, `laporan-kas-panti-baksos-${today}.csv`);
    setToastMessage(`Laporan CSV (${rows.length} transaksi) berhasil diunduh.`);
  };

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Navbar
        onOpenInfaqModal={openInfaqModal}
        onOpenExpenseModal={() => openExpenseModal()}
      />

      <main className="flex-grow-1">
        <HeroSection
          onOpenInfaqModal={openInfaqModal}
          onOpenExpenseModal={() => openExpenseModal()}
          onExportCsv={() => handleExportCsv(transactions)}
          onSyncNow={() => syncWithApi(true, true)}
          isSyncing={isSyncing}
          lastSyncedAt={lastSyncedAt}
          sourceSiteUrl={liveSiteUrl}
          financialReportUrl={liveExcelUrl}
        />

        <KpiStrip
          selectedPeriod={selectedPeriod}
          latestMonthKey={latestMonthKey}
          onSelectPeriod={setSelectedPeriod}
          periodOptions={periodOptions}
          openingBalance={periodMetrics.openingBalance}
          newDonations={periodMetrics.newDonations}
          endingBalance={periodMetrics.endingBalance}
          donorCount={periodMetrics.donorCount}
        />

        <CashflowCharts
          transactions={transactions}
          selectedPeriod={selectedPeriod}
          onSelectPeriod={setSelectedPeriod}
        />

        <TransactionTable
          transactions={transactions}
          selectedPeriod={selectedPeriod}
          onSelectPeriod={setSelectedPeriod}
          onOpenInfaqModal={openInfaqModal}
          onOpenExpenseModal={() => openExpenseModal()}
          onDelete={handleDeleteTransaction}
          onViewDetail={setDetailTx}
          onExportFilteredCsv={(filtered) => handleExportCsv(filtered)}
          onResetSampleData={handleResetData}
        />

        <ProgramsAndGallery
          programs={CHARITY_PROGRAMS}
          photos={GALLERY_PHOTOS}
          transactions={transactions}
          onDonateForProgram={(category, programTitle) =>
            openExpenseModal(category, `Penyaluran program: ${programTitle}`)
          }
          onSelectPhoto={setSelectedPhoto}
        />
      </main>

      <Footer
        onExportCsv={() => handleExportCsv(transactions)}
        onOpenSourceInfo={() => setSourceModalOpen(true)}
      />

      {/* Modals */}
      <InfaqModal
        isOpen={infaqModalOpen}
        onClose={() => setInfaqModalOpen(false)}
        onSubmitInfaq={handleSubmitInfaq}
      />

      <ExpenseModal
        isOpen={expenseModalOpen}
        presetCategory={presetExpenseCategory}
        presetPurpose={presetExpensePurpose}
        onClose={() => setExpenseModalOpen(false)}
        onSubmitExpense={handleSubmitExpense}
      />

      <TransactionDetailModal
        transaction={detailTx}
        onClose={() => setDetailTx(null)}
      />

      <PhotoLightboxModal
        photo={selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
      />

      <SourceInfoModal
        isOpen={sourceModalOpen}
        onClose={() => setSourceModalOpen(false)}
      />

      <OfflineIndicator />

      {/* Feedback Toast */}
      {toastMessage && (
        <div
          className="position-fixed bottom-0 end-0 p-3 no-print"
          style={{ zIndex: 1060 }}
          role="status"
          aria-live="polite"
        >
          <div className="toast show align-items-center text-bg-dark border-0 shadow-lg">
            <div className="d-flex align-items-center">
              <div className="toast-body d-flex align-items-center gap-2">
                <i className="bi bi-check-circle-fill text-success" aria-hidden="true" />
                <span>{toastMessage}</span>
              </div>
              <button
                type="button"
                className="btn-close btn-close-white me-2 m-auto"
                aria-label="Tutup notifikasi"
                onClick={() => setToastMessage(null)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
