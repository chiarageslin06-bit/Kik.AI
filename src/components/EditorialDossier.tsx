import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  FileText,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import {
  CHIARA_CONTACT,
  filterExperiences,
  type ExperienceCategory,
  type PageId,
} from '../lib/chiaraProfile';
import type { LocalizedContent, SupportedLocale } from '../lib/translations';
import { ChiaraPortrait } from './ChiaraPortrait';
import { SportsAndLifePage } from './SportsAndLifePage';

interface EditorialDossierProps {
  locale: SupportedLocale;
  content: LocalizedContent;
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  onAskQuestion: (question: string) => void;
  onOpenCv: () => void;
}

function buildRolePrompt(
  locale: SupportedLocale,
  role: string,
  organization: string
): string {
  if (locale === 'fr') {
    return `Peux-tu me donner plus de détails sur le poste de Chiara en tant que ${role} chez ${organization} ?`;
  }
  if (locale === 'es') {
    return `¿Puedes contarme más detalles sobre el puesto de Chiara como ${role} en ${organization}?`;
  }
  return `Tell me more about Chiara's work as ${role} at ${organization}.`;
}

export const EditorialDossier: React.FC<EditorialDossierProps> = ({
  locale,
  content,
  activePage,
  onSelectPage,
  onAskQuestion,
  onOpenCv,
}) => {
  const [activeCategory, setActiveCategory] = useState<ExperienceCategory>('all');
  const visibleExperiences = filterExperiences(content.experiences, activeCategory);

  const filterTabs: { id: ExperienceCategory; label: string }[] = [
    { id: 'all', label: content.experiencePage.filters.all },
    { id: 'brand-media', label: content.experiencePage.filters.brandMedia },
    { id: 'events-prod', label: content.experiencePage.filters.eventsProd },
    { id: 'international', label: content.experiencePage.filters.international },
  ];

  if (activePage === 'sports') {
    return (
      <SportsAndLifePage
        locale={locale}
        content={content}
        onAskQuestion={onAskQuestion}
        onSelectPage={onSelectPage}
      />
    );
  }

  if (activePage === 'experience') {
    const expCopy = content.experiencePage;
    return (
      <div className="space-y-8">
        <section aria-labelledby="experience-heading" className="space-y-5">
          <div className="space-y-3.5">
            <div>
              <p className="text-xs font-medium tracking-wider text-[#234B7A]">
                {expCopy.kicker}
              </p>
              <h1
                id="experience-heading"
                className="mt-1 font-serif text-3xl sm:text-[2.25rem] font-semibold tracking-tight text-[#2D1E17]"
              >
                {expCopy.title}
              </h1>
              <p className="mt-1.5 text-sm text-[#5C4D44]">
                {expCopy.subtitle}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter experience by focus area"
              className="inline-flex max-w-full overflow-x-auto items-center gap-1 rounded-lg bg-[#EAE3D8] p-1"
            >
              {filterTabs.map((tab) => {
                const isActive = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(tab.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A] ${
                      isActive
                        ? 'bg-[#FAF8F5] text-[#2D1E17] shadow-xs'
                        : 'text-[#5C4D44] hover:text-[#2D1E17]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="divide-y divide-[#E2D9CE] border-y border-[#E2D9CE]">
            {visibleExperiences.map((item) => (
              <article key={item.id} className="py-6 first:pt-5">
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between">
                  <div>
                    <h2 className="text-[16px] font-semibold text-[#2D1E17]">
                      {item.role}
                    </h2>
                    <p className="text-sm font-medium text-[#234B7A]">
                      {item.organization}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-[#5C4D44] tabular-nums shrink-0">
                    <span>{item.location}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.period}</span>
                  </div>
                </div>

                {item.summary && (
                  <p className="mt-2 text-xs italic text-[#5C4D44]">{item.summary}</p>
                )}

                <ul className="mt-3 space-y-1.5 pl-4 text-sm leading-[1.6] text-[#3E2F26] list-disc marker:text-[#8C6239]">
                  {item.highlights.map((bullet, idx) => (
                    <li key={`${item.id}-${idx}`}>{bullet}</li>
                  ))}
                </ul>

                <div className="mt-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      onAskQuestion(
                        buildRolePrompt(locale, item.role, item.organization)
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#234B7A] transition-colors hover:text-[#2D1E17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
                  >
                    <span>{expCopy.askAboutRole}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => onSelectPage('overview')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C4D44] transition-colors hover:text-[#2D1E17]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{expCopy.prevLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectPage('education')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#234B7A] transition-colors hover:text-[#2D1E17]"
          >
            <span>{expCopy.nextLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  if (activePage === 'education') {
    const eduCopy = content.educationPage;
    return (
      <div className="space-y-10">
        <section aria-labelledby="education-heading" className="space-y-5">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#234B7A]">
              {eduCopy.kicker}
            </p>
            <h1
              id="education-heading"
              className="mt-1 font-serif text-3xl sm:text-[2.25rem] font-semibold tracking-tight text-[#2D1E17]"
            >
              {eduCopy.title}
            </h1>
            <p className="mt-1.5 text-sm text-[#5C4D44]">
              {eduCopy.subtitle}
            </p>
          </div>

          <div className="divide-y divide-[#E2D9CE] border-y border-[#E2D9CE]">
            {content.education.map((edu) => (
              <div key={edu.id} className="py-5">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <div>
                    <h2 className="text-[16px] font-semibold text-[#2D1E17]">
                      {edu.institution}
                    </h2>
                    <p className="text-sm font-medium text-[#234B7A]">{edu.program}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#5C4D44] tabular-nums shrink-0">
                    <span>{edu.location}</span>
                    <span aria-hidden="true">·</span>
                    <span>{edu.period}</span>
                  </div>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#5C4D44]">
                  {edu.details}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-8 sm:grid-cols-2">
          <div className="space-y-3">
            <h2 className="font-serif text-lg font-semibold text-[#2D1E17]">
              {eduCopy.leadershipTitle}
            </h2>
            <ul className="space-y-3.5 text-sm text-[#3E2F26]">
              {content.engagement.map((eng) => (
                <li key={eng.id} className="space-y-0.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-[#2D1E17]">
                      {eng.organization}
                    </span>
                    <span className="text-xs text-[#5C4D44] tabular-nums shrink-0">
                      {eng.period}
                    </span>
                  </div>
                  <p className="text-sm text-[#5C4D44]">{eng.description}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <h2 className="font-serif text-lg font-semibold text-[#2D1E17]">
                {eduCopy.languagesTitle}
              </h2>
              <ul className="space-y-1.5 text-sm text-[#3E2F26]">
                {content.languages.map((lang) => (
                  <li key={lang.name} className="flex items-baseline gap-2">
                    <span className="font-semibold text-[#2D1E17] shrink-0">
                      {lang.name}
                    </span>
                    <span aria-hidden="true" className="text-[#8C6239]">·</span>
                    <span className="text-[#5C4D44]">{lang.level}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-lg font-semibold text-[#2D1E17]">
                {eduCopy.toolsTitle}
              </h2>
              <p className="text-sm leading-[1.7] text-[#5C4D44]">
                {content.tools.join(' · ')}
              </p>
            </div>
          </div>
        </section>

        <div className="flex items-center justify-between border-t border-[#E2D9CE] pt-6">
          <button
            type="button"
            onClick={() => onSelectPage('experience')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C4D44] transition-colors hover:text-[#2D1E17]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{eduCopy.prevLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectPage('sports')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#234B7A] transition-colors hover:text-[#2D1E17]"
          >
            <span>{eduCopy.nextLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  if (activePage === 'contact') {
    const cCopy = content.contactPage;
    return (
      <div className="space-y-8">
        <section aria-labelledby="contact-heading" className="space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-wider text-[#234B7A]">
              {cCopy.kicker}
            </p>
            <h1
              id="contact-heading"
              className="font-serif text-3xl sm:text-[2.25rem] font-semibold tracking-tight text-[#2D1E17]"
            >
              {cCopy.title}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-[#5C4D44]">
              {cCopy.subtitle}
            </p>
          </div>

          <div className="flex flex-col gap-6 rounded-2xl border border-[#E2D9CE] bg-[#F2EDE6] p-5 sm:p-6 sm:flex-row sm:items-center">
            <ChiaraPortrait className="mx-auto w-40 sm:mx-0 sm:w-36 shrink-0" />
            <div className="space-y-4 min-w-0">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#2D1E17]">
                  {CHIARA_CONTACT.fullName}
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#234B7A]">
                  {content.contactInfo.headlineRole}
                </p>
              </div>

              <div className="space-y-2 text-sm text-[#5C4D44]">
                <a
                  href={`mailto:${CHIARA_CONTACT.email}`}
                  className="flex items-center gap-2 font-medium text-[#2D1E17] transition-colors hover:text-[#234B7A]"
                >
                  <Mail className="h-4 w-4 text-[#234B7A] shrink-0" aria-hidden="true" />
                  <span>{CHIARA_CONTACT.email}</span>
                </a>
                <a
                  href="tel:+33649312810"
                  className="flex items-center gap-2 font-medium text-[#2D1E17] transition-colors hover:text-[#234B7A] tabular-nums"
                >
                  <Phone className="h-4 w-4 text-[#234B7A] shrink-0" aria-hidden="true" />
                  <span>{CHIARA_CONTACT.phone}</span>
                </a>
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#8C6239] shrink-0" aria-hidden="true" />
                  <span>{content.contactInfo.location}</span>
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenCv}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2D1E17] px-4 py-2 text-xs font-semibold text-[#FAF8F5] whitespace-nowrap transition-colors hover:bg-[#234B7A]"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{cCopy.openPdf}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAskQuestion(cCopy.pitchPrompt)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D2C7B8] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold text-[#2D1E17] whitespace-nowrap transition-colors hover:border-[#234B7A] hover:text-[#234B7A]"
                >
                  <span>{cCopy.generatePitch}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="flex items-center justify-between border-t border-[#E2D9CE] pt-6">
          <button
            type="button"
            onClick={() => onSelectPage('sports')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C4D44] transition-colors hover:text-[#2D1E17]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{cCopy.prevLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectPage('overview')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#234B7A] transition-colors hover:text-[#2D1E17]"
          >
            <span>{cCopy.nextLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  // Default: 'overview' Page
  return (
    <div id="top" className="space-y-10">
      {/* Hero Split with LinkedIn Portrait */}
      <section aria-labelledby="hero-heading" className="space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-12 sm:items-center">
          <div className="sm:col-span-4">
            <ChiaraPortrait className="mx-auto w-full max-w-[240px] sm:mx-0 sm:max-w-none" />
          </div>

          <div className="sm:col-span-8 flex flex-col justify-center space-y-3">
            <p className="text-xs font-medium tracking-wider text-[#234B7A]">
              {content.contactInfo.kicker}
            </p>
            <h1
              id="hero-heading"
              className="font-serif text-3xl sm:text-[2.15rem] font-semibold leading-[1.15] tracking-tight text-[#2D1E17] text-balance"
            >
              {content.contactInfo.headline}
            </h1>
            <p className="text-xs font-semibold text-[#8C6239]">
              {content.contactInfo.headlineRole}
            </p>
            <p className="text-[14.5px] leading-[1.68] text-[#5C4D44]">
              {content.contactInfo.bioSummary}
            </p>
          </div>
        </div>

        {/* Full-width 4-Column Highlights Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border-y border-[#E2D9CE] bg-[#F2EDE6]/70">
          {content.highlights.map((item, idx) => (
            <div
              key={item.title}
              className={`p-4 border-[#E2D9CE] ${
                idx < 3 ? 'sm:border-r' : ''
              } ${idx % 2 === 0 ? 'border-r' : ''} ${
                idx < 2 ? 'border-b sm:border-b-0' : ''
              }`}
            >
              <p className="font-serif text-base font-semibold text-[#2D1E17] tabular-nums">
                {item.title}
              </p>
              <p className="mt-0.5 text-xs text-[#5C4D44]">{item.subtitle}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Qualities Developed */}
      <section aria-labelledby="qualities-heading" className="space-y-5">
        <div>
          <h2
            id="qualities-heading"
            className="font-serif text-2xl font-semibold tracking-tight text-[#2D1E17]"
          >
            {content.overview.qualitiesTitle}
          </h2>
          <p className="mt-1 text-sm text-[#5C4D44]">
            {content.overview.qualitiesSubtitle}
          </p>
        </div>

        <div className="divide-y divide-[#E2D9CE] border-y border-[#E2D9CE]">
          {content.qualities.map((quality) => (
            <div key={quality.id} className="py-4">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <h3 className="text-[15px] font-semibold text-[#2D1E17]">
                  {quality.title}
                </h3>
                <span className="text-xs font-medium text-[#234B7A]">
                  {quality.origin}
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5C4D44]">
                {quality.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Explore Pages Directory */}
      <section aria-label="Explore portfolio pages" className="space-y-3">
        <p className="text-xs font-semibold tracking-wide text-[#5C4D44]">
          {content.overview.exploreLabel}
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {content.overview.exploreCards.map((card) => (
            <button
              key={card.page}
              type="button"
              onClick={() => onSelectPage(card.page)}
              className="flex items-center justify-between rounded-xl border border-[#E2D9CE] bg-[#F2EDE6]/60 px-4 py-3 text-left transition-colors hover:border-[#234B7A] hover:bg-[#F2EDE6]"
            >
              <div>
                <p className="text-sm font-semibold text-[#2D1E17]">{card.title}</p>
                <p className="text-xs text-[#5C4D44]">{card.subtitle}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#234B7A] shrink-0" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
