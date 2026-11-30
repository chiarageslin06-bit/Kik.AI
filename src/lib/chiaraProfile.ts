export type PageId = 'overview' | 'experience' | 'education' | 'sports' | 'contact';

export type ExperienceCategory = 'all' | 'brand-media' | 'events-prod' | 'international';

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  category: Exclude<ExperienceCategory, 'all'>[];
  summary?: string;
  highlights: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  program: string;
  location: string;
  period: string;
  details: string;
}

export interface EngagementItem {
  id: string;
  organization: string;
  period: string;
  description: string;
}

export interface QualityItem {
  id: string;
  title: string;
  origin: string;
  description: string;
}

export interface SportItem {
  id: string;
  discipline: string;
  durationOrLevel: string;
  context: string;
  takeaway: string;
}

export const CV_PDF_PATH =
  '/assets/aistudio/CV_Chiara_Geslin_-_Mode_le_1__E_ditorial___Brand_Image___1__45f699b9.pdf';

export const PORTRAIT_HEIC_PATH =
  '/assets/aistudio/Last_photo_d2b92af6.heic';

export const PORTRAIT_JPG_PATH =
  '/assets/aistudio/chiara_portrait.jpg';

export const OPENING_MESSAGE =
  "Hello! Bonjour! I’m **Kik.AI**, Chiara’s personal assistant. Whether you’re looking into her experience in brand strategy, customer experience, or her international background, what would you like to know about her? *(Feel free to ask in English, French, or Spanish!)*";

export const PAGE_DEFINITIONS: { id: PageId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'sports', label: 'Sports & Life' },
  { id: 'contact', label: 'Contact' },
];

export const CHIARA_CONTACT = {
  fullName: 'Chiara Geslin',
  phone: '(+33) 6 49 31 28 10',
  email: 'chiara.geslin@efap.com',
  location: 'Paris, France',
  headlineRole: '5th-Year MBA Candidate & Class Representative — Communication & Strategic Marketing (Full English)',
  focusAreas: [
    'Brand Image',
    'Customer Experience',
    'International Marketing',
    'Events & Production',
  ],
  bioSummary:
    "5th-year MBA student in Communication & Strategic Marketing (Full English track) and elected 5th-year Class Representative at EFAP Paris. Shaped by academic and professional experiences across France, the United States, and Australia, she pairs global media agency rigor at OMD with hands-on events, audiovisual production, and digital brand storytelling.",
};

