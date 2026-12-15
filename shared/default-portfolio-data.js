export const BOOTSTRAPPED_ADMIN_EMAIL = 'rahadahmedemon11@gmail.com';

export const ACTIVITY_ITEM_TYPES = [
  'Design Sample',
  'Event / Camp',
  'Course / Training',
  'Achievement / Award',
];

export const COLLECTION_BY_SEGMENT = {
  settings: 'site_settings',
  hero: 'hero_content',
  about: 'about_content',
  contact: 'contact_content',
  experienceLocations: 'experience_locations',
  organizations: 'organizations',
  orgActivities: 'org_activities',
  experiences: 'experiences',
  skills: 'skill_categories',
  projects: 'projects',
  education: 'education',
  languages: 'languages',
  interests: 'interests',
  socialLinks: 'social_links',
};

export const COLLECTION_SEGMENTS = [
  'experienceLocations',
  'organizations',
  'orgActivities',
  'skills',
  'projects',
  'education',
  'languages',
  'interests',
  'socialLinks',
];

export const SINGLETON_SEGMENTS = new Set(['settings', 'hero', 'about', 'contact']);

export const SOCIAL_LINK_PRESETS = [
  { platform: 'GitHub', icon: 'fab fa-github', placeholder: 'https://github.com/username' },
  { platform: 'LinkedIn', icon: 'fab fa-linkedin-in', placeholder: 'https://linkedin.com/in/username' },
  { platform: 'Facebook', icon: 'fab fa-facebook-f', placeholder: 'https://facebook.com/username' },
  { platform: 'Instagram', icon: 'fab fa-instagram', placeholder: 'https://instagram.com/username' },
  { platform: 'X / Twitter', icon: 'fab fa-twitter', placeholder: 'https://x.com/username' },
  { platform: 'YouTube', icon: 'fab fa-youtube', placeholder: 'https://youtube.com/@channel' },
  { platform: 'Discord', icon: 'fab fa-discord', placeholder: 'https://discord.com/users/id' },
  { platform: 'Telegram', icon: 'fab fa-telegram-plane', placeholder: 'https://t.me/username' },
  { platform: 'WhatsApp', icon: 'fab fa-whatsapp', placeholder: 'https://wa.me/8801826090928' },
  { platform: 'Website', icon: 'fas fa-globe', placeholder: 'https://example.com' },
];

export const SEGMENTS_META = [
  { key: 'overview', label: 'Overview', group: 'Workspace', kind: 'overview', icon: 'fa-solid fa-table-cells-large' },
  { key: 'settings', label: 'Site & Visibility', group: 'Global', kind: 'singleton', icon: 'fa-solid fa-sliders', visibilityKey: null },
  { key: 'hero', label: 'Hero Section', group: 'Sections', kind: 'singleton', icon: 'fa-solid fa-wand-magic-sparkles', visibilityKey: 'showHero' },
  { key: 'about', label: 'About Summary', group: 'Sections', kind: 'singleton', icon: 'fa-solid fa-user', visibilityKey: 'showAbout' },
  { key: 'organizations', label: 'Experience & Orgs', group: 'Collections', kind: 'experience-hub', icon: 'fa-solid fa-building-columns', visibilityKey: 'showExperience' },
  { key: 'skills', label: 'Skills Categories', group: 'Collections', kind: 'collection', icon: 'fa-solid fa-layer-group', visibilityKey: 'showSkills' },
  { key: 'projects', label: 'Selected Projects', group: 'Collections', kind: 'collection', icon: 'fa-solid fa-folder-open', visibilityKey: 'showProjects' },
  { key: 'education', label: 'Education', group: 'Collections', kind: 'collection', icon: 'fa-solid fa-graduation-cap', visibilityKey: 'showEducation' },
  { key: 'languages', label: 'Languages', group: 'Collections', kind: 'collection', icon: 'fa-solid fa-language', visibilityKey: 'showLanguages' },
  { key: 'interests', label: 'Interests', group: 'Collections', kind: 'collection', icon: 'fa-solid fa-compass', visibilityKey: 'showInterests' },
  { key: 'socialLinks', label: 'Social Links', group: 'Collections', kind: 'collection', icon: 'fa-solid fa-share-nodes', visibilityKey: 'showSocialLinks' },
  { key: 'contact', label: 'Contact & Details', group: 'Sections', kind: 'singleton', icon: 'fa-solid fa-address-card', visibilityKey: 'showContact' },
];

