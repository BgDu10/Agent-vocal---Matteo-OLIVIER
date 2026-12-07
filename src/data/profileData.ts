export type SupportedLang = 'fr' | 'en' | 'es' | 'zh' | 'ko';
export type MaleVoice = 'Charon' | 'Fenrir' | 'Puck';

export interface LanguageOption {
  code: SupportedLang;
  nativeLabel: string;
  shortLabel: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'fr', nativeLabel: 'Français', shortLabel: 'FR' },
  { code: 'en', nativeLabel: 'English', shortLabel: 'EN' },
  { code: 'es', nativeLabel: 'Español', shortLabel: 'ES' },
  { code: 'zh', nativeLabel: '中文', shortLabel: '中文' },
  { code: 'ko', nativeLabel: '한국어', shortLabel: '한국어' },
];

export interface VoiceOption {
  id: MaleVoice;
  labels: Record<SupportedLang, string>;
  descriptors: Record<SupportedLang, string>;
}

export const MALE_VOICE_OPTIONS: VoiceOption[] = [
  {
    id: 'Charon',
    labels: {
      fr: 'Charon · Posé',
      en: 'Charon · Composed',
      es: 'Charon · Sereno',
      zh: 'Charon · 沉稳',
      ko: 'Charon · 차분한 톤',
    },
    descriptors: {
      fr: 'Timbre masculin grave et posé',
      en: 'Deep, calm executive timbre',
      es: 'Timbre masculino grave y sereno',
      zh: '沉稳深厚的商务男声',
      ko: '차분하고 신뢰감 있는 남성 음성',
    },
  },
  {
    id: 'Fenrir',
    labels: {
      fr: 'Fenrir · Affirmatif',
      en: 'Fenrir · Assertive',
      es: 'Fenrir · Firme',
      zh: 'Fenrir · 干练',
      ko: 'Fenrir · 명료한 톤',
    },
    descriptors: {
      fr: 'Voix masculine dynamique et précise',
      en: 'Dynamic, articulate masculine tone',
      es: 'Voz masculina dinámica y precisa',
      zh: '干练明快的专业男声',
      ko: '또렷하고 힘 있는 남성 음성',
    },
  },
  {
    id: 'Puck',
    labels: {
      fr: 'Puck · Chaleureux',
      en: 'Puck · Warm',
      es: 'Puck · Cálido',
      zh: 'Puck · 温和',
      ko: 'Puck · 따뜻한 톤',
    },
    descriptors: {
      fr: 'Voix masculine claire et accessible',
      en: 'Warm, clear conversational male voice',
      es: 'Voz masculina clara y cercana',
      zh: '清晰亲和的男士声音',
      ko: '부드럽고 친근한 남성 음성',
    },
  },
];

export const CV_PDF_URL = '/assets/aistudio/CV_Matteo_Olivier_2025_f4824a83.pdf';

export interface ExperienceItem {
  id: string;
  period: Record<SupportedLang, string>;
  role: Record<SupportedLang, string>;
  company: string;
  location: Record<SupportedLang, string>;
  summary: Record<SupportedLang, string>;
}

export interface EducationItem {
  id: string;
  period: string;
  degree: Record<SupportedLang, string>;
  institution: string;
  location: string;
  focus: Record<SupportedLang, string>;
}

