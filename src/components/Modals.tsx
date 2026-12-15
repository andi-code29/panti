import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { EXPENSE_CATEGORIES } from '../data/initialData';
import {
  ExpenseCategory,
  GalleryPhoto,
  Transaction,
} from '../types/finance';
import { formatDateID, formatRupiah } from '../utils/formatters';
import { ResilientImage } from './ResilientImage';

interface InfaqModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitInfaq: (payload: {
    donorName: string;
    amount: number;
    attachmentUrl: string;
    attachmentName: string;
  }) => void;
}

export function InfaqModal({ isOpen, onClose, onSubmitInfaq }: InfaqModalProps) {
  const [donorName, setDonorName] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setDonorName('');
    setAmountInput('');
    setAttachmentUrl('');
    setAttachmentName('');
    setErrorMsg('');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setErrorMsg('Ukuran file bukti lampiran SS maksimal 4 MB.');
      return;
    }
    setErrorMsg('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachmentUrl(reader.result);
        setAttachmentName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amountInput.replace(/[^0-9]/g, ''));

    if (!donorName.trim()) {
      setErrorMsg('Nama pengirim infaq wajib diisi.');
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      setErrorMsg('Besaran nominal infaq harus lebih dari Rp 0.');
      return;
    }
    if (!attachmentUrl) {
      setErrorMsg('Bukti lampiran SS (screenshot transfer/QRIS) wajib dilampirkan.');
      return;
    }

    onSubmitInfaq({
      donorName: donorName.trim(),
      amount: numericAmount,
      attachmentUrl,
      attachmentName,
    });
  };

  return (
    <>
      <div className="modal-backdrop fade show" onClick={onClose} />
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="infaqModalTitle"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '14px' }}>
            <div className="modal-header border-bottom px-4 py-3">
              <div>
                <h2 id="infaqModalTitle" className="modal-title font-display fs-5 fw-semibold">
                  Infaq
                </h2>
                <p className="mb-0 text-muted" style={{ fontSize: '0.8rem' }}>
                  Otomatis masuk ke Buku Kas Pemasukan dan menambah Total Saldo.
                </p>
              </div>
              <button type="button" className="btn-close" aria-label="Tutup menu infaq" onClick={onClose} />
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
                  <label htmlFor="infaq-name" className="form-label fw-semibold small">
                    Nama Donatur / Pengirim Infaq
                  </label>
                  <input
                    id="infaq-name"
                    type="text"
                    className="form-control"
                    placeholder="Contoh: Hamba Allah / Andi / Karyawan Zona C"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="infaq-amount" className="form-label fw-semibold small">
                    Besaran Nominal (Rupiah)
                  </label>
                  <div className="input-group">
                    <span className="input-group-text font-mono-tabular">Rp</span>
                    <input
                      id="infaq-amount"
                      type="number"
                      min={1000}
                      step={500}
                      className="form-control font-mono-tabular"
                      placeholder="50000"
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mb-1">
                  <label htmlFor="infaq-ss" className="form-label fw-semibold small">
                    Bukti Lampiran SS (Screenshot Transfer / QRIS)
                  </label>
                  <input
                    id="infaq-ss"
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={handleFileChange}
                    required={!attachmentUrl}
                  />
                  <div className="form-text" style={{ fontSize: '0.75rem' }}>
                    Unggah gambar screenshot bukti transfer (JPG/PNG/WebP, maks. 4 MB).
                  </div>
                </div>

                {attachmentUrl && (
                  <div className="mt-3 p-2 border rounded-3 bg-light">
                    <div className="d-flex align-items-center justify-content-between mb-2 px-1">
                      <span className="small fw-medium text-truncate" style={{ maxWidth: '280px' }}>
                        <i className="bi bi-image me-1 text-success" aria-hidden="true" />
                        {attachmentName}
                      </span>
                      <button
                        type="button"
                        className="btn btn-link btn-sm p-0 text-danger text-decoration-none"
                        onClick={() => {
                          setAttachmentUrl('');
                          setAttachmentName('');
                        }}
                      >
                        Hapus
                      </button>
                    </div>
                    <img
                      src={attachmentUrl}
                      alt="Pratinjau bukti lampiran screenshot infaq"
                      className="w-100 rounded-2 object-fit-contain"
                      style={{ maxHeight: '190px', backgroundColor: '#fff' }}
                    />
                  </div>
                )}
              </div>

              <div className="modal-footer border-top px-4 py-3">
                <button type="button" className="btn btn-brand-outline" onClick={onClose}>
                  Batal
                </button>
                <button type="submit" className="btn btn-brand">
                  <i className="bi bi-check2-circle me-1" aria-hidden="true" />
                  Kirim &amp; Catat Otomatis
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