export const DEFAULT_PORTFOLIO_DATA = {
  settings: {
    siteTitle: 'Rahad Ahmed Emon | CSE Undergraduate | Student Leader & Project Coordinator',
    logoUrl: '/assets/aistudio/logo_9fd1404d.png',
    cvPdfUrl: '/assets/aistudio/Rahad_Ahmed_Emon_Refined_CV_615e769a.pdf',
    footerCopyright: '© 2026 Rahad Ahmed Emon • Sylhet, Bangladesh',
    footerSubtitle: 'CSE Undergraduate • Student Leader • Project Coordination',
    showHero: true,
    showAbout: true,
    showExperience: true,
    showSkills: true,
    showProjects: true,
    showEducation: true,
    showLanguages: true,
    showInterests: true,
    showContact: true,
    showSocialLinks: true,
    showTerminalLink: true,
    isActive: true,
  },
  hero: {
    greeting: 'Hi there! 👋',
    headline: "I'm Rahad Ahmed Emon.",
    description:
      'CSE Undergraduate at Metropolitan University, Sylhet (CGPA 3.72*), Student Leader & Project Coordinator. I combine C, C++, Java, and modern web & AI tools to lead campus tech operations, coordinate large events, and ship practical software.',
    photoUrl: '/assets/aistudio/image_29c9d50c.png',
    photoBadge: 'CSE & Student Leader',
    ctaText: 'Get in Touch!',
    cvLabel: 'View my CV',
    techBadges: [
      { icon: 'fas fa-code', label: 'C / C++' },
      { icon: 'fab fa-java', label: 'Java' },
      { icon: 'fab fa-react', label: 'React' },
      { icon: 'fab fa-node-js', label: 'Node.js' },
      { icon: 'fas fa-fire', label: 'Firebase' },
      { icon: 'fas fa-database', label: 'MySQL' },
      { icon: 'fas fa-shield-alt', label: 'AI Security' },
      { icon: 'fas fa-tasks', label: 'Project Ops' },
    ],
    isActive: true,
  },
  about: {
    sectionTitle: 'ABOUT',
    paragraphs: [
      'Computer Science and Engineering undergraduate at Metropolitan University, Sylhet with hands-on experience in student-club technology operations, event coordination, digital content creation, and collaborative software projects.',
      'Combines a foundation in C, C++, and Java with practical web & AI project building (React, Node.js, Firebase, MySQL, WebGL) alongside productivity tools, project coordination, and clear communication.',
      'Deeply interested in cybersecurity, product management, teaching & mentoring, and technology-driven problem solving.',
    ],
    isActive: true,
  },
  contact: {
    sectionTitle: 'GET IN TOUCH',
    subtitle: 'Open to collaborations, tech operations, cybersecurity & product opportunities',
    email: 'rahadahmedemon11@gmail.com',
    phone: '01826090928',
    cvButtonLabel: 'Download CV (PDF)',
    locationNote: 'Pirerbazar, Boteshwar, Sylhet, Bangladesh • Professional references available upon request.',
    isActive: true,
  },
  experienceLocations: [
    {
      id: 'loc-mu',
      name: 'Metropolitan University',
      slug: 'metropolitan-university',
      subtitle: 'Bateshwar Campus, Sylhet',
      order: 1,
      isActive: true,
    },
    {
      id: 'loc-sylhet',
      name: 'Sylhet',
      slug: 'sylhet',
      subtitle: 'Sylhet City & Online Tournaments',
      order: 2,
      isActive: true,
    },
    {
      id: 'loc-lalabazar',
      name: 'Lalabazar',
      slug: 'lalabazar',
      subtitle: 'Lalabazar Community, Sylhet',
      order: 3,
      isActive: true,
    },
  ],
  organizations: [
    {
      id: 'org-mudc',
      locationId: 'loc-mu',
      name: 'Metropolitan University Debating Club',
      slug: 'mu-debating-club',
      logo: 'fas fa-comments',
      currentRole: 'Office Secretary & IT Secretary',
      startDate: 'Jan 2025',
      endDate: '',
      isCurrentlyActive: true,
      summary:
        "Leading the club's digital platforms, event promotional design systems, and technical operations for inter-departmental and online parliamentary debates.",
      responsibilities: [
        'Direct official social media identity, visual announcement templates, and Meta Business Suite campaigns.',
        'Coordinate technical logistics, digital registration forms, and online tournament operations.',
        'Manage administrative records, member communications, and executive committee workflows as Office Secretary.',
        'Mentor junior media volunteers on Canva layout consistency and campaign turnaround.',
      ],
      roleTimeline: [
        {
          roleTitle: 'Office Secretary',
          startDate: 'Oct 2026',
          endDate: 'Present',
          description:
            'Overseeing official correspondence, member records, event scheduling, and cross-team coordination across the executive board.',
        },
        {
          roleTitle: 'IT Secretary',
          startDate: 'Jan 2025',
          endDate: 'Oct 2026',
          description:
            'Managed digital platforms, promotional graphics, online tournament rooms, and technical support for club events.',
        },
      ],
      impactMetrics: [
        { label: 'Design Assets', value: '50+' },
        { label: 'Debate Events', value: '12+' },
        { label: 'Digital Channels', value: '4' },
        { label: 'Active Tenure', value: '2+ Yrs' },
      ],
      order: 1,
      isActive: true,
    },
    {
      id: 'org-bncc',
      locationId: 'loc-mu',
      name: 'Bangladesh National Cadet Corps (BNCC)',
      slug: 'bncc-platoon',
      logo: 'fas fa-shield-halved',
      currentRole: 'Cadet Corporal',
      startDate: 'Jan 2025',
      endDate: '',
      isCurrentlyActive: true,
      summary:
        'Serving in the Metropolitan University BNCC Platoon with progressive leadership promotions while building the official cadet verification and notice web portal.',
      responsibilities: [
        'Lead squad drills, parade formations, and discipline standards for university cadet cohorts.',
        'Coordinate platoon schedules, attendance tracking, and battalion camp logistics.',
        'Built and maintain the Metropolitan University BNCC Platoon Web Portal with cadet verification and rank directories.',
      ],
      roleTimeline: [
        {
          roleTitle: 'Cadet Corporal',
          startDate: 'May 2026',
          endDate: 'Present',
          description:
            'Leading squad training, mentoring junior cadets, and supporting platoon-level parade and campus ceremonial operations.',
        },
        {
          roleTitle: 'Lance Corporal',
          startDate: 'Jan 2026',
          endDate: 'May 2026',
          description:
            'Assisted senior NCOs with drill instruction, attendance discipline, and camp preparation.',
        },
        {
          roleTitle: 'Cadet',
          startDate: 'Jan 2025',
          endDate: 'Feb 2026',
          description:
            'Completed foundational military drill, teamwork, and civic leadership training.',
        },
      ],
      impactMetrics: [
        { label: 'Rank Promotions', value: '3' },
        { label: 'Portal Modules', value: '6+' },
        { label: 'Drills & Parades', value: '20+' },
        { label: 'Squads Led', value: '4' },
      ],
      order: 2,
      isActive: true,
    },
    {
      id: 'org-murc',
      locationId: 'loc-mu',
      name: 'Metropolitan University Robotics Club',
      slug: 'mu-robotics-club',
      logo: 'fas fa-robot',
      currentRole: 'Joint Organising Secretary',
      startDate: 'Nov 2026',
      endDate: '',
      isCurrentlyActive: true,
      summary:
        'Organizing hands-on robotics workshops, hardware prototyping labs, and campus tech competitions across engineering student teams.',
      responsibilities: [
        'Plan workshop curricula, venue logistics, and equipment checklists for microcontroller and rover sessions.',
        'Coordinate cross-department volunteer teams during campus robotics showcases and competitions.',
        'Support newcomer onboarding and peer mentoring in basic electronics and embedded prototyping.',
      ],
      roleTimeline: [
        {
          roleTitle: 'Joint Organising Secretary',
          startDate: 'Nov 2026',
          endDate: 'Present',
          description:
            'Coordinating club workshops, event logistics, and student team readiness for hardware showcases.',
        },
      ],
      impactMetrics: [
        { label: 'Workshops Led', value: '6+' },
        { label: 'Student Teams', value: '15+' },
        { label: 'Hardware Kits', value: '10+' },
      ],
      order: 3,
      isActive: true,
    },
    {
      id: 'org-mucc',
      locationId: 'loc-mu',
      name: 'Metropolitan University Cultural Club',
      slug: 'mu-cultural-club',
      logo: 'fas fa-masks-theater',
      currentRole: 'Assistant IT Secretary',
      startDate: 'Jan 2025',
      endDate: 'Aug 2026',
      isCurrentlyActive: false,
      summary:
        'Supported digital platform operations, festival visual branding, and multimedia stage promotion across campus cultural programs.',
      responsibilities: [
        'Designed event banners, performer spotlight cards, and countdown graphics for cultural festivals.',
        'Edited short-form recap reels in CapCut and managed digital event promotion schedules.',
        'Assisted stage AV and online audience engagement during live campus performances.',
      ],
      roleTimeline: [
        {
          roleTitle: 'Assistant IT Secretary',
          startDate: 'Jan 2025',
          endDate: 'Aug 2026',
          description:
            'Supported digital platform management, creative campaign materials, and technical operations for cultural showcases.',
        },
      ],
      impactMetrics: [
        { label: 'Event Banners', value: '25+' },
        { label: 'Stage Campaigns', value: '8+' },
        { label: 'Social Reach', value: '10K+' },
      ],
      order: 4,
      isActive: true,
    },
    {
      id: 'org-mugas',
      locationId: 'loc-mu',
      name: 'MU Geography & Astronomical Society',
      slug: 'mu-geo-astro-society',
      logo: 'fas fa-globe',
      currentRole: 'Student Coordinator',
      startDate: 'Jan 2024',
      endDate: 'Aug 2026',
      isCurrentlyActive: false,
      summary:
        'Progressed from Executive Member to Student Coordinator, organizing academic seminars, observation sessions, and member communication.',
      responsibilities: [
        'Coordinated academic seminars, stargazing evenings, and faculty-student session schedules.',
        'Maintained active communication channels and event notices across society members.',
        'Drafted structured event plans and feedback summaries using Notion and Google Workspace.',
      ],
      roleTimeline: [
        {
          roleTitle: 'Student Coordinator',
          startDate: 'Jan 2025',
          endDate: 'Aug 2026',
          description:
            'Led event coordination, speaker scheduling, and member communication for society programs.',
        },
        {
          roleTitle: 'Executive Member',
          startDate: 'Jan 2024',
          endDate: 'Dec 2024',
          description:
            'Supported seminar operations, student outreach, and event logistics.',
        },
      ],
      impactMetrics: [
        { label: 'Academic Events', value: '8+' },
        { label: 'Member Network', value: '120+' },
        { label: 'Active Tenure', value: '2.5 Yrs' },
      ],
      order: 5,
      isActive: true,
    },
    {
      id: 'org-esports',
      locationId: 'loc-sylhet',
      name: 'A Battle Crew & EW eSports',
      slug: 'battle-crew-ew-esports',
      logo: 'fas fa-gamepad',
      currentRole: 'Competitive Esports Player',
      startDate: '2020',
      endDate: '2025',
      isCurrentlyActive: false,
      summary:
        'Competed across regional online gaming tournaments, sharpening tactical decision-making, high-pressure comms, and roster coordination.',
      responsibilities: [
        'Competed in multi-stage regional online brackets with structured scrimmage schedules.',
        'Coordinated match communications, opponent analysis, and team strategy reviews on Discord.',
        'Supported roster scheduling and tournament registration across two competitive lineups.',
      ],
      roleTimeline: [
        {
          roleTitle: 'Competitive Player — EW eSports',
          startDate: '2024',
          endDate: '2025',
          description:
            'Competed in online regional tournaments with structured team coordination and strategic review sessions.',
        },
        {
          roleTitle: 'Competitive Player — A Battle Crew',
          startDate: '2020',
          endDate: '2022',
          description:
            'Built foundational team communication, match discipline, and tournament bracket experience.',
        },
      ],
      impactMetrics: [
        { label: 'Tournaments', value: '18+' },
        { label: 'Competitive Rosters', value: '2' },
        { label: 'Active Seasons', value: '4' },
      ],
      order: 6,
      isActive: true,
    },
  ],
  orgActivities: [
    {
      id: 'act-mudc-poster',
      organizationId: 'org-mudc',
      title: 'Inter-Departmental Parliamentary Debate Championship Poster',
      itemType: 'Design Sample',
      date: 'Oct 2025',
      description:
        'High-contrast vertical Swiss-grid championship poster designed for campus notice boards and Instagram Stories to drive team registrations.',
      images: [
        {
          url: '/src/assets/images/mudc_debate_poster_1797291963201.jpg',
          caption: 'Vertical 3:4 championship key visual and schedule grid',
        },
      ],
      toolsAndSkills: ['Canva', 'Typography', 'Print & Social Layout', 'Event Branding'],
      liveLink: '',
      isFeatured: true,
      order: 1,
      isActive: true,
    },
    {
      id: 'act-mudc-social',
      organizationId: 'org-mudc',
      title: 'Tech & Communication Workshop Square Announcement Series',
      itemType: 'Design Sample',
      date: 'Sep 2025',
      description:
        'Modular 1:1 social announcement template system built for fast turnaround speaker announcements, registration reminders, and schedule updates.',
      images: [
        {
          url: '/src/assets/images/mudc_social_square_1797291968807.jpg',
          caption: 'Square 1:1 feed graphic for student workshop promotion',
        },
      ],
      toolsAndSkills: ['Canva', 'Social Media Design', 'Meta Business Suite', 'Visual Hierarchy'],
      liveLink: '',
      isFeatured: true,
      order: 2,
      isActive: true,
    },
    {
      id: 'act-mudc-banner',
      organizationId: 'org-mudc',
      title: 'Gala & Debate Night Wide Stage Backdrop',
      itemType: 'Design Sample',
      date: 'Aug 2025',
      description:
        'Widescreen 16:9 digital header and Facebook cover banner system adapted cleanly across desktop covers and auditorium projection screens.',
      images: [
        {
          url: '/src/assets/images/mucc_cultural_banner_1797291965020.jpg',
          caption: 'Wide 16:9 event header layout without awkward cropping',
        },
      ],
      toolsAndSkills: ['Canva', 'Banner Design', 'Stage Visuals'],
      liveLink: '',
      isFeatured: false,
      order: 3,
      isActive: true,
    },
    {
      id: 'act-mudc-debate-2025',
      organizationId: 'org-mudc',
      title: 'MUDC Inter-Departmental Parliamentary Debate Competition 2025',
      itemType: 'Event / Camp',
      date: '2025',
      description:
        'Supported IT coordination, digital promotion, registration tracking, and real-time room scheduling across the flagship inter-departmental debate competition.',
      images: [
        {
          url: '/src/assets/images/mudc_debate_poster_1797291963201.jpg',
          caption: 'Official competition key visual used across digital channels',
        },
      ],
      toolsAndSkills: ['Event Operations', 'IT Coordination', 'Digital Campaigns', 'Notion'],
      liveLink: '',
      isFeatured: true,
      order: 4,
      isActive: true,
    },
    {
      id: 'act-mudc-online-intra',
      organizationId: 'org-mudc',
      title: 'MUDC Online Intra — Digital Operations Lead',
      itemType: 'Achievement / Award',
      date: '2025',
      description:
        'Delivered smooth online match hosting, Discord room moderation, and live visual updates for the club-wide online intra tournament.',
      images: [],
      toolsAndSkills: ['Discord Operations', 'Project Coordination', 'Digital Engagement'],
      liveLink: '',
      isFeatured: false,
      order: 5,
      isActive: true,
    },
    {
      id: 'act-bncc-parade',
      organizationId: 'org-bncc',
      title: 'Campus Platoon Drill & Formation Camp',
      itemType: 'Event / Camp',
      date: 'May 2026',
      description:
        'Led structured morning parade drills, uniform inspections, and squad synchronization exercises at the Metropolitan University campus ground.',
      images: [
        {
          url: '/src/assets/images/bncc_parade_camp_1797291963012.jpg',
          caption: 'Platoon formation and morning parade inspection on campus',
        },
      ],
      toolsAndSkills: ['Platoon Leadership', 'Drill Instruction', 'Discipline', 'Teamwork'],
      liveLink: '',
      isFeatured: true,
      order: 1,
      isActive: true,
    },
    {
      id: 'act-bncc-portal-ui',
      organizationId: 'org-bncc',
      title: 'BNCC Platoon Portal — Visual & Notice Graphics',
      itemType: 'Design Sample',
      date: 'Apr 2026',
      description:
        'Designed notice cards, digital verification badge layouts, and event announcements integrated with the official Metropolitan University BNCC Platoon Web Portal.',
      images: [
        {
          url: '/src/assets/images/mudc_social_square_1797291968807.jpg',
          caption: 'Digital notice and cadet portal announcement layout',
        },
      ],
      toolsAndSkills: ['React', 'Tailwind CSS', 'Firebase', 'Canva'],
      liveLink: '',
      isFeatured: true,
      order: 2,
      isActive: true,
    },
    {
      id: 'act-bncc-corporal',
      organizationId: 'org-bncc',
      title: 'Promotion to Cadet Corporal',
      itemType: 'Achievement / Award',
      date: 'May 2026',
      description:
        'Promoted from Cadet to Lance Corporal and subsequently to Cadet Corporal in recognition of consistent discipline, drill leadership, and technical contribution.',
      images: [],
      toolsAndSkills: ['Leadership', 'Squad Command', 'Accountability'],
      liveLink: '',
      isFeatured: false,
      order: 3,
      isActive: true,
    },
    {
      id: 'act-murc-workshop',
      organizationId: 'org-murc',
      title: 'Autonomous Rover & Microcontroller Lab Session',
      itemType: 'Event / Camp',
      date: 'Nov 2026',
      description:
        'Coordinated lab logistics, component distribution, and team mentoring for undergraduate students assembling wheeled sensor-guided robots.',
      images: [
        {
          url: '/src/assets/images/murc_robotics_workshop_1797291964693.jpg',
          caption: 'Student engineering teams testing microcontroller rover builds',
        },
      ],
      toolsAndSkills: ['Workshop Logistics', 'Hardware Lab Ops', 'Team Coordination'],
      liveLink: '',
      isFeatured: true,
      order: 1,
      isActive: true,
    },
    {
      id: 'act-murc-training',
      organizationId: 'org-murc',
      title: 'Basic Electronics & 555 Timer Sensor Prototyping',
      itemType: 'Course / Training',
      date: '2025',
      description:
        'Hands-on circuit prototyping training covering breadboard debugging, capacitive touch sensing with 555 Timer ICs, and documentation.',
      images: [],
      toolsAndSkills: ['555 Timer IC', 'Basic Electronics', 'Peer Mentoring'],
      liveLink: '',
      isFeatured: false,
      order: 2,
      isActive: true,
    },
    {
      id: 'act-mucc-festival',
      organizationId: 'org-mucc',
      title: 'University Cultural Festival Night Campaign Banners',
      itemType: 'Design Sample',
      date: 'Feb 2026',
      description:
        'Created the primary widescreen festival banner, performer announcement cards, and promotional reels for campus cultural night.',
      images: [
        {
          url: '/src/assets/images/mucc_cultural_banner_1797291965020.jpg',
          caption: 'Main 16:9 stage banner and social campaign header',
        },
      ],
      toolsAndSkills: ['Canva', 'CapCut', 'Event Promotion', 'Social Media'],
      liveLink: '',
      isFeatured: true,
      order: 1,
      isActive: true,
    },
    {
      id: 'act-mugas-seminar',
      organizationId: 'org-mugas',
      title: 'Campus Astronomy & Geography Seminar Series',
      itemType: 'Event / Camp',
      date: '2025',
      description:
        'Coordinated student attendance, speaker schedules, and society announcements for multi-session academic talks.',
      images: [],
      toolsAndSkills: ['Event Coordination', 'Google Workspace', 'Communication'],
      liveLink: '',
      isFeatured: true,
      order: 1,
      isActive: true,
    },
    {
      id: 'act-esports-bracket',
      organizationId: 'org-esports',
      title: 'Regional Online Tournament Campaigns',
      itemType: 'Achievement / Award',
      date: '2024 – 2025',
      description:
        'Competed across organized regional online brackets with A Battle Crew and EW eSports, managing scrim schedules and tactical reviews.',
      images: [],
      toolsAndSkills: ['Strategic Thinking', 'Team Communication', 'Discord', 'Roster Ops'],
      liveLink: '',
      isFeatured: true,
      order: 1,
      isActive: true,
    },
  ],
  experiences: [
    {
      id: 'exp-bncc',
      role: 'Cadet Corporal',
      organization: 'Bangladesh National Cadet Corps (BNCC)',
      period: 'May 2026 - Present • Lance Corporal (Jan - May 2026) • Cadet (Jan 2025 - Feb 2026)',
      description: 'Build discipline, leadership, teamwork, and responsibility through structured cadet training and platoon coordination.',
      location: 'Metropolitan University, Bateshwar, Sylhet',
      mapCity: 'Metropolitan Univ.',
      order: 1,
      isActive: true,
    },
    {
      id: 'exp-mudc',
      role: 'Office Secretary & IT Secretary',
      organization: 'Metropolitan University Debating Club',
      period: 'Office Secretary (Oct 2026 - Present) • IT Secretary (Jan 2025 - Oct 2026)',
      description: "Manage the club's digital platforms, online event promotions, and technical operations; create digital communication materials and support online engagement for club activities.",
      location: 'Metropolitan University, Sylhet',
      mapCity: 'Metropolitan Univ.',
      order: 2,
      isActive: true,
    },
    {
      id: 'exp-murc',
      role: 'Joint Organising Secretary',
      organization: 'Metropolitan University Robotics Club',
      period: 'Nov 2026 - Present',
      description: 'Coordinate robotics club workshops, events, and organizational logistics across student teams.',
      location: 'Metropolitan University, Sylhet',
      mapCity: 'Metropolitan Univ.',
      order: 3,
      isActive: true,
    },
    {
      id: 'exp-mucc',
      role: 'Assistant IT Secretary',
      organization: 'Metropolitan University Cultural Club',
      period: 'Jan 2025 - Aug 2026',
      description: 'Supported digital platform management, event promotion, and technical operations; designed digital materials and assisted with online communication.',
      location: 'Metropolitan University, Sylhet',
      mapCity: 'Metropolitan Univ.',
      order: 4,
      isActive: true,
    },
    {
      id: 'exp-mugas',
      role: 'Student Coordinator & Executive Member',
      organization: 'MU Geography & Astronomical Society',
      period: 'Student Coordinator (Jan 2025 - Aug 2026) • Executive Member (2024 - 2025)',
      description: 'Coordinated academic events and maintained communication among society members.',
      location: 'Metropolitan University, Sylhet',
      mapCity: 'Metropolitan Univ.',
      order: 5,
      isActive: true,
    },
    {
      id: 'exp-esports',
      role: 'Esports Player',
      organization: 'A Battle Crew & EW eSports',
      period: '2020 - 2022 • 2024 - 2025',
      description: 'Participated in online gaming tournaments, developing strategic thinking, teamwork, and team-management skills.',
      location: 'Sylhet, Bangladesh (Online Tournaments)',
      mapCity: 'Sylhet City',
      order: 6,
      isActive: true,
    },
  ],
  skills: [
    {
      id: 'skill-programming',
      title: 'Programming',
      icon: 'fas fa-code',
      skills: ['C', 'C++', 'Java'],
      order: 1,
      isActive: true,
    },
    {
      id: 'skill-web',
      title: 'Web & Databases',
      icon: 'fab fa-react',
      skills: ['React', 'Node.js', 'Express', 'Tailwind CSS', 'Firebase / Firestore', 'MySQL', 'WebGL Shaders'],
      order: 2,
      isActive: true,
    },
    {
      id: 'skill-dev',
      title: 'Dev & Collaboration',
      icon: 'fas fa-code-branch',
      skills: ['Git', 'GitHub', 'Jira', 'Discord'],
      order: 3,
      isActive: true,
    },
    {
      id: 'skill-productivity',
      title: 'Productivity',
      icon: 'fas fa-briefcase',
      skills: ['Google Workspace', 'MS Word', 'Excel', 'PowerPoint', 'Notion'],
      order: 4,
      isActive: true,
    },
    {
      id: 'skill-design',
      title: 'Design & Media',
      icon: 'fas fa-palette',
      skills: ['Canva (Logos & Banners)', 'Social Post Design', 'CapCut (Video Editing)'],
      order: 5,
      isActive: true,
    },
    {
      id: 'skill-ai',
      title: 'AI & Prompting',
      icon: 'fas fa-robot',
      skills: ['ChatGPT', 'Gemini', 'Claude', 'DeepSeek', 'Prompt Engineering'],
      order: 6,
      isActive: true,
    },
    {
      id: 'skill-digital',
      title: 'Digital & Analytics',
      icon: 'fas fa-chart-line',
      skills: ['Meta Business Suite', 'Facebook', 'Instagram', 'LinkedIn', 'Google Analytics', 'Online Teaching Tools'],
      order: 7,
      isActive: true,
    },
    {
      id: 'skill-core',
      title: 'Core Competencies',
      icon: 'fas fa-user-check',
      skills: [
        'Analytical Thinking',
        'Project & Event Coordination',
        'Leadership & Peer Mentoring',
        'Communication & Negotiation',
        'Workflow Improvement',
        'Visual Communication',
      ],
      order: 8,
      isActive: true,
    },
  ],
  projects: [
    {
      id: 'proj-bncc-portal',
      title: 'Metropolitan University BNCC Platoon Web Portal',
      category: 'Web Portal',
      description: 'Built and refined the official platoon portal featuring cadet verification, rank-sorted directories, live notice tickers, and blog/story publishing.',
      tags: ['React', 'Tailwind CSS', 'Firebase / Firestore'],
      url: '',
      order: 1,
      isActive: true,
    },
    {
      id: 'proj-covergenius',
      title: 'CoverGenius',
      category: 'Full-Stack',
      description: 'Built and published a full-stack automated assignment cover page generator streamlining formatting for university students.',
      tags: ['React', 'Node.js', 'Express', 'MySQL'],
      url: '',
      order: 2,
      isActive: true,
    },
    {
      id: 'proj-bormo',
      title: 'Bôrmo – AI Security Middleware & LLM Gateway',
      category: 'AI Security',
      description: 'Project concept and development focused on adding a dedicated security layer between applications and large language model APIs.',
      tags: ['Cybersecurity', 'LLM Gateway', 'Middleware'],
      url: '',
      order: 3,
      isActive: true,
    },
    {
      id: 'proj-3d-tree',
      title: 'Interactive Seasonal 3D Tree Engine',
      category: '3D / WebGL',
      description: 'Co-developed and presented an interactive 3D web application featuring seasonal transitions powered by custom WebGL shaders.',
      tags: ['React', 'Tailwind CSS', 'Custom WebGL Shaders'],
      url: '',
      order: 4,
      isActive: true,
    },
    {
      id: 'proj-viral-hook',
      title: 'Viral Hook Generator Research Agent',
      category: 'AI Agent',
      description: 'Built an AI research agent for generating viral content hooks by combining local and paid LLM APIs.',
      tags: ['AI Research Agent', 'Local & Paid APIs', 'Prompt Engineering'],
      url: '',
      order: 5,
      isActive: true,
    },
    {
      id: 'proj-event-ops',
      title: 'University Event Project Coordination',
      category: 'Operations',
      description: 'Supported IT and project coordination for MUDC Online Intra, MUEEEBC ElectroVerse, HUSTLA online clothing brand, and the MUDC Inter-Departmental Parliamentary Debate Competition 2025.',
      tags: ['Event Ops', 'IT Coordination', 'Digital Campaigns'],
      url: '',
      order: 6,
      isActive: true,
    },
    {
      id: 'proj-bus-tracking',
      title: 'Bus Tracking Solution',
      category: 'Exploration',
      description: 'Explored a practical tracking solution for monitoring university buses in real time to assist campus commuters.',
      tags: ['Campus Tech', 'System Design'],
      url: '',
      order: 7,
      isActive: true,
    },
    {
      id: 'proj-555-sensor',
      title: '555 Timer Touch Sensor',
      category: 'Electronics',
      description: 'Built a capacitive/touch-activated switching circuit around the 555 Timer IC as a Basic Electronics hardware project.',
      tags: ['555 Timer IC', 'Basic Electronics'],
      url: '',
      order: 8,
      isActive: true,
    },
    {
      id: 'proj-notion',
      title: 'Notion Productivity & Classroom Workspaces',
      category: 'Workflow',
      description: 'Designed structured Notion workspaces for personal productivity, academic planning, and classroom management.',
      tags: ['Notion', 'Classroom Management'],
      url: '',
      order: 9,
      isActive: true,
    },
    {
      id: 'proj-cover-auto',
      title: 'Assignment Cover Page Automation',
      category: 'Automation',
      description: 'Developed an automated workflow for generating standardized university assignment cover pages quickly and consistently.',
      tags: ['Automation', 'Productivity'],
      url: '',
      order: 10,
      isActive: true,
    },
  ],
  education: [
    {
      id: 'edu-bsc',
      degree: 'B.Sc. in Computer Science & Engineering',
      institution: 'Metropolitan University, Sylhet',
      details: 'Semester 3.2 • CGPA: 3.72*',
      year: 'Expected 2027',
      location: 'Sylhet, Bangladesh',
      order: 1,
      isActive: true,
    },
    {
      id: 'edu-hsc',
      degree: 'Higher Secondary Certificate (HSC)',
      institution: 'Starlight College, Sylhet',
      details: 'GPA: 5.00',
      year: '2022',
      location: 'Sylhet, Bangladesh',
      order: 2,
      isActive: true,
    },
    {
      id: 'edu-ssc',
      degree: 'Secondary School Certificate (SSC)',
      institution: 'Lalabazar Kindergarten School, Sylhet',
      details: 'GPA: 4.22',
      year: '2020',
      location: 'Sylhet, Bangladesh',
      order: 3,
      isActive: true,
    },
  ],
  languages: [
    { id: 'lang-bangla', name: 'Bangla', proficiency: 'Native', order: 1, isActive: true },
    { id: 'lang-english', name: 'English', proficiency: 'Strong reading & writing; conversational', order: 2, isActive: true },
    { id: 'lang-hindi', name: 'Hindi', proficiency: 'Fluent spoken communication', order: 3, isActive: true },
    { id: 'lang-nepali', name: 'Nepali', proficiency: 'Basic communication', order: 4, isActive: true },
  ],
  interests: [
    { id: 'int-cyber', label: 'Cybersecurity', icon: 'fas fa-shield-alt', order: 1, isActive: true },
    { id: 'int-pm', label: 'Product Management', icon: 'fas fa-project-diagram', order: 2, isActive: true },
    { id: 'int-teaching', label: 'Teaching & Mentoring', icon: 'fas fa-chalkboard-teacher', order: 3, isActive: true },
    { id: 'int-calisthenics', label: 'Calisthenics', icon: 'fas fa-dumbbell', order: 4, isActive: true },
    { id: 'int-gaming', label: 'Gaming', icon: 'fas fa-gamepad', order: 5, isActive: true },
    { id: 'int-community', label: 'Community Service', icon: 'fas fa-hands-helping', order: 6, isActive: true },
  ],
  socialLinks: [],
};