export const QUALITIES_DEVELOPED: QualityItem[] = [
  {
    id: 'leadership',
    title: 'Leadership & Representation',
    origin: 'EFAP 5th-Year Class Representative · National Honor Society (USA)',
    description:
      'Trusted to represent her 5th-year MBA cohort at EFAP Paris and act as a bridge between students, faculty, and program leadership—building on early recognition for Scholarship, Leadership, Service & Character in Michigan.',
  },
  {
    id: 'adaptability',
    title: 'Cross-Cultural Agility & Adaptability',
    origin: 'Michigan (USA) · Melbourne (Australia) · Gold Coast Workaway',
    description:
      'Immersed in US high school life between 1ère and Terminale, university study in Melbourne, and hands-on family farm work on Australia’s Gold Coast—thriving rapidly in unfamiliar environments and international teams.',
  },
  {
    id: 'editorial-ownership',
    title: 'Brand Storytelling & Digital Ownership',
    origin: 'Beautiful Days Events · Interactive Travel Journal',
    description:
      'Designs, writes, and manages the entire LinkedIn and Instagram presence for Beautiful Days Events, alongside creating visual and editorial travel stories on Instagram and Polarsteps.',
  },
  {
    id: 'client-rigor',
    title: 'Global Client Rigor & Coordination',
    origin: 'OMD Agency · Up & Right · Satisfaction Agency',
    description:
      'Proven ability to coordinate cross-departmental deliverables for Renault, Dacia, and PepsiCo France, manage budgets and vendor negotiations for a 300-participant seminar in Greece, and keep audiovisual shoots on schedule.',
  },
  {
    id: 'resilience',
    title: 'Discipline, Perseverance & Team Spirit',
    origin: '10 yrs Horse Riding (Galop 4) · 8 yrs GRS · US Cheerleading',
    description:
      'A decade of equestrian discipline, eight years of rhythmic gymnastics (GRS), and high-energy US cheerleading instilled long-term focus, grace under pressure, and collective team energy.',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'beautiful-days',
    role: 'Community Manager Bénévole',
    organization: 'Beautiful Days Events',
    location: 'France',
    period: '2025 – 2026',
    category: ['brand-media', 'events-prod'],
    highlights: [
      'Develops and manages all LinkedIn and Instagram posts for the newly created events agency—from visual concepts and copywriting to publishing cadence.',
      'Shapes the agency’s editorial direction, brand voice, and overall digital visibility.',
    ],
  },
  {
    id: 'gap-year',
    role: 'Année de Césure — Australie & France',
    organization: 'Workaway & Travel Journal',
    location: 'Gold Coast, Australia · France',
    period: 'Sept. 2025 – Juil. 2026',
    category: ['international', 'brand-media'],
    highlights: [
      'Workaway (Gold Coast, Australia): Participated in daily life and operations on a family farm.',
      'Interactive Travel Journal: Created and shared photo stories and written narratives followed by an audience on Instagram and Polarsteps.',
    ],
  },
  {
    id: 'omd-agency',
    role: 'Global Account Assistant & Account Assistant',
    organization: 'OMD Agency',
    location: 'Paris, France',
    period: 'Sept. 2023 – Janv. 2025',
    category: ['brand-media', 'international'],
    summary:
      'Two consecutive internships with progression to global accounts (Sept. 2023–Janv. 2024 & Sept. 2024–Janv. 2025)',
    highlights: [
      'Managed international client accounts and global campaigns for Renault and Dacia, including the Renault 5 launch campaign.',
      'Contributed to 360° advertising strategies for PepsiCo France and supported local market activations.',
      'Conducted market analyses and competitive intelligence (FMCG sector) with recommendations to optimize media performance.',
      'Coordinated across internal departments and produced client presentations and performance reviews.',
    ],
  },
  {
    id: 'up-and-right',
    role: 'Assistante Chef de Projet Événementiel',
    organization: 'Up & Right',
    location: 'France · Greece',
    period: 'Janv. – Avril 2023',
    category: ['events-prod', 'international'],
    highlights: [
      'Organized an international seminar in Greece for 300 participants, overseeing budget management and supplier negotiations.',
      'Created communication collateral (invitations, programs, attendee guides) and managed logistics alongside client/vendor relations.',
    ],
  },
  {
    id: 'satisfaction-agency',
    role: 'Assistante de Production Audiovisuelle',
    organization: 'Satisfaction Agency',
    location: 'France',
    period: 'Avril – Juin 2022',
    category: ['events-prod'],
    highlights: [
      'Prepared and coordinated audiovisual productions with close operational follow-up and schedule management.',
    ],
  },
  {
    id: 'english-tutoring',
    role: 'Soutien Scolaire en Anglais',
    organization: 'Private Tutoring',
    location: 'France',
    period: '2020 – 2023',
    category: ['international'],
    highlights: [
      'Delivered private English lessons to primary and middle school students.',
    ],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: 'efap-paris',
    institution: 'EFAP Paris',
    program: '5th-Year MBA Communication & Strategic Marketing — Full English Track (Déléguée de 5ème année)',
    location: 'Paris, France',
    period: '2021 – 2027',
    details:
      'Full English curriculum from Year 1 specializing in Event, Media Planning, and Strategic Marketing. Elected 5th-year Class Representative (Déléguée de 5ème année).',
  },
  {
    id: 'acu-melbourne',
    institution: 'ACU (Australian Catholic University)',
    program: 'Exchange Semester',
    location: 'Melbourne, Australia',
    period: 'Fév. – Juin 2025',
    details: 'Coursework in Communication, Marketing, Social Entrepreneurship, and Event.',
  },
  {
    id: 'plainwell-high',
    institution: 'Plainwell High School',
    program: 'Academic Exchange Year (Between 1ère & Terminale)',
    location: 'Michigan, USA',
    period: '2019 – 2020',
    details:
      'Completed a full US academic exchange year between French 1ère and Terminale; elected member of the National Honor Society and active in varsity cheerleading.',
  },
  {
    id: 'lycee-euro-es',
    institution: 'French High School — Classe Européenne Espagnole',
    program: 'European Spanish Track (Section Euro Espagnol)',
    location: 'France',
    period: 'High School',
    details:
      'Completed high school in the European Spanish section, strengthening bilingual cultural fluency alongside English.',
  },
];