interface ExpenseModalProps {
  isOpen: boolean;
  presetCategory?: ExpenseCategory;
  presetPurpose?: string;
  onClose: () => void;
  onSubmitExpense: (payload: {
    amount: number;
    purpose: string;
    category: ExpenseCategory;
    attachmentUrl: string;
    attachmentName: string;
  }) => void;
}

export function ExpenseModal({
  isOpen,
  presetCategory,
  presetPurpose,
  onClose,
  onSubmitExpense,
}: ExpenseModalProps) {
  const [amountInput, setAmountInput] = useState('');
  const [purpose, setPurpose] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>(EXPENSE_CATEGORIES[0]);
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setAmountInput('');
    setPurpose(presetPurpose ?? '');
    setCategory(presetCategory ?? EXPENSE_CATEGORIES[0]);
    setAttachmentUrl('');
    setAttachmentName('');
    setErrorMsg('');
  }, [isOpen, presetCategory, presetPurpose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setErrorMsg('Ukuran file lampiran dokumentasi maksimal 4 MB.');
      return;
    }
    setErrorMsg('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachmentUrl(reader.result);
        setAttachmentName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amountInput.replace(/[^0-9]/g, ''));

    if (!numericAmount || numericAmount <= 0) {
      setErrorMsg('Nominal pengeluaran harus lebih dari Rp 0.');
      return;
    }
    if (!purpose.trim()) {
      setErrorMsg('Keterangan "Untuk apa" wajib diisi.');
      return;
    }
    if (!attachmentUrl) {
      setErrorMsg('File lampiran dokumentasi wajib dilampirkan.');
      return;
    }

    onSubmitExpense({
      amount: numericAmount,
      purpose: purpose.trim(),
      category,
      attachmentUrl,
      attachmentName,
    });
  };

  const isImageAttachment = attachmentUrl.startsWith('data:image/');

  return (
    <>
      <div className="modal-backdrop fade show" onClick={onClose} />
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="expenseModalTitle"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '14px' }}>
            <div className="modal-header border-bottom px-4 py-3">
              <div>
                <h2 id="expenseModalTitle" className="modal-title font-display fs-5 fw-semibold">
                  Pengeluaran
                </h2>
                <p className="mb-0 text-muted" style={{ fontSize: '0.8rem' }}>
                  Otomatis keluar di Buku Kas Pengeluaran dan memperbarui sisa saldo.
                </p>
              </div>
              <button
                type="button"
                className="btn-close"
                aria-label="Tutup menu pengeluaran"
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
                  <label htmlFor="exp-amount" className="form-label fw-semibold small">
                    Nominal Pengeluaran (Rupiah)
                  </label>
                  <div className="input-group">
                    <span className="input-group-text font-mono-tabular">Rp</span>
                    <input
                      id="exp-amount"
                      type="number"
                      min={1000}
                      step={500}
                      className="form-control font-mono-tabular"
                      placeholder="150000"
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="exp-purpose" className="form-label fw-semibold small">
                    Untuk Apa (Keperluan Penyaluran)
                  </label>
                  <textarea
                    id="exp-purpose"
                    rows={2}
                    className="form-control"
                    placeholder="Contoh: Beli 3 karung beras & telur untuk LKSA IZMI"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="exp-category" className="form-label fw-semibold small">
                    Kelompok Kebutuhan
                  </label>
                  <select
                    id="exp-category"
                    className="form-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                  >
                    {EXPENSE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-1">
                  <label htmlFor="exp-file" className="form-label fw-semibold small">
                    File Lampiran Dokumentasi (Foto / Nota / PDF)
                  </label>
                  <input
                    id="exp-file"
                    type="file"
                    accept="image/*,.pdf"
                    className="form-control"
                    onChange={handleFileChange}
                    required={!attachmentUrl}
                  />
                  <div className="form-text" style={{ fontSize: '0.75rem' }}>
                    Unggah foto penyerahan, struk belanja, atau file PDF dokumentasi (maks. 4 MB).
                  </div>
                </div>

                {attachmentUrl && (
                  <div className="mt-3 p-2 border rounded-3 bg-light">
                    <div className="d-flex align-items-center justify-content-between mb-2 px-1">
                      <span className="small fw-medium text-truncate" style={{ maxWidth: '280px' }}>
                        <i className="bi bi-paperclip me-1 text-primary" aria-hidden="true" />
                        {attachmentName}
                      </span>
                      <button
                        type="button"
                        className="btn btn-link btn-sm p-0 text-danger text-decoration-none"
                        onClick={() => {
                          setAttachmentUrl('');
                          setAttachmentName('');
                        }}
                      >
                        Hapus
                      </button>
                    </div>
                    {isImageAttachment ? (
                      <img
                        src={attachmentUrl}
                        alt="Pratinjau lampiran dokumentasi pengeluaran"
                        className="w-100 rounded-2 object-fit-contain"
                        style={{ maxHeight: '190px', backgroundColor: '#fff' }}
                      />
                    ) : (
                      <div className="px-2 py-2 bg-white rounded border small text-muted">
                        <i className="bi bi-file-earmark-pdf text-danger me-2" aria-hidden="true" />
                        File dokumen siap dilampirkan: {attachmentName}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="modal-footer border-top px-4 py-3">
                <button type="button" className="btn btn-brand-outline" onClick={onClose}>
                  Batal
                </button>
                <button type="submit" className="btn btn-brand">
                  <i className="bi bi-check2-circle me-1" aria-hidden="true" />
                  Simpan &amp; Catat Otomatis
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
}

export function TransactionDetailModal({
  transaction,
  onClose,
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
  const isImageAttachment = transaction.attachmentUrl?.startsWith('data:image/') ?? false;
  const isPdfAttachment =
    transaction.attachmentUrl?.startsWith('data:application/pdf') ?? false;
  const isHttpsAttachment = transaction.attachmentUrl?.startsWith('https://') ?? false;
  const hasSafeAttachment = isImageAttachment || isPdfAttachment || isHttpsAttachment;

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
                  {isIncome ? 'Nama Donatur' : 'Penerima / Vendor'}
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
                    <dt className="col-5 text-muted fw-medium">Keterangan</dt>
                    <dd className="col-7 text-muted mb-0">{transaction.notes}</dd>
                  </>
                )}
              </dl>

              {hasSafeAttachment && transaction.attachmentUrl && (
                <div className="mt-4 pt-3 border-top">
                  <div className="small fw-semibold mb-2">
                    <i className="bi bi-paperclip me-1" aria-hidden="true" />
                    {isIncome ? 'Bukti Lampiran Infaq / Kas Masuk' : 'File Lampiran Dokumentasi'}
                  </div>
                  {isImageAttachment ? (
                    <img
                      src={transaction.attachmentUrl}
                      alt={transaction.attachmentName || 'Bukti lampiran transaksi'}
                      className="w-100 rounded-3 border object-fit-contain bg-light"
                      style={{ maxHeight: '240px' }}
                    />
                  ) : isHttpsAttachment ? (
                    <a
                      href={transaction.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-brand-outline btn-sm d-inline-flex align-items-center gap-2"
                    >
                      <i className="bi bi-box-arrow-up-right" aria-hidden="true" />
                      <span>{transaction.attachmentName || 'Buka Bukti Lampiran'}</span>
                    </a>
                  ) : (
                    <a
                      href={transaction.attachmentUrl}
                      download={transaction.attachmentName || 'lampiran-dokumentasi.pdf'}
                      className="btn btn-brand-outline btn-sm d-inline-flex align-items-center gap-2"
                    >
                      <i className="bi bi-file-earmark-arrow-down" aria-hidden="true" />
                      <span>Unduh {transaction.attachmentName || 'Lampiran'}</span>
                    </a>
                  )}
                </div>
              )}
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
