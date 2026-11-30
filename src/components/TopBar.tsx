import React from 'react';
import { PAGE_DEFINITIONS, type PageId } from '../lib/chiaraProfile';
import type { LocalizedContent } from '../lib/translations';

interface TopBarProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  onOpenCv: () => void;
  navLabels: LocalizedContent['nav'];
  viewCvLabel: string;
}

export const TopBar: React.FC<TopBarProps> = ({
  activePage,
  onSelectPage,
  onOpenCv,
  navLabels,
  viewCvLabel,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E2D9CE] bg-[#FAF8F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-8">
        <button
          type="button"
          onClick={() => onSelectPage('overview')}
          className="font-serif text-xl font-semibold tracking-tight text-[#2D1E17] whitespace-nowrap shrink-0 transition-colors hover:text-[#234B7A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#234B7A]"
        >
          Chiara Geslin
        </button>

        <nav
          aria-label="Primary pages"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {PAGE_DEFINITIONS.map((page) => {
            const isActive = activePage === page.id;
            return (
              <button
                key={page.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectPage(page.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#234B7A] ${
                  isActive
                    ? 'font-semibold text-[#234B7A] underline decoration-2 underline-offset-8'
                    : 'text-[#5C4D44] hover:text-[#2D1E17] hover:underline hover:underline-offset-8'
                }`}
              >
                {navLabels[page.id]}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCv}
            className="rounded-lg bg-[#2D1E17] px-4 py-2 text-xs font-semibold text-[#FAF8F5] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#234B7A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
          >
            {viewCvLabel}
          </button>
        </div>
      </div>
    </header>
  );
};
