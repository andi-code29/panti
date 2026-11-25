export type TransactionType = 'pemasukan' | 'pengeluaran';

export type IncomeCategory =
  | 'Donasi Tunai & Transfer'
  | 'Zakat, Infaq & Sedekah'
  | 'Donatur Tetap Bulanan'
  | 'Bantuan Lembaga & CSR'
  | 'Wakaf & Hibah Khusus';

export type ExpenseCategory =
  | 'Sembako & Konsumsi Anak'
  | 'Pendidikan & Beasiswa'
  | 'Kesehatan & Nutrisi'
  | 'Baksos Masyarakat'
  | 'Operasional & Utilitas Panti';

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
