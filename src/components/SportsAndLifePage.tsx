import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { PageId } from '../lib/chiaraProfile';
import type { LocalizedContent, SupportedLocale } from '../lib/translations';

interface SportsAndLifePageProps {
  locale: SupportedLocale;
  content: LocalizedContent;
  onAskQuestion: (question: string) => void;
  onSelectPage: (page: PageId) => void;
}

function buildSportsPrompt(locale: SupportedLocale): string {
  if (locale === 'fr') {
    return 'Comment le parcours sportif de Chiara (10 ans d’équitation Galop 4, 8 ans de gymnastique rythmique, cheerleading aux États-Unis, natation, randonnée et ski) a-t-il façonné ses qualités professionnelles ?';
  }
  if (locale === 'es') {
    return '¿Cómo moldeó la trayectoria deportiva de Chiara (10 años de equitación Nivel 4, 8 años de gimnasia rítmica, cheerleading en EE. UU., natación, senderismo y esquí) sus cualidades profesionales?';
  }
  return 'How did Chiara’s sports background (10 years of equestrian riding, 8 years of rhythmic gymnastics, US cheerleading, swimming, hiking, and skiing) shape her professional qualities?';
}

export const SportsAndLifePage: React.FC<SportsAndLifePageProps> = ({
  locale,
  content,
  onAskQuestion,
  onSelectPage,
}) => {
  const copy = content.sportsPage;

  return (
    <div className="space-y-10">
      <section aria-labelledby="sports-heading" className="space-y-4">
        <div className="space-y-2">
          <p className="text-xs font-medium tracking-wider text-[#234B7A]">
            {copy.kicker}
          </p>
          <h1
            id="sports-heading"
            className="font-serif text-3xl sm:text-[2.25rem] font-semibold leading-tight tracking-tight text-[#2D1E17] text-balance"
          >
            {copy.title}
          </h1>
          <p className="max-w-2xl text-[15px] leading-[1.68] text-[#5C4D44]">
            {copy.subtitle}
          </p>
        </div>

        <div className="divide-y divide-[#E2D9CE] border-y border-[#E2D9CE]">
          {content.sports.map((sport) => (
            <article key={sport.id} className="py-5">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <h2 className="text-[16px] font-semibold text-[#2D1E17]">
                  {sport.discipline}
                </h2>
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#234B7A] tabular-nums shrink-0">
                  <span>{sport.durationOrLevel}</span>
                  <span aria-hidden="true" className="text-[#8C6239]">·</span>
                  <span className="text-[#5C4D44]">{sport.context}</span>
                </div>
              </div>
              <p className="mt-2 text-sm leading-[1.65] text-[#5C4D44]">
                {sport.takeaway}
              </p>
            </article>
          ))}
        </div>

        <div>
          <button
            type="button"
            onClick={() => onAskQuestion(buildSportsPrompt(locale))}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#234B7A] transition-colors hover:text-[#2D1E17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234B7A]"
          >
            <span>{copy.askAboutSports}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      <section aria-labelledby="beyond-heading" className="space-y-4">
        <h2
          id="beyond-heading"
          className="font-serif text-xl font-semibold text-[#2D1E17]"
        >
          {copy.beyondTitle}
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 border-t border-[#E2D9CE] pt-5">
          {content.engagement.map((item) => (
            <div key={item.id} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#2D1E17]">
                  {item.organization}
                </h3>
                <span className="text-xs text-[#5C4D44] tabular-nums shrink-0">
                  {item.period}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[#5C4D44]">
                {item.description}
              </p>
            </div>
          ))}
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#2D1E17]">
                {copy.workawayTitle}
              </h3>
              <span className="text-xs text-[#5C4D44] tabular-nums shrink-0">
                {copy.workawayPeriod}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[#5C4D44]">
              {copy.workawayDesc}
            </p>
          </div>
        </div>
      </section>

      <div className="flex items-center justify-between border-t border-[#E2D9CE] pt-6">
        <button
          type="button"
          onClick={() => onSelectPage('education')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C4D44] transition-colors hover:text-[#2D1E17]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.prevLabel}</span>
        </button>
        <button
          type="button"
          onClick={() => onSelectPage('contact')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#234B7A] transition-colors hover:text-[#2D1E17]"
        >
          <span>{copy.nextLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