export function isBootstrappedAdminEmail(email, emailVerified) {
  return (
    emailVerified === true &&
    typeof email === 'string' &&
    email.trim().toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL
  );
}

export function slugify(input, maxLen = 80) {
  const cleaned = String(input ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen)
    .replace(/-+$/g, '');
  return cleaned;
}

export function generateSafeDocumentId(prefix = 'item') {
  const cleanPrefix = String(prefix).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'item';
  const rand = Math.random().toString(36).slice(2, 8);
  return `${cleanPrefix}-${Date.now().toString(36)}-${rand}`;
}

export function formatOrganizationDateRange(org) {
  if (!org) return '';
  const start = String(org.startDate || '').trim();
  if (org.isCurrentlyActive) {
    return start ? `${start} – Present` : 'Present';
  }
  const end = String(org.endDate || '').trim();
  if (start && end) return `${start} – ${end}`;
  return start || end || '';
}

export function sortOrgActivities(activities = []) {
  return [...activities].sort((a, b) => {
    const featDiff = Number(Boolean(b?.isFeatured)) - Number(Boolean(a?.isFeatured));
    if (featDiff !== 0) return featDiff;
    const orderDiff = (Number(a?.order) || 0) - (Number(b?.order) || 0);
    if (orderDiff !== 0) return orderDiff;
    return String(a?.id || '').localeCompare(String(b?.id || ''));
  });
}

