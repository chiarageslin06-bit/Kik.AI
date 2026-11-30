import React, { useEffect } from 'react';
import { Download, ExternalLink, Mail, MapPin, Phone, X } from 'lucide-react';
import { CHIARA_CONTACT, CV_PDF_PATH } from '../lib/chiaraProfile';
import type { LocalizedContent } from '../lib/translations';

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
  copy: LocalizedContent['cvModal'];
  content: LocalizedContent;
}

export const CvModal: React.FC<CvModalProps> = ({
  isOpen,
  onClose,
  copy,
  content,
}) => {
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1E17]/60 p-3 sm:p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E2D9CE] bg-[#FAF8F5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2D9CE] bg-[#F2EDE6] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h2
              id="cv-modal-title"
              className="font-serif text-base sm:text-lg font-semibold text-[#2D1E17]"
            >
              {copy.title}
            </h2>
            <p className="text-xs text-[#5C4D44] truncate">{copy.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={CV_PDF_PATH}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D2C7B8] bg-[#FAF8F5] px-3 py-2 text-xs font-semibold text-[#2D1E17] whitespace-nowrap transition-colors hover:border-[#234B7A] hover:text-[#234B7A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.openTab}</span>
            </a>
            <a
              href={CV_PDF_PATH}
              download="CV_Chiara_Geslin.pdf"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#234B7A] px-3 py-2 text-xs font-semibold text-[#FAF8F5] whitespace-nowrap transition-colors hover:bg-[#1A385C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.download}</span>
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

        {/* Universal cross-device resume document view (never blank on mobile/embedded browsers) */}
        <div className="editorial-scroll flex-1 min-h-0 overflow-y-auto bg-[#EDE6DC] p-3 sm:p-6">
          <article className="mx-auto max-w-3xl rounded-xl border border-[#D2C7B8] bg-[#FAF8F5] px-5 py-6 sm:px-8 sm:py-8 shadow-sm space-y-6">
            <header className="border-b border-[#E2D9CE] pb-5 space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-[#2D1E17]">
                    {CHIARA_CONTACT.fullName}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-[#234B7A]">
                    {content.contactInfo.headlineRole}
                  </p>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#5C4D44]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#8C6239]" aria-hidden="true" />
                    {content.contactInfo.location}
                  </span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Phone className="h-3.5 w-3.5 text-[#234B7A]" aria-hidden="true" />
                    {CHIARA_CONTACT.phone}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5 text-[#234B7A]" aria-hidden="true" />
                    {CHIARA_CONTACT.email}
                  </span>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[#5C4D44]">
                {content.contactInfo.bioSummary}
              </p>
            </header>

            <section className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#234B7A]">
                {content.experiencePage.title}
              </h4>
              <div className="space-y-4">
                {content.experiences.map((exp) => (
                  <div key={exp.id} className="space-y-1">
                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5">
                      <p className="text-sm font-semibold text-[#2D1E17]">
                        {exp.role}{' '}
                        <span className="font-medium text-[#234B7A]">
                          — {exp.organization}
                        </span>
                      </p>
                      <span className="text-xs text-[#5C4D44] tabular-nums shrink-0">
                        {exp.location} · {exp.period}
                      </span>
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-xs leading-relaxed text-[#3E2F26] marker:text-[#8C6239]">
                      {exp.highlights.map((h, i) => (
                        <li key={`${exp.id}-${i}`}>{h}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3 border-t border-[#E2D9CE] pt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#234B7A]">
                {content.educationPage.title}
              </h4>
              <div className="space-y-3">
                {content.education.map((edu) => (
                  <div key={edu.id} className="space-y-0.5">
                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5">
                      <p className="text-sm font-semibold text-[#2D1E17]">
                        {edu.institution}{' '}
                        <span className="font-normal text-[#5C4D44]">
                          — {edu.program}
                        </span>
                      </p>
                      <span className="text-xs text-[#5C4D44] tabular-nums shrink-0">
                        {edu.location} · {edu.period}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#5C4D44]">
                      {edu.details}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid gap-5 border-t border-[#E2D9CE] pt-5 sm:grid-cols-2">
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#234B7A]">
                  {content.educationPage.languagesTitle}
                </h4>
                <ul className="space-y-1 text-xs text-[#3E2F26]">
                  {content.languages.map((lang) => (
                    <li key={lang.name}>
                      <span className="font-semibold text-[#2D1E17]">
                        {lang.name}:
                      </span>{' '}
                      <span className="text-[#5C4D44]">{lang.level}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#234B7A]">
                  {content.educationPage.toolsTitle}
                </h4>
                <p className="text-xs leading-relaxed text-[#5C4D44]">
                  {content.tools.join(' · ')}
                </p>
              </div>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
};