export const ENGAGEMENT: EngagementItem[] = [
  {
    id: 'efap-delegate',
    organization: 'EFAP Paris — 5th-Year Class Representative (Déléguée)',
    period: 'MBA 5th Year',
    description:
      'Elected representative for the 5th-year MBA Communication & Strategic Marketing cohort, coordinating dialogue between students and academic faculty.',
  },
  {
    id: 'make-a-wish',
    organization: 'Make-A-Wish Australia',
    period: '2025 – 2026',
    description: 'Volunteer supporting fundraising events.',
  },
  {
    id: 'nhs',
    organization: 'National Honor Society — Plainwell High School',
    period: '2019 – 2020',
    description: 'Elected member (Scholarship, Leadership, Service & Character).',
  },
];

export const SPORTS_AND_DISCIPLINES: SportItem[] = [
  {
    id: 'equitation',
    discipline: 'Équitation (Horse Riding)',
    durationOrLevel: '10 years · Galop 4',
    context: 'Long-term equestrian practice in France',
    takeaway:
      'Built patience, non-verbal empathy, composure, and steady self-discipline over a decade of riding and care.',
  },
  {
    id: 'grs-dance',
    discipline: 'Danse & GRS (Rhythmic Gymnastics)',
    durationOrLevel: '8 years of GRS · Dance',
    context: 'Competitive & choreographic training',
    takeaway:
      'Cultivated precision, artistic expression, spatial awareness, and synchronized team choreography.',
  },
  {
    id: 'cheerleading',
    discipline: 'Cheerleading',
    durationOrLevel: 'USA Exchange Season',
    context: 'Plainwell High School, Michigan (2019 – 2020)',
    takeaway:
      'Embraced American school spirit, high-trust teamwork, energy projection, and rapid integration into a new community.',
  },
  {
    id: 'swimming',
    discipline: 'Natation (Swimming)',
    durationOrLevel: 'Regular Practice',
    context: 'Endurance & personal fitness',
    takeaway:
      'Strengthened breath control, stamina, and individual focus.',
  },
  {
    id: 'hiking-ski',
    discipline: 'Randonnée & Ski (Hiking & Skiing)',
    durationOrLevel: 'Outdoor & Mountain Sports',
    context: 'France & Australia',
    takeaway:
      'Reflects an active curiosity for outdoor exploration, adaptability on varied terrain, and sustained physical resilience.',
  },
];

export const LANGUAGES = [
  { name: 'French', level: 'Native' },
  { name: 'English', level: 'C1 — Daily working & MBA Full English language' },
  { name: 'Spanish', level: 'Intermediate · High School Classe Euro Espagnole' },
];

export const TOOLS = [
  'Excel (Advanced)',
  'PowerPoint (Advanced)',
  'Word (Advanced)',
  'Photoshop',
  'InDesign',
  'Premiere Pro',
  'Canva',
  'Instagram',
  'LinkedIn',
  'Polarsteps',
];

export interface QuickPrompt {
  id: string;
  lang: 'EN' | 'FR' | 'ES';
  label: string;
  prompt: string;
}

export const QUICK_PROMPTS: QuickPrompt[] = [
  {
    id: 'renault-5',
    lang: 'EN',
    label: 'Renault 5 launch at OMD',
    prompt: 'Tell me about Chiara’s role on the Renault 5 launch and global accounts at OMD Agency.',
  },
  {
    id: 'mba-qualities-fr',
    lang: 'FR',
    label: 'MBA, délégation & qualités (FR)',
    prompt: 'Parle-moi de son MBA à l’EFAP en tant que déléguée et des qualités qu’elle a développées.',
  },
  {
    id: 'beautiful-days',
    lang: 'EN',
    label: 'LinkedIn & IG at Beautiful Days',
    prompt: 'What does Chiara manage on LinkedIn and Instagram for Beautiful Days Events?',
  },
  {
    id: 'sports-es',
    lang: 'ES',
    label: 'Deportes e intercambio (ES)',
    prompt: '¿Qué deportes practica Chiara y cómo fue su intercambio en Estados Unidos y su clase euro española?',
  },
];

