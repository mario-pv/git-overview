'use client';

import React, { useEffect } from 'react';
import { Button } from './Button';
import { Skeleton } from './Skeleton';

interface QRModalProps {
  qrDataUrl: string;
  url: string;
  onClose: () => void;
  onDownload: () => void;
}

export const QRModal: React.FC<QRModalProps> = ({ qrDataUrl, url, onClose, onDownload }) => {
  useEffect(() => {
    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, [onClose]);

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-label="QR Code"
      tabIndex={-1}
    >
      <div className="relative mx-4 min-w-80 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] p-6 shadow-xl">
        <button
          onClick={onClose}
          type="button"
          className="absolute right-3 top-3 text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-text-primary)] cursor-pointer"
          aria-label="Close"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="mt-4 text-center">
          <div className="inline-block rounded-lg bg-[#0d1117] p-2">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrDataUrl} alt={`QR Code for ${url}`} width="256" height="256" />
            ) : (
              <Skeleton variant="rectangular" width="256px" height="256px" />
            )}
          </div>

          <p className="mt-4 truncate text-sm text-[var(--color-text-secondary)]" title={url}>
            {url}
          </p>

          <div className="mt-4 flex justify-center">
            <Button variant="primary" onClick={onDownload}>
              <svg className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download QR Code
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

