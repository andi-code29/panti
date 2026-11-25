import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Dokumentasi Yayasan Cahaya Amanah',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`d-flex flex-column align-items-center justify-content-center text-center p-4 w-100 h-100 ${className}`}
        style={{
          background: 'linear-gradient(135deg, #eef3ef 0%, #dde7e0 100%)',
          color: '#2f4538',
          minHeight: '220px',
        }}
        role="img"
        aria-label={alt}
      >
        <i className="bi bi-image fs-2 mb-2" aria-hidden="true" />
        <span className="fw-semibold small">{fallbackTitle}</span>
        <span className="text-muted" style={{ fontSize: '0.75rem' }}>
          Arsip foto kegiatan panti &amp; bakti sosial
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setHasError(true)}
    />
  );
}