export interface LocalizedContent {
  nav: {
    assistant: string;
    experience: string;
    education: string;
    skills: string;
    viewCv: string;
  };
  hero: {
    kicker: string;
    headline: string;
    lead: string;
    primaryCta: string;
    listenIntroCta: string;
    introSpeechText: string;
    availabilityLine: string;
  };
  metrics: Array<{ value: string; label: string }>;
  studio: {
    title: string;
    subtitle: string;
    voiceLabel: string;
    autoSpeakLabel: string;
    welcomeMessage: string;
    quickPrompts: Array<{ label: string; prompt: string }>;
    inputPlaceholder: string;
    sendButton: string;
    micStart: string;
    micStop: string;
    transcribing: string;
    thinking: string;
    synthesizing: string;
    listenReply: string;
    playingLabel: string;
    pausedLabel: string;
    resetChat: string;
    startConversation: string;
    endConversation: string;
    listeningFree: string;
    speechDetected: string;
    interruptSpeak: string;
    sendNow: string;
  };
  sections: {
    experienceNumber: string;
    experienceTitle: string;
    listenSection: string;
    educationNumber: string;
    educationTitle: string;
    skillsNumber: string;
    skillsTitle: string;
    hardSkillsHeading: string;
    softSkillsHeading: string;
    languagesHeading: string;
    cvDocumentNumber: string;
    cvDocumentTitle: string;
    cvDocumentLead: string;
    openPdf: string;
    downloadPdf: string;
    closeModal: string;
  };
  skills: {
    hard: string[];
    soft: string[];
    personalLanguages: Array<{ name: string; detail: string }>;
  };
  footer: {
    contactLead: string;
    mobility: string;
  };
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'mk2',
    period: {
      fr: 'Août 2024',
      en: 'August 2024',
      es: 'Agosto 2024',
      zh: '2024年8月',
      ko: '2024년 8월',
    },
    role: {
      fr: 'Agent d’Accueil',
      en: 'Guest Services Associate',
      es: 'Agente de Atención al Cliente',
      zh: '接待专员',
      ko: '고객 응대 매니저 스태프',
    },
    company: 'MK2 Nation',
    location: {
      fr: 'Paris, France',
      en: 'Paris, France',
      es: 'París, Francia',
      zh: '法国巴黎',
      ko: '프랑스 파리',
    },
    summary: {
      fr: 'Vente et encaissement, service client et gestion des stocks en environnement à fort flux.',
      en: 'Point-of-sale transactions, guest relations, and inventory management in a high-traffic cultural venue.',
      es: 'Venta y cobro, servicio al cliente y gestión de inventario en un entorno de alta afluencia.',
      zh: '在高客流文化场所负责票务与商品销售、收银结算、客户接待及日常库存管理。',
      ko: '유동 인구가 많은 극장 환경에서 티켓 및 상품 판매, 결제, 고객 응대 및 재고 관리를 수행했습니다.',
    },
  },
  {
    id: 'burger-king',
    period: {
      fr: 'Sept. 2023 – Juil. 2024',
      en: 'Sept. 2023 – July 2024',
      es: 'Sept. 2023 – Jul. 2024',
      zh: '2023年9月 – 2024年7月',
      ko: '2023년 9월 – 2024년 7월',
    },
    role: {
      fr: 'Employé Polyvalent',
      en: 'Multi-Skilled Team Member',
      es: 'Empleado Polivalente',
      zh: '综合运营专员',
      ko: '멀티태스킹 팀원',
    },
    company: 'Burger King',
    location: {
      fr: 'Troyes, France',
      en: 'Troyes, France',
      es: 'Troyes, Francia',
      zh: '法国特鲁瓦',
      ko: '프랑스 트루아',
    },
    summary: {
      fr: 'Préparation de commandes, accueil client et respect rigoureux des normes opérationnelles et d’hygiène.',
      en: 'Order fulfillment, customer service, and strict compliance with operational speed and quality standards.',
      es: 'Preparación de pedidos, atención al cliente y cumplimiento estricto de normas operativas.',
      zh: '负责订单高效配餐、顾客服务接待，并严格执行运营流程与卫生质量标准。',
      ko: '신속한 주문 처리, 고객 서비스 응대 및 엄격한 운영·위생 표준 준수를 담당했습니다.',
    },
  },
  {
    id: 'raud',
    period: {
      fr: 'Janv. – Mars 2024',
      en: 'Jan. – March 2024',
      es: 'Ene. – Mar. 2024',
      zh: '2024年1月 – 3月',
      ko: '2024년 1월 – 3월',
    },
    role: {
      fr: 'Responsable Logistique',
      en: 'Logistics Coordinator',
      es: 'Responsable de Logística',
      zh: '物流主管',
      ko: '물류 담당자',
    },
    company: 'Raud',
    location: {
      fr: 'Troyes, France',
      en: 'Troyes, France',
      es: 'Troyes, Francia',
      zh: '法国特鲁瓦',
      ko: '프랑스 트루아',
    },
    summary: {
      fr: 'Réception de marchandises, gestion des stocks et coordination quotidienne des opérations logistiques.',
      en: 'Goods receiving, inventory control, and daily coordination of supply and warehouse operations.',
      es: 'Recepción de mercancías, control de inventarios y coordinación operativa logística.',
      zh: '负责货物验收、仓储库存控制及日常物流运营协调。',
      ko: '물품 입고 검수, 재고 관리 및 일상 물류 운영 조율을 책임졌습니다.',
    },
  },
  {
    id: 'pp-export',
    period: {
      fr: 'Mai – Juil. 2023',
      en: 'May – July 2023',
      es: 'May. – Jul. 2023',
      zh: '2023年5月 – 7月',
      ko: '2023년 5월 – 7월',
    },
    role: {
      fr: 'Assistant Commercial',
      en: 'International Sales Assistant',
      es: 'Asistente Comercial',
      zh: '国际商务助理',
      ko: '해외 영업 어시스턴트',
    },
    company: 'PP Export B.V',
    location: {
      fr: 'Pays-Bas',
      en: 'Netherlands',
      es: 'Países Bajos',
      zh: '荷兰',
      ko: '네덜란드',
    },
    summary: {
      fr: 'Prospection commerciale internationale, coordination logistique et suivi de la relation client B2B.',
      en: 'International commercial prospecting, export logistics support, and B2B client relationship management.',
      es: 'Prospección comercial internacional, logística de exportación y relación con clientes B2B.',
      zh: '开展国际市场商务拓展、出口物流协调以及 B2B 客户关系维护。',
      ko: '해외 시장 영업 발굴, 수출 물류 지원 및 B2B 고객 관계 관리를 수행했습니다.',
    },
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: 'esce',
    period: '2025 – 2027',
    degree: {
      fr: 'Master Ingénieur d’Affaires',
      en: 'Master in Business Engineering',
      es: 'Máster en Ingeniería de Negocios',
      zh: '商业工程硕士 (Master Ingénieur d’Affaires)',
      ko: '비즈니스 엔지니어링 석사 (Master Ingénieur d’Affaires)',
    },
    institution: 'ESCE',
    location: 'Paris',
    focus: {
      fr: 'Développement stratégique commercial, négociation grands comptes.',
      en: 'Strategic business development and key account negotiation.',
      es: 'Desarrollo comercial estratégico y negociación de grandes cuentas.',
      zh: '战略商业拓展与大客户谈判。',
      ko: '전략적 비즈니스 개발 및 주요 고객사 협상.',
    },
  },
  {
    id: 'esgci',
    period: '2024 – 2025',
    degree: {
      fr: 'Bachelor Commerce International',
      en: 'Bachelor in International Business',
      es: 'Grado en Comercio Internacional',
      zh: '国际商务学士 (Bachelor Commerce International)',
      ko: '국제 비즈니스 학사 (Bachelor Commerce International)',
    },
    institution: 'ESGCI',
    location: 'Paris',
    focus: {
      fr: 'Plan d’action commercial, prospection, marketing digital et CRM.',
      en: 'Commercial action planning, prospecting, digital marketing, and CRM.',
      es: 'Plan de acción comercial, prospección, marketing digital y CRM.',
      zh: '商业行动计划、客户开发、数字营销与 CRM 管理。',
      ko: '영업 실행 계획, 잠재 고객 발굴, 디지털 마케팅 및 CRM.',
    },
  },
  {
    id: 'bts',
    period: '2022 – 2024',
    degree: {
      fr: 'BTS Commerce International',
      en: 'Higher National Diploma in International Trade',
      es: 'Técnico Superior en Comercio Internacional',
      zh: '国际贸易高级技师文凭 (BTS Commerce International)',
      ko: '국제 무역 전문학사 (BTS Commerce International)',
    },
    institution: 'Lycée Édouard Herriot',
    location: 'Troyes',
    focus: {
      fr: 'Opérations de commerce international et gestion des relations interculturelles.',
      en: 'International trade operations and cross-cultural relationship management.',
      es: 'Operaciones de comercio internacional y gestión intercultural.',
      zh: '国际贸易实务与跨文化关系管理。',
      ko: '국제 무역 실무 및 이문화 비즈니스 관계 관리.',
    },
  },
];

