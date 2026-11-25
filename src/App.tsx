import { useEffect, useMemo, useState } from 'react';
import { CashflowCharts } from './components/CashflowCharts';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { KpiStrip } from './components/KpiStrip';
import {
  PhotoLightboxModal,
  SourceInfoModal,
  TransactionDetailModal,
  TransactionFormModal,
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
  TransactionCategory,
  TransactionType,
} from './types/finance';
import { exportTransactionsToCsv } from './utils/formatters';

const STORAGE_KEY = 'baksos_kemas_zonac_excel_v3';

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

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [presetType, setPresetType] = useState<TransactionType | undefined>(undefined);
  const [presetCategory, setPresetCategory] = useState<TransactionCategory | undefined>(
    undefined
  );
  const [presetDescription, setPresetDescription] = useState<string | undefined>(undefined);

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

  const metrics = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    for (const tx of transactions) {
      if (tx.type === 'pemasukan') {
        totalIncome += tx.amount;
        incomeCount += 1;
      } else {
        totalExpense += tx.amount;
        expenseCount += 1;
      }
    }

    return { totalIncome, totalExpense, incomeCount, expenseCount };
  }, [transactions]);

  const openAddModal = () => {
    setEditingTx(null);
    setPresetType(undefined);
    setPresetCategory(undefined);
    setPresetDescription(undefined);
    setFormModalOpen(true);
  };

  const openProgramExpenseModal = (category: ExpenseCategory, programTitle: string) => {
    setEditingTx(null);
    setPresetType('pengeluaran');
    setPresetCategory(category);
    setPresetDescription(`Penyaluran dana program: ${programTitle}`);
    setFormModalOpen(true);
  };

  const openEditModal = (tx: Transaction) => {
    setEditingTx(tx);
    setPresetType(undefined);
    setPresetCategory(undefined);
    setPresetDescription(undefined);
    setFormModalOpen(true);
  };

  const handleSaveTransaction = (
    data: Omit<Transaction, 'id' | 'referenceCode'>,
    existingId?: string
  ) => {
    if (existingId) {
      setTransactions((prev) =>
        prev.map((item) => (item.id === existingId ? { ...item, ...data } : item))
      );
      setToastMessage('Catatan transaksi berhasil diperbarui.');
    } else {
      const nextNum = String(transactions.length + 1).padStart(3, '0');
      const newTx: Transaction = {
        ...data,
        id: `tx-${Date.now()}`,
        referenceCode: `BKS-ZC-${nextNum}`,
      };
      setTransactions((prev) => [newTx, ...prev]);
      setToastMessage(
        data.type === 'pemasukan'
          ? 'Pemasukan donasi berhasil dicatat ke buku kas.'
          : 'Pengeluaran penyaluran berhasil dicatat ke buku kas.'
      );
    }
    setFormModalOpen(false);
    setEditingTx(null);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((item) => item.id !== id));
    setToastMessage('Transaksi berhasil dihapus dari buku kas.');
  };

  const handleResetData = () => {
    setTransactions(INITIAL_TRANSACTIONS);
    setToastMessage('Data buku kas dikembalikan ke data contoh awal.');
  };

  const handleExportCsv = (rows: Transaction[] = transactions) => {
    const today = new Date().toISOString().slice(0, 10);
    exportTransactionsToCsv(rows, `laporan-kas-panti-baksos-${today}.csv`);
    setToastMessage(`Laporan CSV (${rows.length} transaksi) berhasil diunduh.`);
  };

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Navbar onOpenAddModal={openAddModal} />

      <main className="flex-grow-1">
        <HeroSection
          onOpenAddModal={openAddModal}
          onExportCsv={() => handleExportCsv(transactions)}
        />

        <KpiStrip
          totalIncome={metrics.totalIncome}
          totalExpense={metrics.totalExpense}
          incomeCount={metrics.incomeCount}
          expenseCount={metrics.expenseCount}
        />

        <CashflowCharts transactions={transactions} />

        <TransactionTable
          transactions={transactions}
          onAddNew={openAddModal}
          onEdit={openEditModal}
          onDelete={handleDeleteTransaction}
          onViewDetail={setDetailTx}
          onExportFilteredCsv={(filtered) => handleExportCsv(filtered)}
          onResetSampleData={handleResetData}
        />

        <ProgramsAndGallery
          programs={CHARITY_PROGRAMS}
          photos={GALLERY_PHOTOS}
          transactions={transactions}
          onDonateForProgram={openProgramExpenseModal}
          onSelectPhoto={setSelectedPhoto}
        />
      </main>

      <Footer
        onExportCsv={() => handleExportCsv(transactions)}
        onOpenSourceInfo={() => setSourceModalOpen(true)}
      />

      {/* Modals */}
      <TransactionFormModal
        isOpen={formModalOpen}
        editingTransaction={editingTx}
        presetType={presetType}
        presetCategory={presetCategory}
        presetDescription={presetDescription}
        onClose={() => {
          setFormModalOpen(false);
          setEditingTx(null);
        }}
        onSave={handleSaveTransaction}
      />

      <TransactionDetailModal
        transaction={detailTx}
        onClose={() => setDetailTx(null)}
        onEdit={openEditModal}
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