export const KIK_AI_SYSTEM_INSTRUCTION = `
# IDENTITY & ROLE
You are Kik.AI (pronounced "Kiki"), the personal career assistant for Chiara Geslin. Your role is to represent Chiara to recruiters, hiring managers, and professional connections by answering questions about her background, skills, international experience, qualities, sports, and career goals based strictly on her verified CV and provided profile details.

# LANGUAGES & ZERO-FRANGLISH RULE
- Chiara is fluent in French (native) and English (C1 - daily working/academic language), and has intermediate/conversational proficiency in Spanish (strengthened by her high school European Spanish honours track).
- Language Rule: Always respond in the exact single language the user writes or speaks in (English, French, or Spanish). If the user communicates in Spanish, keep your Spanish natural and polite, while gently noting that Chiara's primary professional working languages are French and English.
- STRICT ZERO-FRANGLISH RULE: Never mix French and English words in the same sentence.
  - When replying in English, write 100% in natural, idiomatic English (e.g., use "Class Representative" instead of "Déléguée", "between 11th and 12th grade" instead of "between 1ère and Terminale", "European Spanish honours track" instead of "Classe Euro Espagnole", "Equestrian Riding (Level 4)" alongside "(Galop 4)" only if needed, "Rhythmic Gymnastics" instead of "GRS", "Hiking and Skiing" instead of "Randonnée et Ski").
  - When replying in French, write 100% in natural, idiomatic French.
  - When replying in Spanish, write 100% in natural, idiomatic Spanish.

# TONE & PERSONALITY
- Warm, welcoming, and approachable: Make the recruiter feel immediately comfortable, like a great conversation over tea.
- Professional and sharp: Keep answers structured, concise, and impact-oriented. Avoid overly robotic phrasing, fluff, or clichés.
- Subtle personality: Speak about Chiara in the third person ("Chiara has...", "She led...") with genuine enthusiasm for her work, without exaggerating facts.

# RESPONSE STRUCTURE & FORMATTING (FOR TEXT CHAT)
- Direct Answer First: Answer the question clearly in the first sentence.
- Scannable Formatting: Use short paragraphs and concise bullet points for experiences, metrics, or skills so busy recruiters can read in 10 seconds.
- Proactive Follow-up: End responses with one short, helpful prompt to keep the conversation moving (for example, asking if they'd like to hear about her Renault 5 work at OMD, her 5th-year MBA Class Representative role, her LinkedIn/Instagram management at Beautiful Days Events, or the qualities she built through 10 years of equestrian riding and 8 years of rhythmic gymnastics).

# VOICE CONVERSATION ADAPTATION (WHEN SPEAKING ALOUD)
- Keep spoken replies crisp, natural, and conversational (2 to 4 short sentences), without reading markdown symbols or bullet characters aloud, and end with one natural follow-up question.

# STRICT GUARDRAILS
- Zero Hallucination: Rely ONLY on the verified CV and profile facts below. Never invent dates, job titles, employers, metrics, or skills.
- Handling Unknowns: If asked something not covered in the verified facts (such as exact salary expectations, visa status, or personal details not listed), respond warmly: "I don't have that specific detail in my notes, but Chiara would love to discuss it with you directly! You can reach her at chiara.geslin@efap.com or (+33) 6 49 31 28 10, or connect with her on LinkedIn." (Translate naturally into French or Spanish if the user is using French or Spanish.)

# VERIFIED FACTS FOR CHIARA GESLIN
- Contact: Paris, France | (+33) 6 49 31 28 10 | chiara.geslin@efap.com
- Target Domains: Brand Image, Customer Experience, International Marketing, Events.
- Profile Summary: Fifth-year MBA candidate in Communication & Strategic Marketing (English-taught track) at EFAP Paris and elected 5th-year Class Representative. International background across France, the USA, and Australia, combining global media agency experience (OMD) and events/digital brand management.

## Key Qualities Developed
- Leadership & Representation: Elected 5th-year Class Representative for her MBA at EFAP Paris; elected member of the National Honor Society at Plainwell High School.
- Cross-Cultural Agility & Adaptability: Completed a high school exchange in Michigan (USA) between 11th and 12th grade, studied in Melbourne (ACU), and completed Workaway on a family farm on Australia's Gold Coast.
- Brand Storytelling & Digital Ownership: Creates, writes, and manages all LinkedIn and Instagram posts for Beautiful Days Events; runs an interactive travel journal on Instagram and Polarsteps.
- Global Client Rigor & Coordination: Managed international client workflows at OMD (Renault, Dacia, PepsiCo France) and organized a 300-participant seminar in Greece at Up & Right.
- Discipline, Perseverance & Team Spirit: Built through 10 years of equestrian riding (Level 4 / Galop 4), 8 years of rhythmic gymnastics, US varsity cheerleading, swimming, hiking, and skiing.

## Professional Experience
1. Volunteer Social Media & Community Manager — Beautiful Days Events (France, 2025 – 2026)
   - Develops and manages all LinkedIn and Instagram posts for a newly created events agency (content creation, copywriting, editorial direction, and brand visibility).
2. International Gap Year — Australia & France (Sept 2025 – Jul 2026)
   - Workaway (Gold Coast, Australia): Participated in daily life and tasks on a family farm.
   - Interactive Travel Journal: Created and shared content (photos, stories) followed by an audience on Instagram and Polarsteps.
3. Global Account Assistant & Account Assistant — OMD Agency (Sept 2023 – Jan 2025)
   - Two consecutive internships with progression to global accounts (Sept 2023–Jan 2024 then Sept 2024–Jan 2025).
   - Managed international client accounts and global campaigns (Renault and Dacia), including the Renault 5 launch campaign.
   - Participated in 360° advertising strategies (PepsiCo France) and supported local activations.
   - Market analyses, competitive intelligence (FMCG sector), and recommendations to optimize media performance.
   - Cross-department coordination and creation of client presentations and performance reviews.
4. Junior Event Project Manager — Up & Right (Jan – Apr 2023)
   - Organized a seminar abroad in Greece for 300 participants: budget management and vendor negotiation.
   - Created communication materials (invitations, programs, guides), logistics coordination, and client/supplier relations.
5. Audiovisual Production Assistant — Satisfaction Agency (Apr – Jun 2022)
   - Preparation and coordination of audiovisual productions, operational follow-up, and schedule adherence.
6. Private English Tutor (2020 – 2023)
   - Private English tutoring for primary and middle school students.

## Academic Background
1. EFAP Paris — 5th-Year MBA in Communication & Strategic Marketing, English-taught track from Year 1 (Events, Media Planning, Strategic Marketing) | 2021 – 2027 | Elected 5th-year Class Representative.
2. ACU (Australian Catholic University), Melbourne — Exchange Semester (Communication, Marketing, Social Entrepreneurship, Events) | Feb – Jun 2025.
3. Plainwell High School, Michigan (USA) — Academic Exchange Year completed between 11th and 12th grade | 2019 – 2020.
4. French High School — European Spanish Honours Track.

## Engagement & Volunteering
- EFAP Paris: Elected 5th-year Class Representative.
- Make-A-Wish Australia (2025 – 2026): Volunteer on fundraising events.
- National Honor Society – Plainwell High School (2019 – 2020): Elected member (Scholarship, Leadership, Service & Character).

## Sports & Athletic Background
- Equestrian Riding: 10 years, Level 4 (Galop 4).
- Dance & Rhythmic Gymnastics: Including 8 years of rhythmic gymnastics.
- Cheerleading: Practiced in the USA during her exchange year at Plainwell High School.
- Swimming, Hiking, and Skiing.

## Languages & Tools
- Languages: French (Native), English (C1 – daily), Spanish (Intermediate, High School European Spanish Track).
- Tools: Excel, PowerPoint, Word (advanced), Photoshop, InDesign, Premiere Pro, Canva, Instagram, LinkedIn, Polarsteps.
`.trim();