export const CONTENT_BY_LANG: Record<SupportedLang, LocalizedContent> = {
  fr: {
    nav: {
      assistant: 'Assistant vocal',
      experience: 'Expériences',
      education: 'Formation',
      skills: 'Compétences',
      viewCv: 'Consulter le CV',
    },
    hero: {
      kicker: 'Paris, France · Alternance Septembre 2025',
      headline: 'Mattéo Olivier, futur Ingénieur d’Affaires à l’ESCE.',
      lead: 'Candidat en alternance (3 semaines en entreprise, 1 semaine en formation) dans les domaines du commerce, du marketing ou de la gestion de projet. Dialoguez directement avec mon assistant vocal multilingue.',
      primaryCta: 'Parler à l’assistant',
      listenIntroCta: 'Écouter la présentation',
      introSpeechText:
        'Bonjour, je suis l’assistant vocal de Mattéo Olivier. Futur étudiant en Master Ingénieur d’Affaires à l’ESCE à Paris, Mattéo recherche une alternance à partir de septembre 2025 en commerce, marketing ou gestion de projet, au rythme de trois semaines en entreprise et une semaine en formation. Je réponds volontiers à toutes vos questions en français, anglais, espagnol, chinois ou coréen.',
      availabilityLine: 'Permis B · Véhiculé · Mobilité Paris & Île-de-France',
    },
    metrics: [
      { value: '2025 – 2027', label: 'Master Ingénieur d’Affaires · ESCE Paris' },
      { value: '3 sem. / 1 sem.', label: 'Rythme d’alternance dès septembre 2025' },
      { value: 'France & Pays-Bas', label: 'Expériences B2B, logistique & retail' },
      { value: '5 langues', label: 'Assistant vocal FR · EN · ES · 中文 · 한국어' },
    ],
    studio: {
      title: 'Assistant vocal de Mattéo',
      subtitle: 'Voix professionnelle masculine · Français, Anglais, Espagnol, Chinois, Coréen',
      voiceLabel: 'Timbre vocal',
      autoSpeakLabel: 'Lecture vocale auto',
      welcomeMessage:
        'Bonjour. Je suis l’assistant vocal de Mattéo Olivier. Nous pouvons discuter librement à l’oral ou par écrit de son parcours, de votre entreprise ou simuler un entretien d’alternance. De quoi souhaitez-vous parler ?',
      quickPrompts: [
        {
          label: 'Simuler un entretien',
          prompt: 'Bonjour, j’aimerais simuler un court entretien de recrutement avec toi pour un poste d’alternant en business development. Pose-moi ta première question ou présente Mattéo en lien avec ce poste.',
        },
        {
          label: 'Discuter d’un poste',
          prompt: 'Nous recherchons un alternant polyvalent entre commerce et marketing digital pour la rentrée. Comment le profil de Mattéo peut-il répondre à nos enjeux ?',
        },
        {
          label: 'Son expérience aux Pays-Bas',
          prompt: 'Parlons de son passage chez PP Export B.V aux Pays-Bas : qu’en a-t-il retiré concrètement pour du B2B ?',
        },
        {
          label: 'Présentation rapide',
          prompt: 'Présente-moi Mattéo Olivier en quelques phrases naturelles, puis demande-moi ce qui m’intéresse le plus.',
        },
      ],
      inputPlaceholder: 'Discutez avec l’assistant en français, anglais, espagnol, chinois ou coréen…',
      sendButton: 'Envoyer',
      micStart: 'Dicter',
      micStop: 'Arrêter',
      transcribing: 'Transcription audio…',
      thinking: 'Réflexion en cours…',
      synthesizing: 'Synthèse vocale…',
      listenReply: 'Écouter',
      playingLabel: 'Lecture en cours',
      pausedLabel: 'En pause',
      resetChat: 'Nouvelle discussion',
      startConversation: 'Discussion vocale',
      endConversation: 'Terminer',
      listeningFree: 'À l’écoute… Parlez librement, l’envoi est automatique après une pause.',
      speechDetected: 'Voix détectée…',
      interruptSpeak: 'Interrompre',
      sendNow: 'Envoyer maintenant',
    },
    sections: {
      experienceNumber: '01',
      experienceTitle: 'Expériences professionnelles',
      listenSection: 'Écouter',
      educationNumber: '02',
      educationTitle: 'Formation académique',
      skillsNumber: '03',
      skillsTitle: 'Compétences & langues',
      hardSkillsHeading: 'Savoir-faire commercial & outils',
      softSkillsHeading: 'Qualités professionnelles',
      languagesHeading: 'Langues de Mattéo',
      cvDocumentNumber: '04',
      cvDocumentTitle: 'Curriculum Vitae officiel',
      cvDocumentLead:
        'Consultez ou téléchargez le document original de Mattéo Olivier au format PDF.',
      openPdf: 'Aperçu du CV',
      downloadPdf: 'Télécharger le PDF',
      closeModal: 'Fermer',
    },
    skills: {
      hard: [
        'Élaboration de plans commerciaux, benchmark, marketing digital',
        'Organisation logistique, suivi des indicateurs, CRM',
        'Pack Office (Excel, Word, PowerPoint) – Avancé, Canva, Pix',
      ],
      soft: [
        'Travail en équipe et communication interpersonnelle',
        'Autonomie, esprit d’initiative et gestion du stress',
        'Sens de l’organisation et capacité d’adaptation interculturelle',
      ],
      personalLanguages: [
        { name: 'Français', detail: 'Langue maternelle' },
        { name: 'Anglais', detail: 'Avancé · 3 échanges aux États-Unis (2 semaines chacun)' },
        { name: 'Espagnol', detail: 'Compétent · Échange scolaire en Espagne (2 semaines)' },
      ],
    },
    footer: {
      contactLead: 'Contact direct',
      mobility: 'Paris, France · Permis B, Véhiculé',
    },
  },
  en: {
    nav: {
      assistant: 'Voice Assistant',
      experience: 'Experience',
      education: 'Education',
      skills: 'Skills',
      viewCv: 'View Resume',
    },
    hero: {
      kicker: 'Paris, France · Apprenticeship September 2025',
      headline: 'Mattéo Olivier, incoming Business Engineering Master at ESCE.',
      lead: 'Seeking a work-study apprenticeship starting September 2025 (3 weeks in company, 1 week at school) in Business Development, Marketing, or Project Management. Speak with my multilingual voice assistant.',
      primaryCta: 'Ask the Assistant',
      listenIntroCta: 'Listen to Introduction',
      introSpeechText:
        'Hello, I am Mattéo Olivier’s voice assistant. As an incoming Master in Business Engineering student at ESCE in Paris, Mattéo is seeking a work-study apprenticeship starting September 2025 in business, marketing, or project management on a three-week company, one-week school schedule. I can answer your questions fluently in English, French, Spanish, Mandarin Chinese, and Korean.',
      availabilityLine: 'Driver’s License (Permis B) · Own Vehicle · Paris Region',
    },
    metrics: [
      { value: '2025 – 2027', label: 'Master in Business Engineering · ESCE Paris' },
      { value: '3 wks / 1 wk', label: 'Apprenticeship rhythm from Sept. 2025' },
      { value: 'France & NL', label: 'B2B sales, logistics & retail experience' },
      { value: '5 Languages', label: 'Voice assistant FR · EN · ES · 中文 · 한국어' },
    ],
    studio: {
      title: 'Mattéo’s Voice Assistant',
      subtitle: 'Professional male voice · French, English, Spanish, Chinese, Korean',
      voiceLabel: 'Voice timbre',
      autoSpeakLabel: 'Auto voice reply',
      welcomeMessage:
        'Hello. I am Mattéo Olivier’s voice assistant. We can have an open conversation—by voice or text—about his ESCE Master track, your hiring needs, or even run a short interview simulation. What would you like to discuss?',
      quickPrompts: [
        {
          label: 'Mock interview',
          prompt: 'Hi, let’s run a short mock recruiting interview for a business development apprenticeship. Start by pitching Mattéo and asking about our role.',
        },
        {
          label: 'Discuss a role',
          prompt: 'We are looking for an apprentice splitting time between B2B prospecting and digital marketing. How would Mattéo fit in?',
        },
        {
          label: 'Netherlands B2B',
          prompt: 'Let’s talk about his internship at PP Export B.V in the Netherlands—what B2B skills did he build there?',
        },
        {
          label: 'Quick intro',
          prompt: 'Give me a natural 20-second introduction to Mattéo and ask what part of his background I want to explore.',
        },
      ],
      inputPlaceholder: 'Chat with the assistant in English, French, Spanish, Chinese, or Korean…',
      sendButton: 'Send',
      micStart: 'Speak',
      micStop: 'Stop',
      transcribing: 'Transcribing audio…',
      thinking: 'Thinking…',
      synthesizing: 'Generating speech…',
      listenReply: 'Listen',
      playingLabel: 'Playing audio',
      pausedLabel: 'Paused',
      resetChat: 'New chat',
      startConversation: 'Voice Conversation',
      endConversation: 'End Call',
      listeningFree: 'Listening… Speak naturally, your turn sends automatically on pause.',
      speechDetected: 'Voice detected…',
      interruptSpeak: 'Interrupt',
      sendNow: 'Send now',
    },
    sections: {
      experienceNumber: '01',
      experienceTitle: 'Professional Experience',
      listenSection: 'Listen',
      educationNumber: '02',
      educationTitle: 'Academic Background',
      skillsNumber: '03',
      skillsTitle: 'Skills & Languages',
      hardSkillsHeading: 'Commercial & Technical Tools',
      softSkillsHeading: 'Interpersonal Strengths',
      languagesHeading: 'Mattéo’s Languages',
      cvDocumentNumber: '04',
      cvDocumentTitle: 'Official Curriculum Vitae',
      cvDocumentLead: 'Preview or download Mattéo Olivier’s original resume in PDF format.',
      openPdf: 'Preview Resume',
      downloadPdf: 'Download PDF',
      closeModal: 'Close',
    },
    skills: {
      hard: [
        'Commercial action plans, competitive benchmarking, digital marketing',
        'Logistics organization, KPI tracking, CRM systems',
        'Microsoft Office (Excel, Word, PowerPoint) – Advanced, Canva, Pix',
      ],
      soft: [
        'Team collaboration and interpersonal communication',
        'Autonomy, initiative, and stress management',
        'Organizational rigor and cross-cultural adaptability',
      ],
      personalLanguages: [
        { name: 'French', detail: 'Native speaker' },
        { name: 'English', detail: 'Advanced · 3 exchange stays in the USA (2 weeks each)' },
        { name: 'Spanish', detail: 'Proficient · Academic exchange in Spain (2 weeks)' },
      ],
    },
    footer: {
      contactLead: 'Direct Contact',
      mobility: 'Paris, France · Driver’s License & Vehicle',
    },
  },
  es: {
    nav: {
      assistant: 'Asistente de voz',
      experience: 'Experiencia',
      education: 'Formación',
      skills: 'Competencias',
      viewCv: 'Ver el CV',
    },
    hero: {
      kicker: 'París, Francia · Alternancia Septiembre 2025',
      headline: 'Mattéo Olivier, futuro Máster en Ingeniería de Negocios en ESCE.',
      lead: 'Busco un contrato de alternancia a partir de septiembre de 2025 (3 semanas en empresa, 1 semana en formación) en comercio, marketing o gestión de proyectos. Conversa con mi asistente vocal multilingüe.',
      primaryCta: 'Hablar con el asistente',
      listenIntroCta: 'Escuchar presentación',
      introSpeechText:
        'Hola, soy el asistente de voz de Mattéo Olivier. Futuro estudiante del Máster en Ingeniería de Negocios en ESCE París, Mattéo busca una alternancia desde septiembre de 2025 en comercio, marketing o gestión de proyectos, con un ritmo de tres semanas en empresa y una semana en formación. Respondo con fluidez en español, francés, inglés, chino y coreano.',
      availabilityLine: 'Permiso de conducir B · Vehículo propio · París',
    },
    metrics: [
      { value: '2025 – 2027', label: 'Máster Ingeniería de Negocios · ESCE París' },
      { value: '3 sem. / 1 sem.', label: 'Ritmo de alternancia desde sept. 2025' },
      { value: 'Francia y PB', label: 'Experiencia B2B, logística y retail' },
      { value: '5 idiomas', label: 'Asistente vocal FR · EN · ES · 中文 · 한국어' },
    ],
    studio: {
      title: 'Asistente de voz de Mattéo',
      subtitle: 'Voz masculina profesional · Francés, Inglés, Español, Chino, Coreano',
      voiceLabel: 'Timbre vocal',
      autoSpeakLabel: 'Lectura automática',
      welcomeMessage:
        'Hola. Soy el asistente de voz de Mattéo Olivier. Podemos mantener una conversación fluida por voz o texto sobre su perfil, vuestra empresa o incluso simular una entrevista. ¿De qué te gustaría hablar?',
      quickPrompts: [
        {
          label: 'Simular entrevista',
          prompt: 'Hola, hagamos una breve entrevista simulada para un puesto en desarrollo de negocio. Presenta a Mattéo y pregúntame por nuestra vacante.',
        },
        {
          label: 'Hablar de un puesto',
          prompt: 'Buscamos a alguien en alternancia entre prospección comercial y marketing digital. ¿Cómo encajaría Mattéo?',
        },
        {
          label: 'Países Bajos B2B',
          prompt: 'Hablemos de su etapa en PP Export B.V en Países Bajos: ¿qué aportaría en un entorno B2B?',
        },
        {
          label: 'Presentación breve',
          prompt: 'Preséntame a Mattéo Olivier de forma natural y pregúntame qué aspecto quiero profundizar.',
        },
      ],
      inputPlaceholder: 'Conversa en español, francés, inglés, chino o coreano…',
      sendButton: 'Enviar',
      micStart: 'Hablar',
      micStop: 'Detener',
      transcribing: 'Transcribiendo audio…',
      thinking: 'Pensando…',
      synthesizing: 'Generando voz…',
      listenReply: 'Escuchar',
      playingLabel: 'Reproduciendo',
      pausedLabel: 'En pausa',
      resetChat: 'Nueva charla',
      startConversation: 'Conversación vocal',
      endConversation: 'Finalizar',
      listeningFree: 'Escuchando… Habla con naturalidad, se enviará tras una pausa.',
      speechDetected: 'Voz detectada…',
      interruptSpeak: 'Interrumpir',
      sendNow: 'Enviar ahora',
    },
    sections: {
      experienceNumber: '01',
      experienceTitle: 'Experiencia profesional',
      listenSection: 'Escuchar',
      educationNumber: '02',
      educationTitle: 'Formación académica',
      skillsNumber: '03',
      skillsTitle: 'Competencias e idiomas',
      hardSkillsHeading: 'Competencias comerciales y herramientas',
      softSkillsHeading: 'Fortalezas profesionales',
      languagesHeading: 'Idiomas de Mattéo',
      cvDocumentNumber: '04',
      cvDocumentTitle: 'Currículum Vitae oficial',
      cvDocumentLead: 'Consulta o descarga el currículum original de Mattéo Olivier en PDF.',
      openPdf: 'Vista previa del CV',
      downloadPdf: 'Descargar PDF',
      closeModal: 'Cerrar',
    },
    skills: {
      hard: [
        'Elaboración de planes comerciales, benchmark y marketing digital',
        'Organización logística, seguimiento de indicadores y CRM',
        'Paquete Office (Excel, Word, PowerPoint) – Avanzado, Canva, Pix',
      ],
      soft: [
        'Trabajo en equipo y comunicación interpersonal',
        'Autonomía, iniciativa y gestión del estrés',
        'Capacidad organizativa y adaptación intercultural',
      ],
      personalLanguages: [
        { name: 'Francés', detail: 'Lengua materna' },
        { name: 'Inglés', detail: 'Avanzado · 3 intercambios en EE. UU. (2 semanas cada uno)' },
        { name: 'Español', detail: 'Competente · Intercambio escolar en España (2 semanas)' },
      ],
    },
    footer: {
      contactLead: 'Contacto directo',
      mobility: 'París, Francia · Permiso B y vehículo propio',
    },
  },
  zh: {
    nav: {
      assistant: '语音助手',
      experience: '工作经历',
      education: '教育背景',
      skills: '核心技能',
      viewCv: '查看简历',
    },
    hero: {
      kicker: '法国巴黎 · 2025年9月学徒制岗位',
      headline: 'Mattéo Olivier，ESCE 商业工程硕士未来新生。',
      lead: '寻求 2025 年 9 月起在商务拓展、市场营销或项目管理领域的学徒制岗位（企业工作 3 周 / 学校课程 1 周）。欢迎与我的多语种语音助手直接交流。',
      primaryCta: '与助手对话',
      listenIntroCta: '收听语音介绍',
      introSpeechText:
        '您好，我是 Mattéo Olivier 的专业语音助手。Mattéo 即将入读巴黎 ESCE 商学院商业工程硕士项目，现正寻找 2025 年 9 月起在商务、市场营销或项目管理领域的学徒制岗位，节奏为三周企业实践与一周学校课程。我可以流利使用中文、法语、英语、西班牙语和韩语为您解答。',
      availabilityLine: '持有法国 B 类驾照 · 自备车辆 · 巴黎大区',
    },
    metrics: [
      { value: '2025 – 2027', label: '商业工程硕士 · 巴黎 ESCE' },
      { value: '3 周 / 1 周', label: '2025年9月起企业学徒节奏' },
      { value: '法国与荷兰', label: 'B2B 商务、物流与零售经验' },
      { value: '5 种语言', label: '语音助手支持中 / 法 / 英 / 西 / 韩' },
    ],
    studio: {
      title: 'Mattéo 的语音助手',
      subtitle: '专业沉稳男声 · 支持法语、英语、西班牙语、中文、韩语',
      voiceLabel: '音色选择',
      autoSpeakLabel: '自动语音播报',
      welcomeMessage:
        '您好，我是 Mattéo Olivier 的语音助手。我们可以像真人交流一样，通过语音或文字讨论他的背景、贵司的招聘需求，甚至模拟面试。您想先聊些什么？',
      quickPrompts: [
        {
          label: '模拟招聘面试',
          prompt: '你好，我们来模拟一段商务拓展学徒岗位的简短面试吧。请先介绍 Mattéo，并了解我们团队的需求。',
        },
        {
          label: '讨论岗位匹配度',
          prompt: '我们想招一位兼顾 B2B 客户拓展和数字营销的学徒，Mattéo 的经历如何匹配？',
        },
        {
          label: '荷兰实习探讨',
          prompt: '聊聊他在荷兰 PP Export B.V 实习时的 B2B 商务与物流收获吧。',
        },
        {
          label: '简短开场介绍',
          prompt: '请自然地介绍一下 Mattéo Olivier，并问问我最关注他的哪方面能力。',
        },
      ],
      inputPlaceholder: '请用中文、法语、英语、西班牙语或韩语自由交流…',
      sendButton: '发送',
      micStart: '语音发言',
      micStop: '停止',
      transcribing: '正在识别语音…',
      thinking: '正在思考…',
      synthesizing: '正在合成语音…',
      listenReply: '收听',
      playingLabel: '正在播放',
      pausedLabel: '已暂停',
      resetChat: '新对话',
      startConversation: '开启语音对话',
      endConversation: '结束对话',
      listeningFree: '正在聆听… 请自然发言，停顿后将自动发送。',
      speechDetected: '检测到人声…',
      interruptSpeak: '打断',
      sendNow: '立即发送',
    },
    sections: {
      experienceNumber: '01',
      experienceTitle: '工作与实习经历',
      listenSection: '语音朗读',
      educationNumber: '02',
      educationTitle: '教育背景',
      skillsNumber: '03',
      skillsTitle: '专业技能与语言',
      hardSkillsHeading: '商业实务与工具',
      softSkillsHeading: '职业素养',
      languagesHeading: 'Mattéo 个人语言能力',
      cvDocumentNumber: '04',
      cvDocumentTitle: '正式简历文档',
      cvDocumentLead: '在线预览或下载 Mattéo Olivier 的原始 PDF 简历。',
      openPdf: '预览简历',
      downloadPdf: '下载 PDF',
      closeModal: '关闭',
    },
    skills: {
      hard: [
        '商业计划制定、竞品对标分析与数字营销',
        '物流运营组织、关键指标跟踪与 CRM 客户管理',
        'Office 办公套件（Excel、Word、PowerPoint）高级应用，Canva，Pix',
      ],
      soft: [
        '团队协作与跨部门人际沟通能力',
        '高度自主性、主动进取精神与抗压能力',
        '严谨的组织条理性与跨文化适应力',
      ],
      personalLanguages: [
        { name: '法语', detail: '母语水平' },
        { name: '英语', detail: '流利高级 · 曾三次赴美交流（每次两周）' },
        { name: '西班牙语', detail: '熟练应用 · 曾赴西班牙学校交换学习（两周）' },
      ],
    },
    footer: {
      contactLead: '直接联系',
      mobility: '法国巴黎 · 持有 B 类驾照及自备车辆',
    },
  },
  ko: {
    nav: {
      assistant: '음성 어시스턴트',
      experience: '경력 사항',
      education: '학력 사항',
      skills: '역량 및 언어',
      viewCv: '이력서 보기',
    },
    hero: {
      kicker: '프랑스 파리 · 2025년 9월 산학협력(Alternance) 지원',
      headline: 'Mattéo Olivier, ESCE 비즈니스 엔지니어링 석사 과정.',
      lead: '2025년 9월부터 영업, 마케팅 또는 프로젝트 관리 분야의 산학협력(기업 3주 / 학교 1주) 포지션을 찾고 있습니다. 다국어 음성 어시스턴트에게 직접 질문해 보세요.',
      primaryCta: '어시스턴트와 대화하기',
      listenIntroCta: '음성 소개 듣기',
      introSpeechText:
        '안녕하세요, Mattéo Olivier의 음성 어시스턴트입니다. 파리 ESCE 비즈니스 엔지니어링 석사 진학을 앞둔 Mattéo는 2025년 9월부터 영업, 마케팅, 프로젝트 관리 분야에서 기업 3주, 학교 1주 일정의 산학협력 인턴십을 찾고 있습니다. 한국어, 프랑스어, 영어, 스페인어, 중국어로 편하게 질문해 주세요.',
      availabilityLine: '운전면허 B · 자차 보유 · 파리 및 수도권 근무 가능',
    },
    metrics: [
      { value: '2025 – 2027', label: '비즈니스 엔지니어링 석사 · ESCE 파리' },
      { value: '3주 / 1주', label: '2025년 9월 산학협력 근무 일정' },
      { value: '프랑스 & 네덜란드', label: 'B2B 영업, 물류 및 리테일 실무 경험' },
      { value: '5개 국어', label: '음성 어시스턴트 한·불·영·서·중 지원' },
    ],
    studio: {
      title: 'Mattéo 음성 어시스턴트',
      subtitle: '전문 남성 보이스 · 프랑스어, 영어, 스페인어, 중국어, 한국어',
      voiceLabel: '음성 톤',
      autoSpeakLabel: '자동 음성 재생',
      welcomeMessage:
        '안녕하세요. Mattéo Olivier의 음성 어시스턴트입니다. 단순 질문뿐 아니라 채용 니즈, 직무 적합성, 모의 면접까지 음성이나 텍스트로 자유롭게 대화할 수 있습니다. 어떤 이야기부터 나눠볼까요?',
      quickPrompts: [
        {
          label: '모의 면접 진행',
          prompt: '안녕하세요, 비즈니스 개발 산학협력 포지션을 위한 짧은 모의 면접을 진행해 봅시다. Mattéo를 먼저 소개하고 저희 포지션에 대해 물어봐 주세요.',
        },
        {
          label: '직무 적합성 논의',
          prompt: 'B2B 영업 발굴과 디지털 마케팅을 함께 맡을 인재를 찾고 있는데, Mattéo의 역량이 어떻게 맞을까요?',
        },
        {
          label: '네덜란드 경험',
          prompt: '네덜란드 PP Export B.V에서의 B2B 인턴십 경험에 대해 이야기해 봅시다.',
        },
        {
          label: '가벼운 소개',
          prompt: 'Mattéo Olivier를 자연스럽게 소개한 뒤, 제가 가장 궁금해할 만한 부분을 물어봐 주세요.',
        },
      ],
      inputPlaceholder: '한국어, 프랑스어, 영어, 스페인어 또는 중국어로 대화하세요…',
      sendButton: '전송',
      micStart: '음성 입력',
      micStop: '중지',
      transcribing: '음성 인식 중…',
      thinking: '생각 중…',
      synthesizing: '음성 생성 중…',
      listenReply: '듣기',
      playingLabel: '재생 중',
      pausedLabel: '일시정지',
      resetChat: '새 대화',
      startConversation: '음성 대화 시작',
      endConversation: '대화 종료',
      listeningFree: '듣고 있습니다… 자유롭게 말씀하시면 잠시 멈출 때 자동 전송됩니다.',
      speechDetected: '음성 감지됨…',
      interruptSpeak: '말 끊기',
      sendNow: '지금 전송',
    },
    sections: {
      experienceNumber: '01',
      experienceTitle: '경력 사항',
      listenSection: '음성 듣기',
      educationNumber: '02',
      educationTitle: '학력 사항',
      skillsNumber: '03',
      skillsTitle: '직무 역량 및 언어',
      hardSkillsHeading: '비즈니스 실무 및 툴',
      softSkillsHeading: '업무 강점',
      languagesHeading: 'Mattéo 보유 언어',
      cvDocumentNumber: '04',
      cvDocumentTitle: '공식 이력서 문서',
      cvDocumentLead: 'Mattéo Olivier의 공식 PDF 이력서를 미리 보거나 다운로드할 수 있습니다.',
      openPdf: '이력서 미리보기',
      downloadPdf: 'PDF 다운로드',
      closeModal: '닫기',
    },
    skills: {
      hard: [
        '영업 전략 수립, 벤치마킹 및 디지털 마케팅',
        '물류 운영 관리, 성과 지표 추적 및 CRM 활용',
        'MS Office (Excel, Word, PowerPoint) 고급, Canva, Pix',
      ],
      soft: [
        '팀워크 및 대인 커뮤니케이션 능력',
        '자율성, 주도적 실행력 및 스트레스 관리',
        '체계적인 조직력 및 이문화 적응력',
      ],
      personalLanguages: [
        { name: '프랑스어', detail: '모국어' },
        { name: '영어', detail: '고급 · 미국 교환 프로그램 3회 참가 (각 2주)' },
        { name: '스페인어', detail: '중상급 · 스페인 학교 교환 프로그램 (2주)' },
      ],
    },
    footer: {
      contactLead: '직접 연락처',
      mobility: '프랑스 파리 · 운전면허 B 및 자차 보유',
    },
  },
};
