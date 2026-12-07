import { useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { CONTENT_BY_LANG, CV_PDF_URL, type SupportedLang } from '../data/profileData';

interface CvPreviewModalProps {
  isOpen: boolean;
  language: SupportedLang;
  onClose: () => void;
}

export function CvPreviewModal({ isOpen, language, onClose }: CvPreviewModalProps) {
  const copy = CONTENT_BY_LANG[language].sections;

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.cvDocumentTitle}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/65 p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#1C1B18]/15 bg-[#FCF9F2]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#1C1B18]/10 px-5 py-3.5">
          <h3 className="font-display text-xl font-medium text-[#1C1B18] truncate">
            {copy.cvDocumentTitle}
          </h3>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={CV_PDF_URL}
              download="CV_Matteo_Olivier_2025.pdf"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#1C1B18]/15 bg-[#F7F3EB] px-3.5 py-1.5 text-xs font-medium text-[#1C1B18] hover:bg-[#EFE9DC] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{copy.downloadPdf}</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closeModal}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#1C1B18] px-3 py-1.5 text-xs font-medium text-[#FCF9F2] hover:opacity-90 whitespace-nowrap"
            >
              <X className="h-3.5 w-3.5" />
              <span>{copy.closeModal}</span>
            </button>
          </div>
        </div>

        <div className="flex-1 bg-[#EFE9DC]/50">
          <iframe
            src={CV_PDF_URL}
            title="Curriculum Vitae Mattéo Olivier"
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