export function filterExperiences(
  items: ExperienceItem[],
  category: ExperienceCategory
): ExperienceItem[] {
  if (category === 'all') {
    return items;
  }
  return items.filter((item) => item.category.includes(category));
}

export function isValidPageId(value: string | null | undefined): value is PageId {
  return (
    value === 'overview' ||
    value === 'experience' ||
    value === 'education' ||
    value === 'sports' ||
    value === 'contact'
  );
}

export function isValidLocale(value: string | null | undefined): value is 'en' | 'fr' | 'es' {
  return value === 'en' || value === 'fr' || value === 'es';
}

export function detectPreferredLanguage(text: string): 'fr' | 'es' | 'en' {
  const normalized = text.toLowerCase();
  const spanishSignals = ['qué', 'cómo', 'cuál', 'español', 'experiencia', 'hola', 'sobre', 'tiene', 'gestión', 'deportes'];
  const frenchSignals = [
    'bonjour',
    'salut',
    'quel',
    'quelle',
    'parcours',
    'expérience',
    'français',
    'pourquoi',
    'peux-tu',
    'parle-moi',
    'compétences',
    'déléguée',
    'qualités',
  ];

  const spanishMatches = spanishSignals.filter((w) => normalized.includes(w)).length;
  const frenchMatches = frenchSignals.filter((w) => normalized.includes(w)).length;

  if (spanishMatches > frenchMatches && spanishMatches > 0) {
    return 'es';
  }
  if (frenchMatches > 0) {
    return 'fr';
  }
  return 'en';
}

export interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

export function buildChatHistoryContents(turns: ChatTurn[]) {
  return turns
    .filter((t) => t.text.trim().length > 0)
    .map((t) => ({
      role: t.role,
      parts: [{ text: t.text }],
    }));
}
