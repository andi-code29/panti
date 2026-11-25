import {
  CharityProgram,
  ExpenseCategory,
  GalleryPhoto,
  IncomeCategory,
  PaymentMethod,
} from '../types/finance';
import { REAL_EXCEL_TRANSACTIONS } from './realTransactions';

export const ORGANIZATION_INFO = {
  communityName: 'Baksos Kemas Zona C',
  programTag: 'Kemas Zona C PT Paragon · Paragon Peduli',
  orphanageName: 'Yayasan Panti Asuhan Yatim Piatu dan Duafa LKSA IZMI',
  address:
    'Penggodokan Encle Kota Bumi, Jalan Raya Cadas Baru No. 59, RT 6/1, Kota Bumi, Tangerang, Banten',
  summary:
    'Merupakan sebuah yayasan yang menampung anak-anak yatim piatu dan kaum duafa, terletak di Penggodokan Encle Kota Bumi, Jalan Raya Cadas Baru No. 59, RT 6/1, Kota Bumi, Tangerang, Banten.',
  logoUrl: '/src/assets/images/real/site_1.jpg',
  heroPhotoUrl: '/src/assets/images/real/drive_oct23_0.jpg',
  financialReportUrl:
    'https://1drv.ms/x/c/d78de54fee5cb6fe/IQBsWyclXYGITZTsPH7UX_GOAR8ZdakjLaGBJIwkWwlmJsI?e=kGLhTw',
  sourceSiteUrl: 'https://sites.google.com/view/baksoskemaszonac/beranda',
};

export const INCOME_CATEGORIES: IncomeCategory[] = [
  'Donasi Tunai & Transfer',
  'Zakat, Infaq & Sedekah',
  'Donatur Tetap Bulanan',
  'Bantuan Lembaga & CSR',
  'Wakaf & Hibah Khusus',
];

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Sembako & Konsumsi Anak',
  'Pendidikan & Beasiswa',
  'Kesehatan & Nutrisi',
  'Baksos Masyarakat',
  'Operasional & Utilitas Panti',
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  'Transfer Bank BSI',
  'Transfer Bank Mandiri',
  'QRIS Yayasan',
  'Tunai Bendahara',
];

export const INITIAL_TRANSACTIONS = REAL_EXCEL_TRANSACTIONS;

