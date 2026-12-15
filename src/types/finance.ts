export type TransactionType = 'pemasukan' | 'pengeluaran';

export type IncomeCategory =
  | 'Donatur Kemas Zona C (Transfer)'
  | 'Donasi Tunai (Cash) & Eksternal'
  | 'Saldo Awal (Pra-Juli 2026)';

export type ExpenseCategory =
  | 'Sembako & Bahan Pangan'
  | 'Susu, Snack & Konsumsi'
  | 'Santunan, Baju & Kegiatan Panti'
  | 'Perlengkapan Bayi, Mandi & Kebersihan';

export type TransactionCategory = IncomeCategory | ExpenseCategory;

export type PaymentMethod =
  | 'Transfer Bank BSI'
  | 'Transfer Bank Mandiri'
  | 'QRIS Yayasan'
  | 'Tunai Bendahara';

export interface Transaction {
  id: string;
  referenceCode: string;
  date: string; // YYYY-MM-DD
  periodMonth?: string; // YYYY-MM (bulan laporan pada Excel)
  type: TransactionType;
  category: TransactionCategory;
  description: string;
  counterparty: string; // Nama Donatur atau Penerima / Vendor
  amount: number;
  paymentMethod: PaymentMethod;
  pic: string; // Penanggung Jawab
  notes?: string;
  attachmentUrl?: string; // Bukti lampiran SS Infaq atau file dokumentasi Pengeluaran
  attachmentName?: string;
  source?: 'excel' | 'local';
}

export interface LiveSyncResponse {
  siteConnected: boolean;
  excelConnected: boolean;
  syncStatus: 'live' | 'fallback';
  lastSyncedAt: string;
  sourceSiteUrl: string;
  financialReportUrl: string;
  driveFolders: {
    aug31?: string;
    sep11?: string;
    oct23?: string;
    receipts?: string;
  };
  sheetNames: string[];
  transactions: Transaction[];
}

export interface CharityProgram {
  id: string;
  title: string;
  subtitle: string;
  category: ExpenseCategory;
  targetBudget: number;
  beneficiaries: string;
  schedule: string;
  imageUrl: string;
  imageAlt: string;
  description: string;
}

export interface GalleryPhoto {
  id: string;
  figureNumber: string;
  title: string;
  location: string;
  dateLabel: string;
  categoryLabel: string;
  imageUrl: string;
  imageAlt: string;
  caption: string;
  allocatedNote: string;
  driveFolderUrl?: string;
}