export function groupOrgActivitiesByTab(activities = []) {
  const sorted = sortOrgActivities(activities);
  return {
    workSamples: sorted.filter((item) => item?.itemType === 'Design Sample'),
    eventsAndMore: sorted.filter((item) => item?.itemType !== 'Design Sample'),
  };
}

export function getOrganizationsByLocation(organizations = [], locationId = 'all') {
  const sorted = [...organizations].sort((a, b) => {
    const orderDiff = (Number(a?.order) || 0) - (Number(b?.order) || 0);
    if (orderDiff !== 0) return orderDiff;
    return String(a?.id || '').localeCompare(String(b?.id || ''));
  });
  if (!locationId || locationId === 'all') return sorted;
  return sorted.filter((org) => org?.locationId === locationId);
}

function cleanString(val, maxLen) {
  return String(val ?? '').trim().slice(0, maxLen);
}

function cleanOrder(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(10000, Math.round(n));
}

function cleanStringList(input, maxItems, maxItemLen = 240, splitOnComma = true) {
  const arr = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? input.split(splitOnComma ? /[,\n]/ : /\n/)
      : [];
  return arr
    .map((item) => cleanString(item, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function cleanBadgeList(input, maxItems = 12) {
  if (!Array.isArray(input)) return [];
  return input
    .map((b) => ({
      icon: cleanString(b?.icon || 'fas fa-code', 60) || 'fas fa-code',
      label: cleanString(b?.label, 60),
    }))
    .filter((b) => b.label.length > 0)
    .slice(0, maxItems);
}

function cleanRoleTimeline(input, maxItems = 12) {
  if (!Array.isArray(input)) return [];
  return input
    .map((entry) => ({
      roleTitle: cleanString(entry?.roleTitle, 120),
      startDate: cleanString(entry?.startDate, 60),
      endDate: cleanString(entry?.endDate, 60),
      description: cleanString(entry?.description, 400),
    }))
    .filter((entry) => entry.roleTitle.length > 0 && entry.startDate.length > 0)
    .slice(0, maxItems);
}

function cleanImpactMetrics(input, maxItems = 4) {
  if (!Array.isArray(input)) return [];
  return input
    .map((m) => ({
      label: cleanString(m?.label, 60),
      value: cleanString(m?.value, 40),
    }))
    .filter((m) => m.label.length > 0 && m.value.length > 0)
    .slice(0, maxItems);
}

function cleanImageList(input, maxItems = 8) {
  if (!Array.isArray(input)) return [];
  return input
    .map((img) => {
      const url = cleanString(img?.url, 500);
      const caption = cleanString(img?.caption, 200);
      return { url, caption };
    })
    .filter((img) => img.url.length > 0 && (/^https?:\/\//i.test(img.url) || img.url.startsWith('/')))
    .slice(0, maxItems);
}

export function validateSegmentPayload(segmentKey, raw) {
  const errors = [];
  const src = raw && typeof raw === 'object' ? raw : {};

  if (segmentKey === 'settings') {
    const data = {
      siteTitle: cleanString(src.siteTitle, 140),
      logoUrl: cleanString(src.logoUrl, 500),
      cvPdfUrl: cleanString(src.cvPdfUrl, 500),
      footerCopyright: cleanString(src.footerCopyright, 160),
      footerSubtitle: cleanString(src.footerSubtitle, 160),
      showHero: Boolean(src.showHero),
      showAbout: Boolean(src.showAbout),
      showExperience: Boolean(src.showExperience),
      showSkills: Boolean(src.showSkills),
      showProjects: Boolean(src.showProjects),
      showEducation: Boolean(src.showEducation),
      showLanguages: Boolean(src.showLanguages),
      showInterests: Boolean(src.showInterests),
      showContact: Boolean(src.showContact),
      showSocialLinks: src.showSocialLinks !== false,
      showTerminalLink: Boolean(src.showTerminalLink),
      isActive: src.isActive !== false,
    };
    if (!data.siteTitle) errors.push('Site title is required.');
    if (!data.logoUrl) errors.push('Logo URL is required.');
    if (!data.cvPdfUrl) errors.push('CV PDF URL is required.');
    if (!data.footerCopyright) errors.push('Footer copyright is required.');
    if (!data.footerSubtitle) errors.push('Footer subtitle is required.');
    return { valid: errors.length === 0, errors, data };
  }

  if (segmentKey === 'hero') {
    const data = {
      greeting: cleanString(src.greeting, 80),
      headline: cleanString(src.headline, 120),
      description: cleanString(src.description, 600),
      photoUrl: cleanString(src.photoUrl, 500),
      photoBadge: cleanString(src.photoBadge, 80),
      ctaText: cleanString(src.ctaText, 60),
      cvLabel: cleanString(src.cvLabel, 60),
      techBadges: cleanBadgeList(src.techBadges, 12),
      isActive: src.isActive !== false,
    };
    if (!data.greeting) errors.push('Greeting is required.');
    if (!data.headline) errors.push('Headline is required.');
    if (!data.description) errors.push('Hero description is required.');
    if (!data.photoUrl) errors.push('Portrait photo URL is required.');
    if (!data.photoBadge) errors.push('Photo badge label is required.');
    if (!data.ctaText) errors.push('Primary button text is required.');
    if (!data.cvLabel) errors.push('CV label is required.');
    return { valid: errors.length === 0, errors, data };
  }

  if (segmentKey === 'about') {
    const paragraphs = Array.isArray(src.paragraphs)
      ? src.paragraphs.map((p) => cleanString(p, 800)).filter(Boolean).slice(0, 6)
      : cleanString(src.paragraphs, 4800)
          .split(/\n{2,}/)
          .map((p) => cleanString(p, 800))
          .filter(Boolean)
          .slice(0, 6);
    const data = {
      sectionTitle: cleanString(src.sectionTitle, 80),
      paragraphs,
      isActive: src.isActive !== false,
    };
    if (!data.sectionTitle) errors.push('Section title is required.');
    if (data.paragraphs.length === 0) errors.push('At least one summary paragraph is required.');
    return { valid: errors.length === 0, errors, data };
  }

  if (segmentKey === 'contact') {
    const data = {
      sectionTitle: cleanString(src.sectionTitle, 80),
      subtitle: cleanString(src.subtitle, 240),
      email: cleanString(src.email, 160),
      phone: cleanString(src.phone, 40),
      cvButtonLabel: cleanString(src.cvButtonLabel, 80),
      locationNote: cleanString(src.locationNote, 300),
      isActive: src.isActive !== false,
    };
    if (!data.sectionTitle) errors.push('Section title is required.');
    if (!data.subtitle) errors.push('Subtitle is required.');
    if (data.email.length < 3 || !data.email.includes('@')) errors.push('Valid contact email is required.');
    if (data.phone.length < 3) errors.push('Phone number is required.');
    if (!data.cvButtonLabel) errors.push('CV button label is required.');
    if (!data.locationNote) errors.push('Location note is required.');
    return { valid: errors.length === 0, errors, data };
  }

  if (segmentKey === 'experienceLocations') {
    const name = cleanString(src.name, 80);
    const slug = slugify(src.slug || name, 80);
    const data = {
      name,
      slug,
      subtitle: cleanString(src.subtitle, 160),
      order: cleanOrder(src.order),
      isActive: src.isActive !== false,
    };
    if (!data.name) errors.push('Location name is required.');
    if (!data.slug || !/^[a-z0-9-]+$/.test(data.slug)) errors.push('Location slug must use lowercase letters, numbers, and hyphens.');
    return { valid: errors.length === 0, errors, data };
  }

  if (segmentKey === 'organizations') {
    const name = cleanString(src.name, 140);
    const slug = slugify(src.slug || name, 100);
    const isCurrentlyActive = Boolean(src.isCurrentlyActive);
    const data = {
      locationId: cleanString(src.locationId, 128),
      name,
      slug,
      logo: cleanString(src.logo || 'fas fa-building', 500) || 'fas fa-building',
      currentRole: cleanString(src.currentRole, 140),
      startDate: cleanString(src.startDate, 60),
      endDate: isCurrentlyActive ? '' : cleanString(src.endDate, 60),
      isCurrentlyActive,
      summary: cleanString(src.summary, 600),
      responsibilities: cleanStringList(src.responsibilities, 12, 240, false),
      roleTimeline: cleanRoleTimeline(src.roleTimeline, 12),
      impactMetrics: cleanImpactMetrics(src.impactMetrics, 4),
      order: cleanOrder(src.order),
      isActive: src.isActive !== false,
    };
    if (!data.locationId || !/^[a-zA-Z0-9_-]+$/.test(data.locationId)) {
      errors.push('Please select a valid Place / Location.');
    }
    if (!data.name) errors.push('Organization name is required.');
    if (!data.slug || !/^[a-z0-9-]+$/.test(data.slug)) {
      errors.push('URL slug must contain lowercase letters, numbers, or hyphens.');
    }
    if (!data.currentRole) errors.push('Current or primary role is required.');
    if (!data.startDate) errors.push('Start date is required.');
    if (!isCurrentlyActive && !data.endDate) {
      errors.push('End date is required when organization is not currently active.');
    }
    if (!data.summary) errors.push('Organization summary is required.');
    return { valid: errors.length === 0, errors, data };
  }

  if (segmentKey === 'orgActivities') {
    const rawType = cleanString(src.itemType, 40);
    const validTypes = new Set(ACTIVITY_ITEM_TYPES);
    const rawImages = Array.isArray(src.images) ? src.images : [];
    const badImage = rawImages.find(
      (img) => img?.url && !/^https?:\/\//i.test(String(img.url).trim()) && !String(img.url).trim().startsWith('/')
    );
    const data = {
      organizationId: cleanString(src.organizationId, 128),
      title: cleanString(src.title, 140),
      itemType: validTypes.has(rawType) ? rawType : '',
      date: cleanString(src.date, 60),
      description: cleanString(src.description, 800),
      images: cleanImageList(rawImages, 8),
      toolsAndSkills: cleanStringList(src.toolsAndSkills, 15, 60, true),
      liveLink: cleanString(src.liveLink || '', 500),
      isFeatured: Boolean(src.isFeatured),
      order: cleanOrder(src.order),
      isActive: src.isActive !== false,
    };
    if (!data.organizationId || !/^[a-zA-Z0-9_-]+$/.test(data.organizationId)) {
      errors.push('Parent organization is required.');
    }
    if (!data.title) errors.push('Item title is required.');
    if (!data.itemType) errors.push('Valid item type is required.');
    if (!data.date) errors.push('Date is required.');
    if (!data.description) errors.push('Description is required.');
    if (badImage) errors.push('Image URLs must start with https://, http://, or /.');
    if (data.liveLink && !/^https?:\/\//i.test(data.liveLink) && !data.liveLink.startsWith('/')) {
      errors.push('Live proof URL must start with https://, http://, or /.');
    }
    return { valid: errors.length === 0, errors, data };
  }

  if (segmentKey === 'experiences') {
    const data = {
      role: cleanString(src.role, 140),
      organization: cleanString(src.organization, 140),
      period: cleanString(src.period, 140),
      description: cleanString(src.description, 600),
      location: cleanString(src.location, 140),
      mapCity: cleanString(src.mapCity || 'Metropolitan Univ.', 80),
      order: cleanOrder(src.order),
      isActive: src.isActive !== false,
    };
    if (!data.role) errors.push('Role title is required.');
    if (!data.organization) errors.push('Organization name is required.');
    if (!data.period) errors.push('Date period is required.');
    if (!data.description) errors.push('Description is required.');
    if (!data.location) errors.push('Location is required.');
    return { valid: errors.length === 0, errors, data };
  }

  if (segmentKey === 'skills') {
    const data = {
      title: cleanString(src.title, 100),
      icon: cleanString(src.icon || 'fas fa-code', 60) || 'fas fa-code',
      skills: cleanStringList(src.skills, 20, 120),
      order: cleanOrder(src.order),
      isActive: src.isActive !== false,
    };
    if (!data.title) errors.push('Category title is required.');
    if (data.skills.length === 0) errors.push('Enter at least one skill.');
    return { valid: errors.length === 0, errors, data };
  }

  if (segmentKey === 'projects') {
    const data = {
      title: cleanString(src.title, 140),
      category: cleanString(src.category, 60),
      description: cleanString(src.description, 600),
      tags: cleanStringList(src.tags, 12, 60),
      url: cleanString(src.url || '', 500),
      order: cleanOrder(src.order),
      isActive: src.isActive !== false,
    };
    if (!data.title) errors.push('Project title is required.');
    if (!data.category) errors.push('Category is required.');
    if (!data.description) errors.push('Project description is required.');
    if (data.url && !/^https?:\/\//i.test(data.url) && !data.url.startsWith('/')) {
      errors.push('Project URL must start with https://, http://, or /.');
    }
    return { valid: errors.length === 0, errors, data };
  }

  if (segmentKey === 'education') {
    const data = {
      degree: cleanString(src.degree, 140),
      institution: cleanString(src.institution, 140),
      details: cleanString(src.details, 160),
      year: cleanString(src.year, 40),
      location: cleanString(src.location, 120),
      order: cleanOrder(src.order),
      isActive: src.isActive !== false,
    };
    if (!data.degree) errors.push('Degree or certificate name is required.');
    if (!data.institution) errors.push('Institution is required.');
    if (!data.details) errors.push('GPA or progress details are required.');
    if (!data.year) errors.push('Year is required.');
    if (!data.location) errors.push('Location is required.');
    return { valid: errors.length === 0, errors, data };
  }

  if (segmentKey === 'languages') {
    const data = {
      name: cleanString(src.name, 60),
      proficiency: cleanString(src.proficiency, 120),
      order: cleanOrder(src.order),
      isActive: src.isActive !== false,
    };
    if (!data.name) errors.push('Language name is required.');
    if (!data.proficiency) errors.push('Proficiency description is required.');
    return { valid: errors.length === 0, errors, data };
  }

  if (segmentKey === 'interests') {
    const data = {
      label: cleanString(src.label, 80),
      icon: cleanString(src.icon || 'fas fa-star', 60) || 'fas fa-star',
      order: cleanOrder(src.order),
      isActive: src.isActive !== false,
    };
    if (!data.label) errors.push('Interest label is required.');
    return { valid: errors.length === 0, errors, data };
  }

  if (segmentKey === 'socialLinks') {
    const allowedPlacements = new Set(['all', 'hero-footer', 'contact']);
    const rawPlacement = cleanString(src.placement || 'all', 30);
    const data = {
      platform: cleanString(src.platform, 60),
      label: cleanString(src.label || src.platform, 80),
      url: cleanString(src.url, 500),
      icon: cleanString(src.icon || 'fas fa-link', 60) || 'fas fa-link',
      placement: allowedPlacements.has(rawPlacement) ? rawPlacement : 'all',
      order: cleanOrder(src.order),
      isActive: src.isActive !== false,
    };
    if (!data.platform) errors.push('Platform name is required.');
    if (!data.label) errors.push('Display label is required.');
    if (!data.url) {
      errors.push('Profile URL is required.');
    } else if (!/^(https?:\/\/|mailto:|tel:)/i.test(data.url)) {
      errors.push('Social link URL must start with https://, http://, mailto:, or tel:.');
    }
    return { valid: errors.length === 0, errors, data };
  }

  return { valid: false, errors: [`Unknown segment: ${segmentKey}`], data: {} };
}

export function hydrateAdminCollections(remoteCollections = {}) {
  const hydrated = {};
  const unsyncedCollections = [];

  for (const key of COLLECTION_SEGMENTS) {
    const remoteRows = Array.isArray(remoteCollections[key]) ? remoteCollections[key] : [];
    if (remoteRows.length > 0) {
      hydrated[key] = remoteRows;
    } else {
      const builtInDefaults = Array.isArray(DEFAULT_PORTFOLIO_DATA[key]) ? DEFAULT_PORTFOLIO_DATA[key] : [];
      if (builtInDefaults.length > 0) {
        hydrated[key] = builtInDefaults.map((item) => ({ ...item, _builtIn: true }));
        unsyncedCollections.push(key);
      } else {
        hydrated[key] = [];
      }
    }
  }

  return { hydrated, unsyncedCollections };
}

export function filterAndPaginateItems(items, options = {}) {
  const { query = '', status = 'all', page = 1, pageSize = 8 } = options;
  const q = String(query).trim().toLowerCase();

  const sorted = [...(items || [])].sort((a, b) => {
    const orderDiff = (Number(a.order) || 0) - (Number(b.order) || 0);
    if (orderDiff !== 0) return orderDiff;
    return String(a.id || '').localeCompare(String(b.id || ''));
  });

  const filtered = sorted.filter((item) => {
    if (status === 'active' && !item.isActive) return false;
    if (status === 'hidden' && item.isActive) return false;
    if (!q) return true;
    const searchable = Object.values(item)
      .flatMap((v) => (Array.isArray(v) ? v : [v]))
      .filter((v) => typeof v === 'string' || typeof v === 'number')
      .join(' ')
      .toLowerCase();
    return searchable.includes(q);
  });

  const safeSize = Math.max(1, Number(pageSize) || 8);
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const currentPage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const startIndex = (currentPage - 1) * safeSize;
  const pageItems = filtered.slice(startIndex, startIndex + safeSize);

  return {
    items: pageItems,
    totalItems,
    totalPages,
    currentPage,
    startIndex: totalItems === 0 ? 0 : startIndex + 1,
    endIndex: Math.min(startIndex + safeSize, totalItems),
  };
}

const OVERVIEW_SEGMENT_LABELS = {
  experienceLocations: { label: 'Experience Places', visibilityKey: 'showExperience', routeKey: 'organizations' },
  organizations: { label: 'Organizations', visibilityKey: 'showExperience', routeKey: 'organizations' },
  orgActivities: { label: 'Org Works & Activities', visibilityKey: 'showExperience', routeKey: 'organizations' },
};

export function computeOverviewStats(state) {
  const segments = COLLECTION_SEGMENTS.map((key) => {
    const list = Array.isArray(state?.[key]) ? state[key] : [];
    const active = list.filter((x) => x.isActive !== false).length;
    const hidden = list.length - active;
    const meta = SEGMENTS_META.find((m) => m.key === key);
    const override = OVERVIEW_SEGMENT_LABELS[key];
    const visKey = override?.visibilityKey ?? meta?.visibilityKey ?? null;
    const sectionVisible = visKey ? state?.settings?.[visKey] !== false : true;
    const isBuiltIn = list.length > 0 && list.every((x) => x._builtIn === true);
    return {
      key,
      routeKey: override?.routeKey || key,
      label: override?.label || meta?.label || key,
      total: list.length,
      active,
      hidden,
      sectionVisible,
      isBuiltIn,
    };
  });

  const totalEntries = segments.reduce((sum, s) => sum + s.total, 0);
  const activeEntries = segments.reduce((sum, s) => sum + s.active, 0);
  const hiddenEntries = segments.reduce((sum, s) => sum + s.hidden, 0);

  const visibilityFlags = [
    'showHero',
    'showAbout',
    'showExperience',
    'showSkills',
    'showProjects',
    'showEducation',
    'showLanguages',
    'showInterests',
    'showSocialLinks',
    'showContact',
  ];
  const visibleSections = visibilityFlags.filter((k) => state?.settings?.[k] !== false).length;

  return {
    totalEntries,
    activeEntries,
    hiddenEntries,
    visibleSections,
    totalSections: visibilityFlags.length,
    segments,
  };
}