export const CHARITY_PROGRAMS: CharityProgram[] = [
  {
    id: 'prog-sembako',
    title: 'Sembako, Susu & Konsumsi Panti',
    subtitle: 'Beras, telur, susu anak, mie, sarden & kue basah',
    category: 'Sembako & Konsumsi Anak',
    targetBudget: 3000000,
    beneficiaries: 'Anak Asuh & Nenek Panti LKSA IZMI',
    schedule: 'Penyaluran Juli, Agustus & September 2026',
    imageUrl: '/src/assets/images/real/drive_sep11_0.jpg',
    imageAlt: 'Penyerahan paket beras dan mie instan bersama anak-anak Panti Asuhan LKSA IZMI',
    description:
      'Belanja kebutuhan pangan pokok meliputi beras 5kg, telur ayam, susu SGM & Clevo, sarden, mie goreng, biskuit, air mineral, serta kue basah untuk kegiatan panti.',
  },
  {
    id: 'prog-kesehatan',
    title: 'Perlengkapan Kebersihan, Popok & Kesehatan',
    subtitle: 'Popok bayi, minyak telon, kayu putih, sabun & pasta gigi',
    category: 'Kesehatan & Nutrisi',
    targetBudget: 1500000,
    beneficiaries: 'Balita & Penghuni Asrama LKSA IZMI',
    schedule: 'Belanja rutin Juli–September 2026',
    imageUrl: '/src/assets/images/real/drive_aug31_0.jpg',
    imageAlt: 'Kebersamaan relawan Kemas Zona C bersama balita dan anak-anak LKSA IZMI',
    description:
      'Pengadaan popok Mamy Poko & Merries, minyak telon My Baby, minyak kayu putih Caplang, pasta gigi Pepsodent, sabun Nuvo/Lifebuoy, sampo, detergen, dan Soffel.',
  },
  {
    id: 'prog-baksos',
    title: 'Santunan, Baju Anak & Games Edukatif',
    subtitle: 'Amplop nenek panti, baju anak & hadiah games panti',
    category: 'Baksos Masyarakat',
    targetBudget: 1200000,
    beneficiaries: 'Anak Yatim & Nenek Penghuni Panti',
    schedule: 'Kegiatan kunjungan langsung di Kota Bumi',
    imageUrl: '/src/assets/images/real/drive_oct23_1.jpg',
    imageAlt: 'Tim Kemas Zona C Paragon berfoto bersama anak-anak asuh saat kegiatan baksos LKSA IZMI',
    description:
      'Penyaluran santunan amplop nenek panti, pengadaan pakaian anak panti, serta perlengkapan games interaktif dan kebersamaan di halaman Yayasan LKSA IZMI.',
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'gal-oct-main',
    figureNumber: 'Dokumentasi 23/10/2026',
    title: 'Foto Bersama Tim Kemas Zona C Paragon & Anak Asuh LKSA IZMI',
    location: 'Yayasan LKSA IZMI, Kota Bumi, Tangerang',
    dateLabel: '23 Oktober 2026',
    categoryLabel: 'Baksos Tahap III',
    imageUrl: '/src/assets/images/real/drive_oct23_0.jpg',
    imageAlt: 'Tim Kemas Zona C PT Paragon bersama anak-anak panti di depan spanduk LKSA IZMI',
    caption:
      'Dokumentasi kegiatan bakti sosial tanggal 23 Oktober 2026 bersama relawan Kemas Zona C dan seluruh anak asuh Yayasan LKSA IZMI.',
    allocatedNote: 'Folder Google Drive · Dokumentasi 23/10/2026',
    driveFolderUrl:
      'https://drive.google.com/drive/folders/1gWSBj8A34Gu_73D3A538m2YCIzx9qWbe',
  },
  {
    id: 'gal-oct-2',
    figureNumber: 'Dokumentasi 23/10/2026',
    title: 'Penyerahan Bingkisan & Kebersamaan di Halaman Panti',
    location: 'Jl. Raya Cadas Baru No. 59, Kota Bumi',
    dateLabel: '23 Oktober 2026',
    categoryLabel: 'Baksos Tahap III',
    imageUrl: '/src/assets/images/real/drive_oct23_1.jpg',
    imageAlt: 'Anak-anak panti memegang makanan ringan bersama tim Kemas Zona C Paragon',
    caption:
      'Momen hangat penyerahan bingkisan makanan ringan dan kebutuhan sehari-hari untuk adik-adik panti asuhan.',
    allocatedNote: 'Folder Google Drive · Dokumentasi 23/10/2026',
    driveFolderUrl:
      'https://drive.google.com/drive/folders/1gWSBj8A34Gu_73D3A538m2YCIzx9qWbe',
  },
  {
    id: 'gal-sep',
    figureNumber: 'Dokumentasi 11/09/2026',
    title: 'Penyaluran Beras & Paket Sembako Anak Yatim LKSA IZMI',
    location: 'Yayasan LKSA IZMI, Kota Bumi, Tangerang',
    dateLabel: '11 September 2026',
    categoryLabel: 'Baksos Tahap II',
    imageUrl: '/src/assets/images/real/drive_sep11_0.jpg',
    imageAlt: 'Anak-anak LKSA IZMI memegang karung beras dan dus mie instan bantuan baksos',
    caption:
      'Dokumentasi kegiatan panti asuhan tanggal 11 September 2026 berupa penyaluran beras, mie instan, dan kebutuhan dapur asrama.',
    allocatedNote: 'Folder Google Drive · Dokumentasi 11/09/2026',
    driveFolderUrl:
      'https://drive.google.com/drive/folders/1UCapA98zjKhQkLPeJmSLLE03jJvnT4MC',
  },
  {
    id: 'gal-aug',
    figureNumber: 'Dokumentasi 31/08/2026',
    title: 'Kegiatan Games & Ceria Bersama Balita serta Anak Panti',
    location: 'Pendopo Yayasan LKSA IZMI, Tangerang',
    dateLabel: '31 Agustus 2026',
    categoryLabel: 'Baksos Tahap I',
    imageUrl: '/src/assets/images/real/drive_aug31_0.jpg',
    imageAlt: 'Relawan bermain bersama balita dan anak-anak panti asuhan dengan balon hijau',
    caption:
      'Dokumentasi kegiatan tanggal 31 Agustus 2026 meliputi sesi permainan edukatif anak panti dan pembagian perlengkapan bayi serta sembako.',
    allocatedNote: 'Folder Google Drive · Dokumentasi 31/08/2026',
    driveFolderUrl:
      'https://drive.google.com/drive/folders/11b7mptb3sjo3IUECsP60a9THpvzMsdQZ',
  },
  {
    id: 'gal-site-5',
    figureNumber: 'Arsip Situs',
    title: 'Suasana Penyambutan & Doa Bersama di Yayasan LKSA IZMI',
    location: 'Penggodokan Encle Kota Bumi, Tangerang',
    dateLabel: 'Arsip Profil Panti',
    categoryLabel: 'Kegiatan Panti',
    imageUrl: '/src/assets/images/real/site_5.jpg',
    imageAlt: 'Suasana kegiatan bakti sosial dan penyambutan tamu di Yayasan LKSA IZMI',
    caption:
      'Foto arsip dari halaman profil Baksos Kemas Zona C yang menampilkan kegiatan doa dan silaturahmi di aula panti asuhan.',
    allocatedNote: 'Sumber: Situs Baksos Kemas Zona C',
  },
  {
    id: 'gal-site-7',
    figureNumber: 'Arsip Situs',
    title: 'Kebersamaan Warga & Pengurus di Yayasan Panti Asuhan IZMI',
    location: 'Penggodokan Encle Kota Bumi, Tangerang',
    dateLabel: 'Arsip Profil Panti',
    categoryLabel: 'Kegiatan Panti',
    imageUrl: '/src/assets/images/real/site_7.jpg',
    imageAlt: 'Warga, pengurus, dan anak-anak yatim berkumpul di halaman Yayasan LKSA IZMI',
    caption:
      'Dokumentasi keterlibatan pengurus panti asuhan dan lingkungan sekitar dalam mendampingi anak-anak yatim dan duafa.',
    allocatedNote: 'Sumber: Situs Baksos Kemas Zona C',
  },
];
