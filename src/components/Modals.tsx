import { FormEvent, useEffect, useState } from 'react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '../data/initialData';
import {
  GalleryPhoto,
  PaymentMethod,
  Transaction,
  TransactionCategory,
  TransactionType,
} from '../types/finance';
import { formatDateID, formatRupiah } from '../utils/formatters';
import { ResilientImage } from './ResilientImage';

interface TransactionFormModalProps {
  isOpen: boolean;
  editingTransaction: Transaction | null;
  presetType?: TransactionType;
  presetCategory?: TransactionCategory;
  presetDescription?: string;
  onClose: () => void;
  onSave: (data: Omit<Transaction, 'id' | 'referenceCode'>, existingId?: string) => void;
}

export function TransactionFormModal({
  isOpen,
  editingTransaction,
  presetType,
  presetCategory,
  presetDescription,
  onClose,
  onSave,
}: TransactionFormModalProps) {
  const [type, setType] = useState<TransactionType>('pemasukan');
  const [date, setDate] = useState('2026-11-24');
  const [category, setCategory] = useState<TransactionCategory>(INCOME_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [counterparty, setCounterparty] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PAYMENT_METHODS[0]);
  const [pic, setPic] = useState('Siti Rahmawati');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');

    if (editingTransaction) {
      setType(editingTransaction.type);
      setDate(editingTransaction.date);
      setCategory(editingTransaction.category);
      setDescription(editingTransaction.description);
      setCounterparty(editingTransaction.counterparty);
      setAmountInput(String(editingTransaction.amount));
      setPaymentMethod(editingTransaction.paymentMethod);
      setPic(editingTransaction.pic);
      setNotes(editingTransaction.notes ?? '');
      return;
    }

    const nextType = presetType ?? 'pemasukan';
    setType(nextType);
    setDate('2026-11-24');
    setCategory(
      presetCategory ??
        (nextType === 'pemasukan' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0])
    );
    setDescription(presetDescription ?? '');
    setCounterparty('');
    setAmountInput('');
    setPaymentMethod(PAYMENT_METHODS[0]);
    setPic(nextType === 'pemasukan' ? 'Bendahara Kemas Zona C' : 'Tim Kemas Zona C');
    setNotes('');
  }, [isOpen, editingTransaction, presetType, presetCategory, presetDescription]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentCategories =
    type === 'pemasukan' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    setCategory(
      nextType === 'pemasukan' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amountInput.replace(/[^0-9]/g, ''));

    if (!description.trim()) {
      setErrorMsg('Uraian transaksi wajib diisi.');
      return;
    }
    if (!counterparty.trim()) {
      setErrorMsg(
        type === 'pemasukan'
          ? 'Nama donatur atau sumber dana wajib diisi.'
          : 'Nama penerima atau vendor wajib diisi.'
      );
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      setErrorMsg('Nominal transaksi harus lebih besar dari Rp 0.');
      return;
    }
    if (!pic.trim()) {
      setErrorMsg('Nama penanggung jawab wajib diisi.');
      return;
    }

    onSave(
      {
        date,
        type,
        category,
        description: description.trim(),
        counterparty: counterparty.trim(),
        amount: numericAmount,
        paymentMethod,
        pic: pic.trim(),
        notes: notes.trim() || undefined,
      },
      editingTransaction?.id
    );
  };

  return (
    <>
      <div className="modal-backdrop fade show" onClick={onClose} />
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="txModalTitle"
      >
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '14px' }}>
            <div className="modal-header border-bottom px-4 py-3">
              <div>
                <h2 id="txModalTitle" className="modal-title font-display fs-5 fw-semibold">
                  {editingTransaction ? 'Ubah Catatan Transaksi' : 'Catat Pemasukan / Pengeluaran Baru'}
                </h2>
                <p className="mb-0 text-muted" style={{ fontSize: '0.8rem' }}>
                  Pastikan nominal dan kategori sesuai dengan bukti kuitansi atau mutasi bank yayasan.
                </p>
              </div>
              <button
                type="button"
                className="btn-close"
                aria-label="Tutup modal"
                onClick={onClose}
              />
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body p-4">
                {errorMsg && (
                  <div className="alert alert-danger py-2 px-3 small mb-3" role="alert">
                    <i className="bi bi-exclamation-circle me-2" aria-hidden="true" />
                    {errorMsg}
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label fw-semibold small">Jenis Arus Kas</label>
                  <div className="segmented-control w-100">
                    <button
                      type="button"
                      onClick={() => handleTypeChange('pemasukan')}
                      className={`segmented-btn flex-grow-1 text-center ${
                        type === 'pemasukan' ? 'active' : ''
                      }`}
                    >
                      <i className="bi bi-arrow-down-left me-1" aria-hidden="true" />
                      Pemasukan (Donasi / Infaq)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTypeChange('pengeluaran')}
                      className={`segmented-btn flex-grow-1 text-center ${
                        type === 'pengeluaran' ? 'active' : ''
                      }`}
                    >
                      <i className="bi bi-arrow-up-right me-1" aria-hidden="true" />
                      Pengeluaran (Baksos / Operasional)
                    </button>
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-12 col-md-4">
                    <label htmlFor="tx-date" className="form-label fw-semibold small">
                      Tanggal Transaksi
                    </label>
                    <input
                      id="tx-date"
                      type="date"
                      className="form-control"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-8">
                    <label htmlFor="tx-category" className="form-label fw-semibold small">
                      Pos Kategori
                    </label>
                    <select
                      id="tx-category"
                      className="form-select"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as TransactionCategory)}
                    >
                      {currentCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-12">
                    <label htmlFor="tx-desc" className="form-label fw-semibold small">
                      Uraian Transaksi
                    </label>
                    <input
                      id="tx-desc"
                      type="text"
                      className="form-control"
                      placeholder={
                        type === 'pemasukan'
                          ? 'Contoh: Donasi paket sembako bulanan dari Majelis Taklim'
                          : 'Contoh: Pembelian 100 paket sembako dan alat tulis anak panti'
                      }
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label htmlFor="tx-counterparty" className="form-label fw-semibold small">
                      {type === 'pemasukan' ? 'Nama Donatur / Lembaga' : 'Penerima Manfaat / Vendor'}
                    </label>
                    <input
                      id="tx-counterparty"
                      type="text"
                      className="form-control"
                      placeholder={
                        type === 'pemasukan' ? 'Contoh: Hamba Allah / PT Maju' : 'Contoh: Koperasi Pangan / Klinik'
                      }
                      value={counterparty}
                      onChange={(e) => setCounterparty(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label htmlFor="tx-amount" className="form-label fw-semibold small">
                      Nominal (Rupiah)
                    </label>
                    <div className="input-group">
                      <span className="input-group-text font-mono-tabular">Rp</span>
                      <input
                        id="tx-amount"
                        type="number"
                        min={1000}
                        step={500}
                        className="form-control font-mono-tabular"
                        placeholder="1500000"
                        value={amountInput}
                        onChange={(e) => setAmountInput(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="col-12 col-md-6">
                    <label htmlFor="tx-method" className="form-label fw-semibold small">
                      Metode Pembayaran
                    </label>
                    <select
                      id="tx-method"
                      className="form-select"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    >
                      {PAYMENT_METHODS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-12 col-md-6">
                    <label htmlFor="tx-pic" className="form-label fw-semibold small">
                      Penanggung Jawab (PIC)
                    </label>
                    <input
                      id="tx-pic"
                      type="text"
                      className="form-control"
                      value={pic}
                      onChange={(e) => setPic(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label htmlFor="tx-notes" className="form-label fw-semibold small">
                      Catatan Tambahan (Opsional)
                    </label>
                    <textarea
                      id="tx-notes"
                      rows={2}
                      className="form-control"
                      placeholder="Nomor berita acara, rincian barang, atau keterangan audit..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer border-top px-4 py-3">
                <button type="button" className="btn btn-brand-outline" onClick={onClose}>
                  Batal
                </button>
                <button type="submit" className="btn btn-brand">
                  {editingTransaction ? 'Simpan Perubahan' : 'Simpan ke Buku Kas'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  onEdit: (tx: Transaction) => void;
}

export function TransactionDetailModal({
  transaction,
  onClose,
  onEdit,
}: TransactionDetailModalProps) {
  useEffect(() => {
    if (!transaction) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [transaction, onClose]);

  if (!transaction) return null;

  const isIncome = transaction.type === 'pemasukan';

  return (
    <>
      <div className="modal-backdrop fade show" onClick={onClose} />
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="detailModalTitle"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '14px' }}>
            <div className="modal-header border-bottom px-4 py-3">
              <div>
                <div className="font-mono-tabular small text-muted">{transaction.referenceCode}</div>
                <h2 id="detailModalTitle" className="modal-title font-display fs-5 fw-semibold">
                  Rincian Bukti Transaksi
                </h2>
              </div>
              <button type="button" className="btn-close" aria-label="Tutup detail" onClick={onClose} />
            </div>

            <div className="modal-body p-4">
              <div className="editorial-card-subtle p-3 mb-4 d-flex align-items-center justify-content-between">
                <div>
                  <div className="small text-muted">Nominal Transaksi</div>
                  <div
                    className="font-mono-tabular fs-4 fw-semibold"
                    style={{ color: isIncome ? 'var(--income-text)' : 'var(--expense-text)' }}
                  >
                    {isIncome ? '+' : '-'} {formatRupiah(transaction.amount)}
                  </div>
                </div>
                <span
                  className="fw-semibold small"
                  style={{ color: isIncome ? 'var(--income-text)' : 'var(--expense-text)' }}
                >
                  {isIncome ? 'Kas Masuk' : 'Kas Keluar'}
                </span>
              </div>

              <dl className="row mb-0 gy-2 small">
                <dt className="col-5 text-muted fw-medium">Tanggal</dt>
                <dd className="col-7 font-mono-tabular mb-1">{formatDateID(transaction.date)}</dd>

                <dt className="col-5 text-muted fw-medium">Kategori</dt>
                <dd className="col-7 mb-1">{transaction.category}</dd>

                <dt className="col-5 text-muted fw-medium">
                  {isIncome ? 'Donatur / Sumber' : 'Penerima / Vendor'}
                </dt>
                <dd className="col-7 fw-medium mb-1">{transaction.counterparty}</dd>

                <dt className="col-5 text-muted fw-medium">Metode</dt>
                <dd className="col-7 mb-1">{transaction.paymentMethod}</dd>

                <dt className="col-5 text-muted fw-medium">Penanggung Jawab</dt>
                <dd className="col-7 mb-1">{transaction.pic}</dd>

                <dt className="col-5 text-muted fw-medium">Uraian</dt>
                <dd className="col-7 mb-1">{transaction.description}</dd>

                {transaction.notes && (
                  <>
                    <dt className="col-5 text-muted fw-medium">Catatan Audit</dt>
                    <dd className="col-7 text-muted mb-0">{transaction.notes}</dd>
                  </>
                )}
              </dl>
            </div>

            <div className="modal-footer border-top px-4 py-3">
              <button type="button" className="btn btn-brand-outline" onClick={onClose}>
                Tutup
              </button>
              <button
                type="button"
                className="btn btn-brand"
                onClick={() => {
                  onClose();
                  onEdit(transaction);
                }}
              >
                <i className="bi bi-pencil me-1" aria-hidden="true" />
                Ubah Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

interface PhotoLightboxModalProps {
  photo: GalleryPhoto | null;
  onClose: () => void;
}

export function PhotoLightboxModal({ photo, onClose }: PhotoLightboxModalProps) {
  useEffect(() => {
    if (!photo) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [photo, onClose]);

  if (!photo) return null;

  return (
    <>
      <div className="modal-backdrop fade show" onClick={onClose} />
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="photoModalTitle"
      >
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content border-0 shadow-lg overflow-hidden" style={{ borderRadius: '14px' }}>
            <div className="modal-header border-bottom px-4 py-3">
              <div>
                <div className="small text-muted">
                  {photo.figureNumber} · {photo.categoryLabel} · {photo.dateLabel}
                </div>
                <h2 id="photoModalTitle" className="modal-title font-display fs-5 fw-semibold">
                  {photo.title}
                </h2>
              </div>
              <button type="button" className="btn-close" aria-label="Tutup foto" onClick={onClose} />
            </div>

            <div className="modal-body p-0">
              <div style={{ maxHeight: '460px', overflow: 'hidden', backgroundColor: '#111827' }}>
                <ResilientImage
                  src={photo.imageUrl}
                  alt={photo.imageAlt}
                  className="w-100 object-fit-cover"
                  fallbackTitle={photo.title}
                />
              </div>
              <div className="p-4">
                <p className="mb-2" style={{ color: 'var(--ink-primary)' }}>
                  {photo.caption}
                </p>
                <div
                  className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-3 border-top small"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  <div>
                    <div>
                      <i className="bi bi-geo-alt me-1" aria-hidden="true" />
                      {photo.location}
                    </div>
                    <div className="fw-medium mt-1" style={{ color: 'var(--emerald-brand)' }}>
                      {photo.allocatedNote}
                    </div>
                  </div>
                  {photo.driveFolderUrl && (
                    <a
                      href={photo.driveFolderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-brand btn-sm d-inline-flex align-items-center gap-2 text-nowrap"
                    >
                      <i className="bi bi-folder2-open" aria-hidden="true" />
                      <span>Buka Folder Google Drive</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

interface SourceInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SourceInfoModal({ isOpen, onClose }: SourceInfoModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div className="modal-backdrop fade show" onClick={onClose} />
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sourceModalTitle"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '14px' }}>
            <div className="modal-header border-bottom px-4 py-3">
              <div>
                <div className="small text-muted">Informasi Source &amp; Pengembang</div>
                <h2 id="sourceModalTitle" className="modal-title font-display fs-5 fw-semibold">
                  Baksos Kemas Zona C — Paragon Peduli · LKSA IZMI
                </h2>
              </div>
              <button type="button" className="btn-close" aria-label="Tutup informasi" onClick={onClose} />
            </div>

            <div className="modal-body p-4">
              <div className="editorial-card-subtle p-3 mb-3">
                <div className="small text-muted mb-1">Source &amp; Pengembang Aplikasi</div>
                <div className="font-display fs-5 fw-semibold" style={{ color: 'var(--emerald-brand)' }}>
                  ANDI MUHAMMAD IQBAL
                </div>
              </div>

              <p className="small mb-3" style={{ color: 'var(--ink-secondary)' }}>
                Website transparansi keuangan dan dokumentasi Bakti Sosial Panti Asuhan Yatim Piatu
                dan Duafa LKSA IZMI (Kota Bumi, Tangerang) oleh Kemas Zona C Paragon / Paragon Peduli.
                Dibangun menggunakan Bootstrap 5, React, dan TypeScript.
              </p>

              <dl className="row small mb-0 gy-2">
                <dt className="col-5 text-muted fw-medium">Referensi Situs</dt>
                <dd className="col-7 mb-1">Baksos Kemas Zona C (Google Sites)</dd>

                <dt className="col-5 text-muted fw-medium">Framework UI</dt>
                <dd className="col-7 mb-1">Bootstrap 5 + Bootstrap Icons</dd>

                <dt className="col-5 text-muted fw-medium">Format Ekspor</dt>
                <dd className="col-7 mb-0">CSV (UTF-8 BOM) &amp; Cetak Laporan</dd>
              </dl>
            </div>

            <div className="modal-footer border-top px-4 py-3">
              <button type="button" className="btn btn-brand" onClick={onClose}>
                Tutup
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
