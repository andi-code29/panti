import { useEffect, useMemo, useState } from 'react';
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
import { ProgramsAndGallery } from './components/ProgramsAndGallery';
import { TransactionTable } from './components/TransactionTable';
import {
  CHARITY_PROGRAMS,
  GALLERY_PHOTOS,
  INITIAL_TRANSACTIONS,
} from './data/initialData';
import {
  ExpenseCategory,
  GalleryPhoto,
  Transaction,
} from './types/finance';
import { exportTransactionsToCsv, formatShortMonthID, getMonthKey } from './utils/formatters';

const STORAGE_KEY = 'baksos_kemas_zonac_excel_v5';

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to initial dataset if storage unavailable
    }
    return INITIAL_TRANSACTIONS;
  });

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
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch {
      // Ignore storage quota errors
    }
  }, [transactions]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const { periodOptions, periodMetrics } = useMemo(() => {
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
    const options: SheetOption[] = [
      { key: 'all', label: 'Semua (Juli–Okt)' },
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

    // Default ('all') shows the latest reconciled period (Oktober 2026):
    // Sisa saldo sebelumnya Rp 1.323.800 + Pemasukan Oktober Rp 2.120.000 = Total s/d Oktober Rp 3.443.800
    const latestMonthKey = sortedMonths[sortedMonths.length - 1];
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

    return { periodOptions: options, periodMetrics: activeMetrics };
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
    const activeMonth = selectedPeriod !== 'all' ? selectedPeriod : '2026-10';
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
    };

    setTransactions((prev) => [newTx, ...prev]);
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
    const activeMonth = selectedPeriod !== 'all' ? selectedPeriod : '2026-10';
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
    };

    setTransactions((prev) => [newTx, ...prev]);
    setExpenseModalOpen(false);
    setToastMessage('Pengeluaran otomatis tercatat ke Buku Kas & mengurangi saldo.');
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((item) => item.id !== id));
    setToastMessage('Transaksi berhasil dihapus dari buku kas.');
  };

  const handleResetData = () => {
    setTransactions(INITIAL_TRANSACTIONS);
    setSelectedPeriod('all');
    setToastMessage('Data buku kas dikembalikan sesuai laporan resmi s/d Oktober 2026.');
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
        />

        <KpiStrip
          selectedPeriod={selectedPeriod}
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
