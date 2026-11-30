import React, { useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { CV_PDF_PATH } from '../lib/chiaraProfile';
import type { LocalizedContent } from '../lib/translations';

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
  copy: LocalizedContent['cvModal'];
}

export const CvModal: React.FC<CvModalProps> = ({ isOpen, onClose, copy }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1E17]/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E2D9CE] bg-[#FAF8F5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#E2D9CE] bg-[#F2EDE6] px-6 py-4">
          <div>
            <h2 id="cv-modal-title" className="font-serif text-lg font-semibold text-[#2D1E17]">
              {copy.title}
            </h2>
            <p className="text-xs text-[#5C4D44]">
              {copy.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={CV_PDF_PATH}
              download="CV_Chiara_Geslin.pdf"
              className="inline-flex items-center gap-2 rounded-lg border border-[#D2C7B8] bg-[#FAF8F5] px-3.5 py-2 text-xs font-semibold text-[#2D1E17] whitespace-nowrap transition-colors hover:border-[#234B7A] hover:text-[#234B7A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.download}
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closeLabel}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D2C7B8] bg-[#FAF8F5] text-[#2D1E17] transition-colors hover:bg-[#234B7A] hover:border-[#234B7A] hover:text-[#FAF8F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-[#E7E0D6] p-2 sm:p-4">
          <iframe
            title={copy.title}
            src={CV_PDF_PATH}
            className="h-full w-full rounded-xl border border-[#D2C7B8] bg-white"
          />
        </div>
      </div>
    </div>
  );
};
