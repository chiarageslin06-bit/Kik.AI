import type {
  EducationItem,
  EngagementItem,
  ExperienceItem,
  PageId,
  QualityItem,
  QuickPrompt,
  SportItem,
} from './chiaraProfile';

export type SupportedLocale = 'en' | 'fr' | 'es';

export interface LocalizedContent {
  localeLabel: string;
  nav: Record<PageId, string>;
  viewCv: string;
  mobileTabs: {
    portfolio: string;
    assistant: string;
  };
  contactInfo: {
    kicker: string;
    headline: string;
    headlineRole: string;
    bioSummary: string;
    location: string;
  };
  highlights: {
    title: string;
    subtitle: string;
  }[];
  overview: {
    qualitiesTitle: string;
    qualitiesSubtitle: string;
    exploreLabel: string;
    exploreCards: {
      page: PageId;
      title: string;
      subtitle: string;
    }[];
  };
  experiencePage: {
    kicker: string;
    title: string;
    subtitle: string;
    filters: {
      all: string;
      brandMedia: string;
      eventsProd: string;
      international: string;
    };
    askAboutRole: string;
    prevLabel: string;
    nextLabel: string;
  };
  educationPage: {
    kicker: string;
    title: string;
    subtitle: string;
    leadershipTitle: string;
    languagesTitle: string;
    toolsTitle: string;
    prevLabel: string;
    nextLabel: string;
  };
  sportsPage: {
    kicker: string;
    title: string;
    subtitle: string;
    askAboutSports: string;
    beyondTitle: string;
    workawayTitle: string;
    workawayPeriod: string;
    workawayDesc: string;
    prevLabel: string;
    nextLabel: string;
  };
  contactPage: {
    kicker: string;
    title: string;
    subtitle: string;
    openPdf: string;
    generatePitch: string;
    pitchPrompt: string;
    prevLabel: string;
    nextLabel: string;
  };
  chat: {
    subtitle: string;
    chatTab: string;
    voiceTab: string;
    resetLabel: string;
    suggestedLabel: string;
    inputLabel: string;
    inputPlaceholder: string;
    sendLabel: string;
    thinking: string;
    errorTitle: string;
    tryAgain: string;
    disclaimer: string;
  };
  voice: {
    greetingSpoken: string;
    statusIdle: string;
    statusConnecting: string;
    statusListening: string;
    statusProcessing: string;
    statusMuted: string;
    statusSpeaking: string;
    statusError: string;
    helperText: string;
    startButton: string;
    sendTurnButton: string;
    muteButton: string;
    unmuteButton: string;
    endButton: string;
    noMicFallback: string;
    typePlaceholder: string;
    speakLabel: string;
    youSpeaker: string;
    transcriptTitle: string;
    switchToText: string;
    transcriptPlaceholder: string;
  };
  cvModal: {
    title: string;
    subtitle: string;
    openTab: string;
    download: string;
    closeLabel: string;
  };
  footer: {
    left: string;
    right: string;
  };
  qualities: QualityItem[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  engagement: EngagementItem[];
  sports: SportItem[];
  languages: { name: string; level: string }[];
  tools: string[];
  quickPrompts: QuickPrompt[];
}

export const TRANSLATIONS: Record<SupportedLocale, LocalizedContent> = {
  en: {
    localeLabel: 'English',
    nav: {
      overview: 'Overview',
      experience: 'Experience',
      education: 'Education',
      sports: 'Sports & Life',
      contact: 'Contact',
    },
    viewCv: 'View CV',
    mobileTabs: {
      portfolio: 'Portfolio Pages',
      assistant: 'Kik.AI Assistant',
    },
    contactInfo: {
      kicker: 'Brand Image · Customer Experience · International Marketing · Events',
      headline:
        'International brand & media strategist shaped across Paris, Michigan, and Melbourne.',
      headlineRole:
        '5th-Year MBA Candidate & Class Representative — Communication & Strategic Marketing (English Track)',
      bioSummary:
        'Fifth-year MBA student in Communication & Strategic Marketing (English-taught track) and elected 5th-year Class Representative at EFAP Paris. Shaped by academic and field experiences across France, the United States, and Australia, she pairs global media agency rigor at OMD with hands-on events, audiovisual production, and digital brand storytelling.',
      location: 'Paris, France',
    },
    highlights: [
      { title: 'OMD Agency', subtitle: 'Renault 5, Dacia & PepsiCo' },
      { title: 'EFAP MBA Year 5', subtitle: 'Class Representative · English Track' },
      { title: '3 Countries', subtitle: 'France · USA · Australia' },
      { title: '3 Languages', subtitle: 'French · English C1 · Spanish' },
    ],
    overview: {
      qualitiesTitle: 'Qualities Forged Through Experience',
      qualitiesSubtitle:
        'Core strengths built across international exchanges, global agency accounts, student leadership, and competitive sports.',
      exploreLabel: 'Continue exploring Chiara’s portfolio',
      exploreCards: [
        {
          page: 'experience',
          title: 'Experience',
          subtitle: 'OMD, Up & Right, Beautiful Days',
        },
        {
          page: 'education',
          title: 'Education',
          subtitle: 'EFAP MBA, USA, ACU, Spanish Track',
        },
        {
          page: 'sports',
          title: 'Sports & Life',
          subtitle: 'Horse Riding, Gymnastics, Cheerleading',
        },
      ],
    },
    experiencePage: {
      kicker: 'Agency, Events & Digital Brand Management',
      title: 'Experience Dossier',
      subtitle:
        'Filter by domain or ask Kik.AI for deeper context on any role—including Beautiful Days Events social media ownership and OMD global campaigns.',
      filters: {
        all: 'All',
        brandMedia: 'Brand & Media',
        eventsProd: 'Events',
        international: 'International',
      },
      askAboutRole: 'Ask Kik.AI about this role',
      prevLabel: 'Previous: Overview',
      nextLabel: 'Next: Education & Skills',
    },
    educationPage: {
      kicker: 'English-Taught MBA · Exchange Terms · European Spanish Track',
      title: 'Academic Background & Leadership',
      subtitle:
        'Currently elected 5th-year Class Representative in EFAP Paris’s English-taught MBA in Communication & Strategic Marketing.',
      leadershipTitle: 'Leadership & Engagement',
      languagesTitle: 'Languages',
      toolsTitle: 'Tools & Platforms',
      prevLabel: 'Previous: Experience',
      nextLabel: 'Next: Sports & Life',
    },
    sportsPage: {
      kicker: 'Athletics, Arts & Field Spirit',
      title: 'Sports, discipline & life beyond the desk.',
      subtitle:
        'From ten years of equestrian riding and eight years of rhythmic gymnastics to varsity cheerleading in Michigan, mountain sports, and international volunteering—Chiara’s athletic commitments actively shape her energy, composure, and team spirit at work.',
      askAboutSports: 'Ask Kik.AI how her sports shaped her soft skills',
      beyondTitle: 'Volunteering & International Field Experience',
      workawayTitle: 'Workaway & Travel Storytelling',
      workawayPeriod: '2025 – 2026',
      workawayDesc:
        'Family farm immersion on Australia’s Gold Coast paired with an interactive photo and written travel journal on Instagram and Polarsteps.',
      prevLabel: 'Previous: Education',
      nextLabel: 'Next: Contact Chiara',
    },
    contactPage: {
      kicker: 'Direct Outreach & Resume',
      title: 'Connect with Chiara directly',
      subtitle:
        'Looking for a candidate in Brand Image, Customer Experience, International Marketing, or Events? Reach out directly or ask Kik.AI for a tailored summary.',
      openPdf: 'Open PDF Resume',
      generatePitch: 'Generate 3-bullet recruiter pitch',
      pitchPrompt:
        'Give me a 3-bullet executive pitch in English explaining why Chiara fits a Brand Image, Customer Experience, or International Marketing team.',
      prevLabel: 'Previous: Sports & Life',
      nextLabel: 'Back to Overview',
    },
    chat: {
      subtitle: 'Chiara’s Career Assistant',
      chatTab: 'Chat',
      voiceTab: 'Voice',
      resetLabel: 'Reset conversation',
      suggestedLabel: 'Suggested questions',
      inputLabel: 'Ask Kik.AI about Chiara Geslin in English, French, or Spanish',
      inputPlaceholder: 'Ask in English, French, or Spanish…',
      sendLabel: 'Send message',
      thinking: 'Kik.AI is reviewing Chiara’s notes…',
      errorTitle: 'Unable to complete response',
      tryAgain: 'Try again',
      disclaimer: 'Answers are grounded strictly in Chiara Geslin’s CV and profile.',
    },
    voice: {
      greetingSpoken:
        'Hello! I’m Kik.AI, Chiara’s personal assistant. Ask me anything about her experience at OMD, her international studies, or her skills.',
      statusIdle: 'Ready to talk',
      statusConnecting: 'Starting voice…',
      statusListening: 'Listening — speak in English, French, or Spanish',
      statusProcessing: 'Kik.AI is thinking…',
      statusMuted: 'Microphone muted',
      statusSpeaking: 'Kik.AI is speaking…',
      statusError: 'Voice connection paused',
      helperText:
        'Tap once to speak naturally, or tap a question below to hear Kik.AI answer aloud.',
      startButton: 'Talk to Kik.AI',
      sendTurnButton: 'Send Now',
      muteButton: 'Mute',
      unmuteButton: 'Unmute',
      endButton: 'Stop',
      noMicFallback:
        'Microphone unavailable on this browser — type or tap a question below to hear Kik.AI speak.',
      typePlaceholder: 'Type a question to hear Kik.AI…',
      speakLabel: 'Send & hear reply',
      youSpeaker: 'You',
      transcriptTitle: 'Voice Transcript',
      switchToText: 'Switch to text chat',
      transcriptPlaceholder:
        'Spoken questions and Kik.AI’s audio replies appear here automatically.',
    },
    cvModal: {
      title: 'Chiara Geslin — Curriculum Vitae',
      subtitle: 'Brand Image · Customer Experience · International Marketing · Events',
      openTab: 'Open PDF',
      download: 'Download PDF',
      closeLabel: 'Close CV preview',
    },
    footer: {
      left: 'Chiara Geslin · 5th-Year MBA Communication & Strategic Marketing',
      right: 'Paris, France · English, French & Spanish',
    },
    qualities: [
      {
        id: 'leadership',
        title: 'Leadership & Representation',
        origin: 'EFAP 5th-Year Class Representative · National Honor Society (USA)',
        description:
          'Elected to represent her 5th-year MBA cohort at EFAP Paris and act as a bridge between students, faculty, and program leadership—building on early recognition for Scholarship, Leadership, Service, and Character in Michigan.',
      },
      {
        id: 'adaptability',
        title: 'Cross-Cultural Agility & Adaptability',
        origin: 'Michigan (USA) · Melbourne (Australia) · Gold Coast Workaway',
        description:
          'Completed a high school exchange in Michigan between 11th and 12th grade, a university semester in Melbourne, and hands-on family farm work on Australia’s Gold Coast—adapting quickly to unfamiliar environments and global teams.',
      },
      {
        id: 'editorial-ownership',
        title: 'Brand Storytelling & Digital Ownership',
        origin: 'Beautiful Days Events · Interactive Travel Journal',
        description:
          'Designs, writes, and manages all LinkedIn and Instagram posts for Beautiful Days Events, alongside creating visual and written travel stories on Instagram and Polarsteps.',
      },
      {
        id: 'client-rigor',
        title: 'Global Client Rigor & Coordination',
        origin: 'OMD Agency · Up & Right · Satisfaction Agency',
        description:
          'Proven track record coordinating cross-departmental deliverables for Renault, Dacia, and PepsiCo France, managing budgets and vendor negotiations for a 300-guest seminar in Greece, and keeping audiovisual productions on schedule.',
      },
      {
        id: 'resilience',
        title: 'Discipline, Perseverance & Team Spirit',
        origin: '10 yrs Equestrian Riding · 8 yrs Rhythmic Gymnastics · US Cheerleading',
        description:
          'A decade of equestrian discipline (Level 4), eight years of rhythmic gymnastics, and US varsity cheerleading instilled long-term focus, grace under pressure, and collective team energy.',
      },
    ],
    experiences: [
      {
        id: 'beautiful-days',
        role: 'Volunteer Social Media & Community Manager',
        organization: 'Beautiful Days Events',
        location: 'France',
        period: '2025 – 2026',
        category: ['brand-media', 'events-prod'],
        highlights: [
          'Develops and manages all LinkedIn and Instagram posts for a newly launched events agency—from visual direction and copywriting to publishing cadence.',
          'Shapes the agency’s editorial tone, brand consistency, and online visibility.',
        ],
      },
      {
        id: 'gap-year',
        role: 'International Gap Year — Australia & France',
        organization: 'Workaway & Travel Journal',
        location: 'Gold Coast, Australia · France',
        period: 'Sept 2025 – Jul 2026',
        category: ['international', 'brand-media'],
        highlights: [
          'Workaway (Gold Coast, Australia): Participated in daily operations and community life on a family farm.',
          'Interactive Travel Journal: Created and shared photo stories and written narratives followed by an audience on Instagram and Polarsteps.',
        ],
      },
      {
        id: 'omd-agency',
        role: 'Global Account Assistant & Account Assistant',
        organization: 'OMD Agency',
        location: 'Paris, France',
        period: 'Sept 2023 – Jan 2025',
        category: ['brand-media', 'international'],
        summary:
          'Two consecutive internships with progression to global accounts (Sept 2023–Jan 2024 and Sept 2024–Jan 2025)',
        highlights: [
          'Managed international client accounts and global campaigns for Renault and Dacia, including the Renault 5 launch campaign.',
          'Contributed to 360° advertising strategies for PepsiCo France and supported local market activations.',
          'Conducted market analyses and competitive intelligence in the FMCG sector with recommendations to optimize media performance.',
          'Coordinated across internal departments and produced client presentations and performance reviews.',
        ],
      },
      {
        id: 'up-and-right',
        role: 'Junior Event Project Manager',
        organization: 'Up & Right',
        location: 'France · Greece',
        period: 'Jan – Apr 2023',
        category: ['events-prod', 'international'],
        highlights: [
          'Organized an international seminar in Greece for 300 participants, overseeing budget management and supplier negotiations.',
          'Created communication collateral (invitations, programs, attendee guides) and managed logistics alongside client and vendor relations.',
        ],
      },
      {
        id: 'satisfaction-agency',
        role: 'Audiovisual Production Assistant',
        organization: 'Satisfaction Agency',
        location: 'France',
        period: 'Apr – Jun 2022',
        category: ['events-prod'],
        highlights: [
          'Prepared and coordinated audiovisual productions with close operational follow-up and schedule management.',
        ],
      },
      {
        id: 'english-tutoring',
        role: 'Private English Tutor',
        organization: 'Independent Tutoring',
        location: 'France',
        period: '2020 – 2023',
        category: ['international'],
        highlights: [
          'Delivered private English lessons to primary and middle school students.',
        ],
      },
    ],
    education: [
      {
        id: 'efap-paris',
        institution: 'EFAP Paris',
        program: '5th-Year MBA in Communication & Strategic Marketing — English Track (Class Representative)',
        location: 'Paris, France',
        period: '2021 – 2027',
        details:
          'English-taught curriculum from Year 1 specializing in Events, Media Planning, and Strategic Marketing. Elected 5th-year Class Representative.',
      },
      {
        id: 'acu-melbourne',
        institution: 'ACU (Australian Catholic University)',
        program: 'Exchange Semester',
        location: 'Melbourne, Australia',
        period: 'Feb – Jun 2025',
        details: 'Coursework in Communication, Marketing, Social Entrepreneurship, and Events.',
      },
      {
        id: 'plainwell-high',
        institution: 'Plainwell High School',
        program: 'Academic Exchange Year (Between 11th & 12th Grade)',
        location: 'Michigan, USA',
        period: '2019 – 2020',
        details:
          'Completed a full US academic exchange year between French junior and senior high school years; elected member of the National Honor Society and varsity cheerleader.',
      },
      {
        id: 'lycee-euro-es',
        institution: 'French High School — European Spanish Section',
        program: 'European Spanish Honours Track',
        location: 'France',
        period: 'High School',
        details:
          'Completed high school in the European Spanish section, building strong cross-cultural and language foundations alongside English.',
      },
    ],
    engagement: [
      {
        id: 'efap-delegate',
        organization: 'EFAP Paris — 5th-Year Class Representative',
        period: 'MBA Year 5',
        description:
          'Elected student representative for the 5th-year MBA Communication & Strategic Marketing cohort, coordinating dialogue between peers and faculty.',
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
    ],
    sports: [
      {
        id: 'equitation',
        discipline: 'Equestrian Riding',
        durationOrLevel: '10 years · Level 4 (Galop 4)',
        context: 'Long-term riding practice in France',
        takeaway:
          'Built patience, non-verbal empathy, composure, and steady self-discipline over a decade of riding and care.',
      },
      {
        id: 'grs-dance',
        discipline: 'Dance & Rhythmic Gymnastics',
        durationOrLevel: '8 years of Rhythmic Gymnastics · Dance',
        context: 'Competitive & choreographic training',
        takeaway:
          'Cultivated precision, artistic expression, spatial awareness, and synchronized team choreography.',
      },
      {
        id: 'cheerleading',
        discipline: 'Cheerleading',
        durationOrLevel: 'US Exchange Season',
        context: 'Plainwell High School, Michigan (2019 – 2020)',
        takeaway:
          'Embraced American school spirit, high-trust teamwork, energy projection, and rapid integration into a new community.',
      },
      {
        id: 'swimming',
        discipline: 'Swimming',
        durationOrLevel: 'Regular Practice',
        context: 'Endurance & personal fitness',
        takeaway:
          'Strengthened breath control, stamina, and individual focus.',
      },
      {
        id: 'hiking-ski',
        discipline: 'Hiking & Skiing',
        durationOrLevel: 'Outdoor & Mountain Sports',
        context: 'France & Australia',
        takeaway:
          'Reflects an active curiosity for outdoor exploration, adaptability on varied terrain, and sustained physical resilience.',
      },
    ],
    languages: [
      { name: 'French', level: 'Native' },
      { name: 'English', level: 'C1 — Daily professional & MBA language' },
      { name: 'Spanish', level: 'Intermediate · High School European Spanish Track' },
    ],
    tools: [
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
    ],
    quickPrompts: [
      {
        id: 'renault-5',
        lang: 'EN',
        label: 'Renault 5 launch at OMD',
        prompt: 'Tell me about Chiara’s role on the Renault 5 launch and global accounts at OMD Agency.',
      },
      {
        id: 'mba-qualities',
        lang: 'EN',
        label: 'MBA leadership & qualities',
        prompt: 'Tell me about Chiara’s 5th-year MBA Class Representative role at EFAP and the qualities she has developed.',
      },
      {
        id: 'beautiful-days',
        lang: 'EN',
        label: 'LinkedIn & IG at Beautiful Days',
        prompt: 'What does Chiara manage on LinkedIn and Instagram for Beautiful Days Events?',
      },
      {
        id: 'sports-life',
        lang: 'EN',
        label: 'Sports & US exchange',
        prompt: 'How did Chiara’s sports background and US exchange between 11th and 12th grade shape her profile?',
      },
    ],
  },

  fr: {
    localeLabel: 'Français',
    nav: {
      overview: 'Accueil',
      experience: 'Expériences',
      education: 'Formation',
      sports: 'Sports & Vie',
      contact: 'Contact',
    },
    viewCv: 'Voir le CV',
    mobileTabs: {
      portfolio: 'Pages du profil',
      assistant: 'Assistant Kik.AI',
    },
    contactInfo: {
      kicker: 'Image de marque · Expérience client · Marketing international · Événementiel',
      headline:
        'Stratège marque & média au parcours international entre Paris, le Michigan et Melbourne.',
      headlineRole:
        'Étudiante en 5ème année de MBA & Déléguée de promotion — Communication & Marketing Stratégique (cursus anglophone)',
      bioSummary:
        'Actuellement en 5ème année de MBA Communication & Marketing Stratégique (cursus intégralement en anglais) et déléguée de sa promotion à l’EFAP Paris. Forte d’expériences en France, aux États-Unis et en Australie, elle allie la rigueur d’une agence média globale chez OMD à la gestion de projets événementiels, audiovisuels et éditoriaux.',
      location: 'Paris, France',
    },
    highlights: [
      { title: 'OMD Agency', subtitle: 'Renault 5, Dacia & PepsiCo' },
      { title: 'EFAP MBA 5ème année', subtitle: 'Déléguée · Cursus anglophone' },
      { title: '3 Pays', subtitle: 'France · États-Unis · Australie' },
      { title: '3 Langues', subtitle: 'Français · Anglais C1 · Espagnol' },
    ],
    overview: {
      qualitiesTitle: 'Qualités développées au fil du parcours',
      qualitiesSubtitle:
        'Des atouts forgés grâce aux échanges internationaux, aux grands comptes en agence, au rôle de déléguée et à la pratique sportive.',
      exploreLabel: 'Continuer la visite du portfolio',
      exploreCards: [
        {
          page: 'experience',
          title: 'Expériences',
          subtitle: 'OMD, Up & Right, Beautiful Days',
        },
        {
          page: 'education',
          title: 'Formation',
          subtitle: 'EFAP MBA, États-Unis, ACU, Euro Espagnol',
        },
        {
          page: 'sports',
          title: 'Sports & Vie',
          subtitle: 'Équitation, GRS, Pom-pom girl',
        },
      ],
    },
    experiencePage: {
      kicker: 'Agence média, Événementiel & Stratégie digitale',
      title: 'Expériences professionnelles',
      subtitle:
        'Filtrez par domaine ou interrogez Kik.AI sur chaque mission, notamment la gestion LinkedIn et Instagram de Beautiful Days Events ou les campagnes mondiales chez OMD.',
      filters: {
        all: 'Tout voir',
        brandMedia: 'Marque & Média',
        eventsProd: 'Événementiel',
        international: 'International',
      },
      askAboutRole: 'Interroger Kik.AI sur cette expérience',
      prevLabel: 'Précédent : Accueil',
      nextLabel: 'Suivant : Formation & Outils',
    },
    educationPage: {
      kicker: 'MBA anglophone · Échanges internationaux · Classe Européenne Espagnole',
      title: 'Parcours académique & Engagement',
      subtitle:
        'Déléguée élue en 5ème année de MBA Communication & Marketing Stratégique (cursus intégralement en anglais) à l’EFAP Paris.',
      leadershipTitle: 'Engagement & Représentation',
      languagesTitle: 'Langues',
      toolsTitle: 'Outils & Plateformes',
      prevLabel: 'Précédent : Expériences',
      nextLabel: 'Suivant : Sports & Vie',
    },
    sportsPage: {
      kicker: 'Sport, Discipline & Esprit d’équipe',
      title: 'Sports, persévérance & vie hors du bureau.',
      subtitle:
        'De dix ans d’équitation et huit ans de gymnastique rythmique au cheerleading aux États-Unis, en passant par la natation, la randonnée et le ski : le sport nourrit son énergie, son calme et son sens du collectif.',
      askAboutSports: 'Demander à Kik.AI ce que ses sports lui ont apporté',
      beyondTitle: 'Bénévolat & Expériences de terrain',
      workawayTitle: 'Workaway & Carnet de voyage',
      workawayPeriod: '2025 – 2026',
      workawayDesc:
        'Immersion dans une ferme familiale sur la Gold Coast en Australie et partage d’un carnet de voyage interactif (photos et récits) sur Instagram et Polarsteps.',
      prevLabel: 'Précédent : Formation',
      nextLabel: 'Suivant : Contacter Chiara',
    },
    contactPage: {
      kicker: 'Prise de contact & CV',
      title: 'Contacter Chiara directement',
      subtitle:
        'Vous recrutez en image de marque, expérience client, marketing international ou événementiel ? Échangez directement avec Chiara ou demandez une synthèse à Kik.AI.',
      openPdf: 'Ouvrir le CV en PDF',
      generatePitch: 'Générer une synthèse en 3 points',
      pitchPrompt:
        'Rédige une présentation synthétique en 3 points en français expliquant pourquoi le profil de Chiara correspond à une équipe image de marque, expérience client ou marketing international.',
      prevLabel: 'Précédent : Sports & Vie',
      nextLabel: 'Retour à l’accueil',
    },
    chat: {
      subtitle: 'L’assistant carrière de Chiara',
      chatTab: 'Discussion',
      voiceTab: 'Voix',
      resetLabel: 'Réinitialiser la conversation',
      suggestedLabel: 'Questions suggérées',
      inputLabel: 'Posez une question à Kik.AI en français, anglais ou espagnol',
      inputPlaceholder: 'Posez votre question en français, anglais ou espagnol…',
      sendLabel: 'Envoyer le message',
      thinking: 'Kik.AI consulte le parcours de Chiara…',
      errorTitle: 'Impossible de finaliser la réponse',
      tryAgain: 'Réessayer',
      disclaimer: 'Les réponses s’appuient strictement sur le CV et le profil de Chiara Geslin.',
    },
    voice: {
      greetingSpoken:
        'Bonjour ! Je suis Kik.AI, l’assistant personnel de Chiara. Posez-moi vos questions sur son expérience chez OMD, son parcours international ou ses qualités.',
      statusIdle: 'Prêt à échanger à l’oral',
      statusConnecting: 'Démarrage de la voix…',
      statusListening: 'À l’écoute — parlez en français, anglais ou espagnol',
      statusProcessing: 'Kik.AI prépare sa réponse…',
      statusMuted: 'Microphone coupé',
      statusSpeaking: 'Kik.AI vous répond…',
      statusError: 'Connexion vocale interrompue',
      helperText:
        'Touchez une fois pour parler naturellement, ou choisissez une question ci-dessous pour écouter la réponse.',
      startButton: 'Parler à Kik.AI',
      sendTurnButton: 'Envoyer',
      muteButton: 'Silencieux',
      unmuteButton: 'Réactiver',
      endButton: 'Arrêter',
      noMicFallback:
        'Micro indisponible sur ce navigateur — écrivez ou touchez une question ci-dessous pour écouter Kik.AI.',
      typePlaceholder: 'Écrivez une question pour écouter Kik.AI…',
      speakLabel: 'Envoyer et écouter',
      youSpeaker: 'Vous',
      transcriptTitle: 'Transcription vocale',
      switchToText: 'Passer à l’écrit',
      transcriptPlaceholder:
        'Vos questions orales et les réponses audio de Kik.AI apparaissent ici automatiquement.',
    },
    cvModal: {
      title: 'Chiara Geslin — Curriculum Vitae',
      subtitle: 'Image de marque · Expérience client · Marketing international · Événementiel',
      openTab: 'Ouvrir le PDF',
      download: 'Télécharger le PDF',
      closeLabel: 'Fermer l’aperçu du CV',
    },
    footer: {
      left: 'Chiara Geslin · 5ème année MBA Communication & Marketing Stratégique',
      right: 'Paris, France · Français, Anglais & Espagnol',
    },
    qualities: [
      {
        id: 'leadership',
        title: 'Leadership & Représentation',
        origin: 'Déléguée de 5ème année à l’EFAP · National Honor Society (États-Unis)',
        description:
          'Élue déléguée de sa promotion de 5ème année de MBA à l’EFAP Paris pour assurer le lien entre les étudiants et la direction pédagogique, dans la continuité de sa distinction américaine (mérite scolaire, leadership, engagement et intégrité).',
      },
      {
        id: 'adaptability',
        title: 'Agilité interculturelle & Adaptabilité',
        origin: 'Michigan (États-Unis) · Melbourne (Australie) · Gold Coast',
        description:
          'Une année de lycée aux États-Unis entre la 1ère et la Terminale, un semestre universitaire à Melbourne et une immersion agricole sur la Gold Coast lui permettent de s’intégrer rapidement dans tout environnement international.',
      },
      {
        id: 'editorial-ownership',
        title: 'Storytelling de marque & Gestion éditoriale',
        origin: 'Beautiful Days Events · Carnet de voyage interactif',
        description:
          'Conçoit, rédige et gère l’intégralité des publications LinkedIn et Instagram de Beautiful Days Events, tout en animant un carnet de voyage illustré suivi sur Instagram et Polarsteps.',
      },
      {
        id: 'client-rigor',
        title: 'Rigueur client & Coordination transversale',
        origin: 'OMD Agency · Up & Right · Satisfaction Agency',
        description:
          'Habituée à coordonner les livrables de comptes internationaux (Renault, Dacia, PepsiCo France), à négocier les budgets d’un séminaire de 300 personnes en Grèce et à assurer le suivi opérationnel de productions audiovisuelles.',
      },
      {
        id: 'resilience',
        title: 'Discipline, Persévérance & Esprit d’équipe',
        origin: '10 ans d’équitation (Galop 4) · 8 ans de GRS · Cheerleading aux États-Unis',
        description:
          'Dix années d’équitation, huit ans de gymnastique rythmique et une saison de cheerleading aux États-Unis ont forgé sa constance, sa maîtrise sous pression et son sens du collectif.',
      },
    ],
    experiences: [
      {
        id: 'beautiful-days',
        role: 'Chargée de communication digitale bénévole',
        organization: 'Beautiful Days Events',
        location: 'France',
        period: '2025 – 2026',
        category: ['brand-media', 'events-prod'],
        highlights: [
          'Développe, rédige et gère l’ensemble des publications LinkedIn et Instagram d’une agence événementielle nouvellement créée.',
          'Définit la ligne éditoriale, la cohérence visuelle et la visibilité de la marque sur les réseaux sociaux.',
        ],
      },
      {
        id: 'gap-year',
        role: 'Année de césure — Australie & France',
        organization: 'Workaway & Carnet de voyage',
        location: 'Gold Coast, Australie · France',
        period: 'Sept. 2025 – Juil. 2026',
        category: ['international', 'brand-media'],
        highlights: [
          'Workaway (Gold Coast, Australie) : Participation à la vie et aux tâches quotidiennes d’une ferme familiale.',
          'Carnet de voyage interactif : Création et partage de contenus (photos, récits) suivis par une audience sur Instagram et Polarsteps.',
        ],
      },
      {
        id: 'omd-agency',
        role: 'Assistante clientèle globale & Assistante clientèle',
        organization: 'OMD Agency',
        location: 'Paris, France',
        period: 'Sept. 2023 – Janv. 2025',
        category: ['brand-media', 'international'],
        summary:
          'Deux stages successifs avec évolution vers les comptes mondiaux (sept. 2023–janv. 2024 puis sept. 2024–janv. 2025)',
        highlights: [
          'Gestion de comptes clients internationaux et de campagnes mondiales (Renault et Dacia), dont la campagne de lancement de la Renault 5.',
          'Participation aux stratégies publicitaires à 360° (PepsiCo France) et soutien aux activations locales.',
          'Analyses de marché, veille concurrentielle (secteur grande consommation) et recommandations pour optimiser la performance média.',
          'Coordination entre départements et réalisation des présentations clients et bilans de performance.',
        ],
      },
      {
        id: 'up-and-right',
        role: 'Assistante cheffe de projet événementiel',
        organization: 'Up & Right',
        location: 'France · Grèce',
        period: 'Janv. – Avril 2023',
        category: ['events-prod', 'international'],
        highlights: [
          'Organisation d’un séminaire à l’étranger (300 participants en Grèce) : gestion budgétaire et négociation avec les prestataires.',
          'Création des supports de communication (invitations, programmes, guides), coordination logistique et relation clients et fournisseurs.',
        ],
      },
      {
        id: 'satisfaction-agency',
        role: 'Assistante de production audiovisuelle',
        organization: 'Satisfaction Agency',
        location: 'France',
        period: 'Avril – Juin 2022',
        category: ['events-prod'],
        highlights: [
          'Préparation et coordination de productions audiovisuelles, suivi opérationnel et respect des plannings.',
        ],
      },
      {
        id: 'english-tutoring',
        role: 'Professeure particulière d’anglais',
        organization: 'Soutien scolaire',
        location: 'France',
        period: '2020 – 2023',
        category: ['international'],
        highlights: [
          'Cours particuliers d’anglais auprès d’élèves de primaire et de collège.',
        ],
      },
    ],
    education: [
      {
        id: 'efap-paris',
        institution: 'EFAP Paris',
        program: '5ème année de MBA Communication & Marketing Stratégique — Cursus anglophone (Déléguée de promotion)',
        location: 'Paris, France',
        period: '2021 – 2027',
        details:
          'Cursus intégralement enseigné en anglais dès la 1ère année (événementiel, média planning, marketing stratégique). Élue déléguée de 5ème année.',
      },
      {
        id: 'acu-melbourne',
        institution: 'ACU (Australian Catholic University)',
        program: 'Semestre d’échange universitaire',
        location: 'Melbourne, Australie',
        period: 'Fév. – Juin 2025',
        details:
          'Cours en communication, marketing, entrepreneuriat social et événementiel.',
      },
      {
        id: 'plainwell-high',
        institution: 'Plainwell High School',
        program: 'Année d’échange scolaire (entre la 1ère et la Terminale)',
        location: 'Michigan, États-Unis',
        period: '2019 – 2020',
        details:
          'Année complète de lycée aux États-Unis effectuée entre la 1ère et la Terminale ; membre élue de la National Honor Society et membre de l’équipe de cheerleading.',
      },
      {
        id: 'lycee-euro-es',
        institution: 'Lycée — Classe Européenne Espagnole',
        program: 'Section Européenne Espagnol',
        location: 'France',
        period: 'Lycée',
        details:
          'Scolarité en classe européenne espagnole au lycée, renforçant son ouverture culturelle et sa maîtrise linguistique en complément de l’anglais.',
      },
    ],
    engagement: [
      {
        id: 'efap-delegate',
        organization: 'EFAP Paris — Déléguée de 5ème année',
        period: '5ème année MBA',
        description:
          'Représentante élue de la promotion MBA Communication & Marketing Stratégique auprès de l’équipe pédagogique.',
      },
      {
        id: 'make-a-wish',
        organization: 'Make-A-Wish Australia',
        period: '2025 – 2026',
        description: 'Bénévole sur des événements de collecte de fonds.',
      },
      {
        id: 'nhs',
        organization: 'National Honor Society — Plainwell High School',
        period: '2019 – 2020',
        description: 'Membre élue (excellence académique, leadership, engagement et intégrité).',
      },
    ],
    sports: [
      {
        id: 'equitation',
        discipline: 'Équitation',
        durationOrLevel: '10 ans · Galop 4',
        context: 'Pratique régulière en France',
        takeaway:
          'Développement de la patience, de l’écoute non verbale, du sang-froid et de la rigueur sur le long terme.',
      },
      {
        id: 'grs-dance',
        discipline: 'Danse & GRS (Gymnastique Rythmique)',
        durationOrLevel: '8 ans de GRS · Danse',
        context: 'Entraînement chorégraphique et technique',
        takeaway:
          'Maîtrise du geste, expression artistique, sens du rythme et coordination collective.',
      },
      {
        id: 'cheerleading',
        discipline: 'Cheerleading',
        durationOrLevel: 'Saison d’échange aux États-Unis',
        context: 'Plainwell High School, Michigan (2019 – 2020)',
        takeaway:
          'Immersion dans la culture sportive américaine, cohésion d’équipe, énergie et intégration rapide.',
      },
      {
        id: 'swimming',
        discipline: 'Natation',
        durationOrLevel: 'Pratique régulière',
        context: 'Endurance et discipline personnelle',
        takeaway:
          'Renforcement de l’endurance, de la gestion du souffle et de la concentration.',
      },
      {
        id: 'hiking-ski',
        discipline: 'Randonnée & Ski',
        durationOrLevel: 'Sports de plein air et de montagne',
        context: 'France & Australie',
        takeaway:
          'Goût de l’exploration en plein air, adaptabilité sur le terrain et résistance physique.',
      },
    ],
    languages: [
      { name: 'Français', level: 'Langue maternelle' },
      { name: 'Anglais', level: 'C1 — Langue de travail et du MBA au quotidien' },
      { name: 'Espagnol', level: 'Intermédiaire · Classe européenne espagnole au lycée' },
    ],
    tools: [
      'Excel (avancé)',
      'PowerPoint (avancé)',
      'Word (avancé)',
      'Photoshop',
      'InDesign',
      'Premiere Pro',
      'Canva',
      'Instagram',
      'LinkedIn',
      'Polarsteps',
    ],
    quickPrompts: [
      {
        id: 'renault-5',
        lang: 'FR',
        label: 'Lancement Renault 5 chez OMD',
        prompt: 'Peux-tu me détailler le rôle de Chiara sur le lancement de la Renault 5 et les comptes mondiaux chez OMD Agency ?',
      },
      {
        id: 'mba-qualities',
        lang: 'FR',
        label: 'MBA, délégation & qualités',
        prompt: 'Parle-moi de son MBA à l’EFAP en tant que déléguée de 5ème année et des qualités qu’elle a développées.',
      },
      {
        id: 'beautiful-days',
        lang: 'FR',
        label: 'LinkedIn & Instagram Beautiful Days',
        prompt: 'Comment Chiara développe-t-elle et gère-t-elle les publications LinkedIn et Instagram de Beautiful Days Events ?',
      },
      {
        id: 'sports-life',
        lang: 'FR',
        label: 'Sports & échange aux États-Unis',
        prompt: 'Quels sports pratique Chiara et que lui ont apporté son échange aux États-Unis et sa classe euro espagnole ?',
      },
    ],
  },

  es: {
    localeLabel: 'Español',
    nav: {
      overview: 'Inicio',
      experience: 'Experiencia',
      education: 'Formación',
      sports: 'Deportes',
      contact: 'Contacto',
    },
    viewCv: 'Ver CV',
    mobileTabs: {
      portfolio: 'Páginas del perfil',
      assistant: 'Asistente Kik.AI',
    },
    contactInfo: {
      kicker: 'Imagen de marca · Experiencia de cliente · Marketing internacional · Eventos',
      headline:
        'Estratega internacional de marca y medios formada entre París, Míchigan y Melbourne.',
      headlineRole:
        'Estudiante de 5.º año de MBA y Delegada de promoción — Comunicación y Marketing Estratégico (en inglés)',
      bioSummary:
        'Estudiante de quinto año de MBA en Comunicación y Marketing Estratégico (programa íntegramente en inglés) y delegada elegida de su promoción en EFAP París. Con experiencia académica y profesional en Francia, Estados Unidos y Australia, combina el rigor de una agencia global como OMD con la gestión de eventos, producción audiovisual y estrategia digital.',
      location: 'París, Francia',
    },
    highlights: [
      { title: 'OMD Agency', subtitle: 'Renault 5, Dacia y PepsiCo' },
      { title: 'EFAP MBA 5.º año', subtitle: 'Delegada · Programa en inglés' },
      { title: '3 Países', subtitle: 'Francia · EE. UU. · Australia' },
      { title: '3 Idiomas', subtitle: 'Francés · Inglés C1 · Español' },
    ],
    overview: {
      qualitiesTitle: 'Cualidades desarrolladas a lo largo de su trayectoria',
      qualitiesSubtitle:
        'Fortalezas forjadas mediante intercambios internacionales, cuentas globales en agencia, liderazgo estudiantil y deporte.',
      exploreLabel: 'Seguir explorando el portafolio de Chiara',
      exploreCards: [
        {
          page: 'experience',
          title: 'Experiencia',
          subtitle: 'OMD, Up & Right, Beautiful Days',
        },
        {
          page: 'education',
          title: 'Formación',
          subtitle: 'EFAP MBA, EE. UU., ACU, Sección Española',
        },
        {
          page: 'sports',
          title: 'Deportes',
          subtitle: 'Equitación, Gimnasia Rítmica, Cheerleading',
        },
      ],
    },
    experiencePage: {
      kicker: 'Agencia de medios, Eventos y Gestión digital de marca',
      title: 'Experiencia profesional',
      subtitle:
        'Filtra por ámbito o pregunta a Kik.AI sobre cualquier puesto, incluida la gestión integral de LinkedIn e Instagram para Beautiful Days Events y las campañas globales en OMD.',
      filters: {
        all: 'Todo',
        brandMedia: 'Marca y Medios',
        eventsProd: 'Eventos',
        international: 'Internacional',
      },
      askAboutRole: 'Preguntar a Kik.AI sobre este puesto',
      prevLabel: 'Anterior: Inicio',
      nextLabel: 'Siguiente: Formación',
    },
    educationPage: {
      kicker: 'MBA en inglés · Intercambios internacionales · Sección Europea de Español',
      title: 'Formación académica y Liderazgo',
      subtitle:
        'Actualmente delegada elegida de quinto año del MBA en Comunicación y Marketing Estratégico (programa en inglés) en EFAP París.',
      leadershipTitle: 'Liderazgo y Voluntariado',
      languagesTitle: 'Idiomas',
      toolsTitle: 'Herramientas y Plataformas',
      prevLabel: 'Anterior: Experiencia',
      nextLabel: 'Siguiente: Deportes',
    },
    sportsPage: {
      kicker: 'Deporte, Disciplina y Espíritu de equipo',
      title: 'Deportes, constancia y vida más allá de la oficina.',
      subtitle:
        'Desde diez años de equitación y ocho años de gimnasia rítmica hasta animadora deportiva en Estados Unidos, natación, senderismo y esquí: el deporte impulsa su energía, serenidad y espíritu de equipo.',
      askAboutSports: 'Preguntar a Kik.AI cómo sus deportes reforzaron sus competencias',
      beyondTitle: 'Voluntariado y Experiencia Internacional de Campo',
      workawayTitle: 'Workaway y Diario de Viaje',
      workawayPeriod: '2025 – 2026',
      workawayDesc:
        'Inmersión en una granja familiar en la Gold Coast de Australia junto con la creación de un diario de viaje interactivo en Instagram y Polarsteps.',
      prevLabel: 'Anterior: Formación',
      nextLabel: 'Siguiente: Contacto',
    },
    contactPage: {
      kicker: 'Contacto directo y Currículum',
      title: 'Contacta directamente con Chiara',
      subtitle:
        '¿Buscas un perfil para imagen de marca, experiencia de cliente, marketing internacional o eventos? Escríbele directamente o pide un resumen a Kik.AI.',
      openPdf: 'Abrir CV en PDF',
      generatePitch: 'Generar presentación en 3 puntos',
      pitchPrompt:
        'Dame una presentación ejecutiva en 3 puntos en español explicando por qué Chiara encaja en un equipo de imagen de marca, experiencia de cliente o marketing internacional.',
      prevLabel: 'Anterior: Deportes',
      nextLabel: 'Volver al inicio',
    },
    chat: {
      subtitle: 'Asistente profesional de Chiara',
      chatTab: 'Chat',
      voiceTab: 'Voz',
      resetLabel: 'Reiniciar conversación',
      suggestedLabel: 'Preguntas sugeridas',
      inputLabel: 'Pregunta a Kik.AI en español, inglés o francés',
      inputPlaceholder: 'Pregunta en español, inglés o francés…',
      sendLabel: 'Enviar mensaje',
      thinking: 'Kik.AI está consultando el perfil de Chiara…',
      errorTitle: 'No se pudo completar la respuesta',
      tryAgain: 'Reintentar',
      disclaimer: 'Las respuestas se basan estrictamente en el CV y perfil de Chiara Geslin.',
    },
    voice: {
      greetingSpoken:
        '¡Hola! Soy Kik.AI, el asistente personal de Chiara. Pregúntame lo que quieras sobre su experiencia en OMD, su formación internacional o sus habilidades.',
      statusIdle: 'Listo para hablar',
      statusConnecting: 'Iniciando voz…',
      statusListening: 'Escuchando — habla en español, inglés o francés',
      statusProcessing: 'Kik.AI está preparando su respuesta…',
      statusMuted: 'Micrófono silenciado',
      statusSpeaking: 'Kik.AI está hablando…',
      statusError: 'Conexión de voz en pausa',
      helperText:
        'Pulsa una vez para hablar con naturalidad o elige una pregunta abajo para escuchar la respuesta.',
      startButton: 'Hablar con Kik.AI',
      sendTurnButton: 'Enviar',
      muteButton: 'Silenciar',
      unmuteButton: 'Activar',
      endButton: 'Detener',
      noMicFallback:
        'Micrófono no disponible en este navegador — escribe o pulsa una pregunta abajo para oír a Kik.AI.',
      typePlaceholder: 'Escribe una pregunta para oír a Kik.AI…',
      speakLabel: 'Enviar y escuchar',
      youSpeaker: 'Tú',
      transcriptTitle: 'Transcripción de voz',
      switchToText: 'Cambiar a chat escrito',
      transcriptPlaceholder:
        'Tus preguntas habladas y las respuestas de audio de Kik.AI aparecerán aquí.',
    },
    cvModal: {
      title: 'Chiara Geslin — Currículum Vitae',
      subtitle: 'Imagen de marca · Experiencia de cliente · Marketing internacional · Eventos',
      openTab: 'Abrir PDF',
      download: 'Descargar PDF',
      closeLabel: 'Cerrar vista previa del CV',
    },
    footer: {
      left: 'Chiara Geslin · 5.º año MBA Comunicación y Marketing Estratégico',
      right: 'París, Francia · Francés, Inglés y Español',
    },
    qualities: [
      {
        id: 'leadership',
        title: 'Liderazgo y Representación',
        origin: 'Delegada de 5.º año en EFAP · National Honor Society (EE. UU.)',
        description:
          'Elegida delegada de su promoción de quinto año de MBA en EFAP París para coordinar la comunicación entre estudiantes y dirección académica, continuando su reconocimiento previo en Míchigan.',
      },
      {
        id: 'adaptability',
        title: 'Agilidad intercultural y Adaptabilidad',
        origin: 'Míchigan (EE. UU.) · Melbourne (Australia) · Gold Coast',
        description:
          'Un año escolar en Estados Unidos entre primero y segundo de bachillerato, un semestre universitario en Melbourne y trabajo en una granja familiar en Australia consolidaron su rápida adaptación.',
      },
      {
        id: 'editorial-ownership',
        title: 'Narrativa de marca y Gestión digital',
        origin: 'Beautiful Days Events · Diario de viaje interactivo',
        description:
          'Diseña, redacta y gestiona todas las publicaciones de LinkedIn e Instagram de Beautiful Days Events, además de crear contenidos visuales y escritos de viaje en Instagram y Polarsteps.',
      },
      {
        id: 'client-rigor',
        title: 'Rigor con clientes globales y Coordinación',
        origin: 'OMD Agency · Up & Right · Satisfaction Agency',
        description:
          'Experiencia coordinando entregables internacionales para Renault, Dacia y PepsiCo Francia, gestionando presupuestos y proveedores para un seminario de 300 personas en Grecia y coordinando producciones audiovisuales.',
      },
      {
        id: 'resilience',
        title: 'Disciplina, Perseverancia y Espíritu de equipo',
        origin: '10 años de equitación (Nivel 4) · 8 años de gimnasia rítmica · Cheerleading',
        description:
          'Diez años de equitación, ocho años de gimnasia rítmica y su etapa de cheerleading en Estados Unidos forjaron su constancia, temple bajo presión y trabajo en equipo.',
      },
    ],
    experiences: [
      {
        id: 'beautiful-days',
        role: 'Responsable voluntaria de redes sociales y comunidad',
        organization: 'Beautiful Days Events',
        location: 'Francia',
        period: '2025 – 2026',
        category: ['brand-media', 'events-prod'],
        highlights: [
          'Desarrolla, redacta y gestiona todas las publicaciones de LinkedIn e Instagram de una agencia de eventos de reciente creación.',
          'Define la línea editorial, la coherencia visual y la visibilidad de la marca.',
        ],
      },
      {
        id: 'gap-year',
        role: 'Año sabático internacional — Australia y Francia',
        organization: 'Workaway y Diario de viaje',
        location: 'Gold Coast, Australia · Francia',
        period: 'Sept. 2025 – Jul. 2026',
        category: ['international', 'brand-media'],
        highlights: [
          'Workaway (Gold Coast, Australia): Participación en la vida diaria y tareas de una granja familiar.',
          'Diario de viaje interactivo: Creación y difusión de fotografías y relatos seguidos por una audiencia en Instagram y Polarsteps.',
        ],
      },
      {
        id: 'omd-agency',
        role: 'Asistente de cuentas globales y Asistente de cuentas',
        organization: 'OMD Agency',
        location: 'París, Francia',
        period: 'Sept. 2023 – Ene. 2025',
        category: ['brand-media', 'international'],
        summary:
          'Dos prácticas consecutivas con evolución hacia cuentas globales (sept. 2023–ene. 2024 y sept. 2024–ene. 2025)',
        highlights: [
          'Gestión de cuentas de clientes internacionales y campañas globales para Renault y Dacia, incluida la campaña de lanzamiento del Renault 5.',
          'Participación en estrategias publicitarias 360° para PepsiCo Francia y apoyo a activaciones locales.',
          'Análisis de mercado e inteligencia competitiva en gran consumo con recomendaciones para optimizar el rendimiento en medios.',
          'Coordinación entre departamentos y elaboración de presentaciones para clientes e informes de resultados.',
        ],
      },
      {
        id: 'up-and-right',
        role: 'Asistente de dirección de proyectos de eventos',
        organization: 'Up & Right',
        location: 'Francia · Grecia',
        period: 'Ene. – Abr. 2023',
        category: ['events-prod', 'international'],
        highlights: [
          'Organización de un seminario internacional en Grecia para 300 participantes: gestión presupuestaria y negociación con proveedores.',
          'Creación de materiales de comunicación (invitaciones, programas, guías), logística y relación con clientes y proveedores.',
        ],
      },
      {
        id: 'satisfaction-agency',
        role: 'Asistente de producción audiovisual',
        organization: 'Satisfaction Agency',
        location: 'Francia',
        period: 'Abr. – Jun. 2022',
        category: ['events-prod'],
        highlights: [
          'Preparación y coordinación de producciones audiovisuales, seguimiento operativo y cumplimiento de calendarios.',
        ],
      },
      {
        id: 'english-tutoring',
        role: 'Profesora particular de inglés',
        organization: 'Clases particulares',
        location: 'Francia',
        period: '2020 – 2023',
        category: ['international'],
        highlights: [
          'Clases particulares de inglés a estudiantes de primaria y secundaria.',
        ],
      },
    ],
    education: [
      {
        id: 'efap-paris',
        institution: 'EFAP París',
        program: '5.º año de MBA en Comunicación y Marketing Estratégico — Programa en inglés (Delegada de promoción)',
        location: 'París, Francia',
        period: '2021 – 2027',
        details:
          'Programa impartido íntegramente en inglés desde primer año (eventos, planificación de medios y marketing estratégico). Delegada elegida de quinto año.',
      },
      {
        id: 'acu-melbourne',
        institution: 'ACU (Australian Catholic University)',
        program: 'Semestre de intercambio universitario',
        location: 'Melbourne, Australia',
        period: 'Feb. – Jun. 2025',
        details:
          'Asignaturas de comunicación, marketing, emprendimiento social y organización de eventos.',
      },
      {
        id: 'plainwell-high',
        institution: 'Plainwell High School',
        program: 'Año de intercambio escolar (entre 1.º y 2.º de bachillerato francés)',
        location: 'Míchigan, EE. UU.',
        period: '2019 – 2020',
        details:
          'Año académico completo en Estados Unidos entre primero y segundo de bachillerato; miembro elegida de la National Honor Society y del equipo de cheerleading.',
      },
      {
        id: 'lycee-euro-es',
        institution: 'Instituto en Francia — Sección Europea de Español',
        program: 'Bachillerato con Sección Europea de Español',
        location: 'Francia',
        period: 'Bachillerato',
        details:
          'Estudios de secundaria y bachillerato en sección europea de español, consolidando su base lingüística junto al inglés y el francés.',
      },
    ],
    engagement: [
      {
        id: 'efap-delegate',
        organization: 'EFAP París — Delegada de 5.º año',
        period: '5.º año MBA',
        description:
          'Representante elegida de la promoción de quinto año de MBA en Comunicación y Marketing Estratégico.',
      },
      {
        id: 'make-a-wish',
        organization: 'Make-A-Wish Australia',
        period: '2025 – 2026',
        description: 'Voluntaria en eventos benéficos de recaudación de fondos.',
      },
      {
        id: 'nhs',
        organization: 'National Honor Society — Plainwell High School',
        period: '2019 – 2020',
        description: 'Miembro elegida (excelencia académica, liderazgo, servicio e integridad).',
      },
    ],
    sports: [
      {
        id: 'equitation',
        discipline: 'Equitación',
        durationOrLevel: '10 años · Nivel 4 (Galop 4)',
        context: 'Práctica continua en Francia',
        takeaway:
          'Desarrolló paciencia, empatía no verbal, serenidad y constancia a lo largo de diez años.',
      },
      {
        id: 'grs-dance',
        discipline: 'Danza y Gimnasia Rítmica',
        durationOrLevel: '8 años de gimnasia rítmica · Danza',
        context: 'Formación coreográfica y técnica',
        takeaway:
          'Cultivó la precisión, la expresión artística, la percepción espacial y la coordinación grupal.',
      },
      {
        id: 'cheerleading',
        discipline: 'Cheerleading',
        durationOrLevel: 'Temporada de intercambio en EE. UU.',
        context: 'Plainwell High School, Míchigan (2019 – 2020)',
        takeaway:
          'Integración en la cultura escolar estadounidense, trabajo en equipo basado en la confianza y energía colectiva.',
      },
      {
        id: 'swimming',
        discipline: 'Natación',
        durationOrLevel: 'Práctica habitual',
        context: 'Resistencia y disciplina personal',
        takeaway:
          'Fortaleció el control respiratorio, la resistencia y la concentración individual.',
      },
      {
        id: 'hiking-ski',
        discipline: 'Senderismo y Esquí',
        durationOrLevel: 'Deportes de montaña y naturaleza',
        context: 'Francia y Australia',
        takeaway:
          'Refleja curiosidad por la exploración al aire libre, adaptabilidad y resistencia física.',
      },
    ],
    languages: [
      { name: 'Francés', level: 'Nativo (lengua profesional)' },
      { name: 'Inglés', level: 'C1 — Lengua diaria profesional y del MBA' },
      { name: 'Español', level: 'Intermedio · Sección Europea de Español en bachillerato' },
    ],
    tools: [
      'Excel (avanzado)',
      'PowerPoint (avanzado)',
      'Word (avanzado)',
      'Photoshop',
      'InDesign',
      'Premiere Pro',
      'Canva',
      'Instagram',
      'LinkedIn',
      'Polarsteps',
    ],
    quickPrompts: [
      {
        id: 'renault-5',
        lang: 'ES',
        label: 'Lanzamiento Renault 5 en OMD',
        prompt: 'Cuéntame el papel de Chiara en el lanzamiento del Renault 5 y las cuentas globales en OMD Agency.',
      },
      {
        id: 'mba-qualities',
        lang: 'ES',
        label: 'MBA, delegada y cualidades',
        prompt: 'Háblame de su papel como delegada de quinto año de MBA en EFAP y de las cualidades que ha desarrollado.',
      },
      {
        id: 'beautiful-days',
        lang: 'ES',
        label: 'LinkedIn e Instagram Beautiful Days',
        prompt: '¿Qué gestiona Chiara en LinkedIn e Instagram para Beautiful Days Events?',
      },
      {
        id: 'sports-life',
        lang: 'ES',
        label: 'Deportes e intercambio en EE. UU.',
        prompt: '¿Qué deportes practica Chiara y cómo influyeron su intercambio en Estados Unidos y su sección europea de español?',
      },
    ],
  },
};
