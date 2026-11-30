import { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import { TopBar } from './components/TopBar';
import { EditorialDossier } from './components/EditorialDossier';
import { KikChatPanel } from './components/KikChatPanel';
import { CvModal } from './components/CvModal';
import {
  PAGE_DEFINITIONS,
  isValidLocale,
  isValidPageId,
  type PageId,
} from './lib/chiaraProfile';
import { TRANSLATIONS, type SupportedLocale } from './lib/translations';

function getInitialPage(): PageId {
  if (typeof window === 'undefined') return 'overview';
  const params = new URLSearchParams(window.location.search);
  const pageParam = params.get('page');
  return isValidPageId(pageParam) ? pageParam : 'overview';
}

function getInitialLocale(): SupportedLocale {
  if (typeof window === 'undefined') return 'en';
  const params = new URLSearchParams(window.location.search);
  const langParam = params.get('lang');
  return isValidLocale(langParam) ? langParam : 'en';
}

const LOCALE_OPTIONS: { id: SupportedLocale; short: string; label: string }[] = [
  { id: 'en', short: 'EN', label: 'English' },
  { id: 'fr', short: 'FR', label: 'Français' },
  { id: 'es', short: 'ES', label: 'Español' },
];

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(getInitialPage);
  const [locale, setLocale] = useState<SupportedLocale>(getInitialLocale);
  const [isCvOpen, setIsCvOpen] = useState(false);
  const [mobileView, setMobileView] = useState<'assistant' | 'dossier'>('dossier');
  const [queuedPrompt, setQueuedPrompt] = useState<{
    id: number;
    text: string;
  } | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setActivePage(getInitialPage());
      setLocale(getInitialLocale());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const handleSelectPage = (page: PageId) => {
    setActivePage(page);
    setMobileView('dossier');
    const url = new URL(window.location.href);
    if (page === 'overview') {
      url.searchParams.delete('page');
    } else {
      url.searchParams.set('page', page);
    }
    window.history.pushState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectLocale = (nextLocale: SupportedLocale) => {
    setLocale(nextLocale);
    const url = new URL(window.location.href);
    if (nextLocale === 'en') {
      url.searchParams.delete('lang');
    } else {
      url.searchParams.set('lang', nextLocale);
    }
    window.history.replaceState({}, '', url.toString());
  };

  const handleAskQuestion = (question: string) => {
    setQueuedPrompt({ id: Date.now(), text: question });
    setMobileView('assistant');
  };

  const content = TRANSLATIONS[locale];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2D1E17]">
      <TopBar
        activePage={activePage}
        onSelectPage={handleSelectPage}
        onOpenCv={() => setIsCvOpen(true)}
        navLabels={content.nav}
        viewCvLabel={content.viewCv}
      />

      <main className="mx-auto max-w-[1280px] px-5 py-5 sm:px-8 lg:py-8">
        {/* Workspace Toolbar: Language Switcher (EN / FR / ES) + Mobile View Switcher */}
        <div className="mb-6 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#5C4D44] lg:hidden">
              {content.nav[activePage]}
            </p>
            <div
              role="group"
              aria-label="Site language"
              className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E2D9CE] bg-[#F2EDE6] p-1"
            >
              <Globe className="ml-1.5 mr-0.5 h-3.5 w-3.5 text-[#5C4D44]" aria-hidden="true" />
              {LOCALE_OPTIONS.map((opt) => {
                const isSelected = locale === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={opt.label}
                    onClick={() => handleSelectLocale(opt.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A] ${
                      isSelected
                        ? 'bg-[#234B7A] text-[#FAF8F5]'
                        : 'text-[#5C4D44] hover:text-[#2D1E17]'
                    }`}
                  >
                    {opt.short}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2.5 lg:hidden">
            <div
              role="tablist"
              aria-label="Mobile workspace view"
              className="grid grid-cols-2 rounded-xl bg-[#EAE3D8] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mobileView === 'dossier'}
                onClick={() => setMobileView('dossier')}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                  mobileView === 'dossier'
                    ? 'bg-[#FAF8F5] text-[#2D1E17] shadow-xs'
                    : 'text-[#5C4D44]'
                }`}
              >
                {content.mobileTabs.portfolio}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobileView === 'assistant'}
                onClick={() => setMobileView('assistant')}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                  mobileView === 'assistant'
                    ? 'bg-[#FAF8F5] text-[#2D1E17] shadow-xs'
                    : 'text-[#5C4D44]'
                }`}
              >
                {content.mobileTabs.assistant}
              </button>
            </div>

            {mobileView === 'dossier' && (
              <nav
                aria-label="Mobile portfolio pages"
                className="flex flex-wrap items-center gap-1.5"
              >
                {PAGE_DEFINITIONS.map((page) => {
                  const isActive = activePage === page.id;
                  return (
                    <button
                      key={page.id}
                      type="button"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => handleSelectPage(page.id)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap border transition-colors ${
                        isActive
                          ? 'border-[#234B7A] bg-[#234B7A] text-[#FAF8F5]'
                          : 'border-[#E2D9CE] bg-[#F2EDE6] text-[#5C4D44]'
                      }`}
                    >
                      {content.nav[page.id]}
                    </button>
                  );
                })}
              </nav>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left / Active Portfolio Page */}
          <div
            className={`lg:col-span-7 ${
              mobileView === 'dossier' ? 'block' : 'hidden lg:block'
            }`}
          >
            <EditorialDossier
              locale={locale}
              content={content}
              activePage={activePage}
              onSelectPage={handleSelectPage}
              onAskQuestion={handleAskQuestion}
              onOpenCv={() => setIsCvOpen(true)}
            />
          </div>

          {/* Right / Sticky Kik.AI Chat & Voice Workspace */}
          <div
            className={`lg:col-span-5 ${
              mobileView === 'assistant' ? 'block' : 'hidden lg:block'
            }`}
          >
            <KikChatPanel
              locale={locale}
              queuedPrompt={queuedPrompt}
              copy={content.chat}
              voiceCopy={content.voice}
              quickPrompts={content.quickPrompts}
            />
          </div>
        </div>
      </main>

      <footer className="mt-12 border-t border-[#E2D9CE] bg-[#FAF8F5]">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-2 px-5 py-6 text-xs text-[#5C4D44] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>{content.footer.left}</p>
          <p>{content.footer.right}</p>
        </div>
      </footer>

      <CvModal
        isOpen={isCvOpen}
        onClose={() => setIsCvOpen(false)}
        copy={content.cvModal}
        content={content}
      />
    </div>
  );
}
