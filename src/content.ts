export const person = {
  name: 'Darshan Shah',
  role: 'Solutions Engineer · Technical Implementation · AI Product Developer',
  location: 'Surat, Gujarat, India',
  email: 'darshanshah.dev@gmail.com',
  github: 'https://github.com/darshanshah1212',
  linkedin: 'https://www.linkedin.com/in/darshan-m-shah-838093458/',
  intro: 'I build AI products, from the first Python API to the screen in your hand.',
  available: true,
  availability:
    'Open to Solutions Engineering, Technical Implementation, AI Product, and Full-Stack roles (Remote Worldwide — APAC & US Overlap).',
  summary:
    'I build web and mobile products with Python, Django and React. My work spans speech and image processing, data validation and the interfaces people use to check the results.',
}
export const services = [
  ['AI integrations', 'Turn voice notes, images and receipts into data you can check.'],
  ['Workflow automation', 'Connect APIs and turn daily reports into live dashboards.'],
  ['Web & mobile apps', 'Build websites and Android apps with live updates.'],
]
export const stack = [
  ['Interface', 'Show the result for review.', 'React · TypeScript · React Native · Expo'],
  ['Application & API', 'Route the request through the API.', 'Python · Django · Django REST Framework'],
  [
    'Intelligence',
    'Interpret and verify the input.',
    'Gemini · Whisper · Structured extraction · Output validation',
  ],
  ['Data', 'Store and retrieve the result.', 'PostgreSQL · SQL · Django ORM'],
]
// Group related tools by the work a visitor can hire me to do.
export const toolkit = [
  {
    name: 'Web & Android',
    icon: 'mobile',
    tools: ['React', 'TypeScript', 'React Native', 'Expo'],
    extra: ['JavaScript', 'Tailwind CSS', 'HTML', 'CSS'],
    description: 'I build web and Android screens that share one API.',
  },
  {
    name: 'Backend & APIs',
    icon: 'code',
    tools: ['Python', 'Django', 'Django REST Framework'],
    extra: ['Django Channels', 'WebSockets'],
    description: 'I connect apps to other services and deliver live updates.',
  },
  {
    name: 'AI & automation',
    icon: 'mic',
    tools: ['Whisper', 'Gemini', 'Groq API', 'OpenRouter'],
    extra: ['Qwen', 'OCR', 'Structured extraction', 'Output validation'],
    description: 'I turn speech and images into records people can verify.',
  },
  {
    name: 'Data & reporting',
    icon: 'chart',
    tools: ['PostgreSQL', 'SQL', 'Django ORM', 'SQLite'],
    extra: ['Data pipelines', 'Query optimization', 'Web scraping'],
    description: 'I bring separate data feeds together in one dashboard.',
  },
] as const

export const workflow = [
  {
    name: 'Map the decision',
    description: 'I sketch the screen around the choice a person needs to make.',
    example: 'I sketch a choice for the missing AM or PM.',
    tools: ['User flow', 'Wireframe'],
  },
  {
    name: 'Build one feature',
    description: 'I connect a working screen to the API and review the changes in Git.',
    example: 'I make the API flag an incomplete time.',
    tools: ['Cursor', 'Claude Code', 'Git'],
  },
  {
    name: 'Test the edge cases',
    description: 'I check what the API returns for missing, invalid and complete inputs.',
    example: 'I test missing, invalid and complete times.',
    tools: ['Postman', 'Django'],
  },
  {
    name: 'Ship and verify',
    description: 'I deploy the web app and API, then check the flow on a phone and desktop.',
    example: 'I check the same feature on web and mobile.',
    tools: ['GitHub', 'Vercel', 'Render'],
  },
] as const

export const timeline = [
  [
    '2022–2025',
    'Bachelor of Computer Applications',
    'Veer Narmad South Gujarat University',
    'Surat, Gujarat, India',
  ],
  ['March 2025', 'Foundations of User Experience (UX) Design', 'Google', ''],
  [
    'August–November 2025',
    'Python/Django Intern',
    'Vasundhara Infotech',
    'Built an expense tracker with CSV export and a Django and AJAX toolkit for email testing and file conversion.',
  ],
  [
    'December 2025–April 2026',
    'Python Developer',
    'Vasundhara Infotech',
    'Built APIs for wearable health data and client applications in education, transportation and vehicle resale.',
  ],
  [
    'February 2026–Present',
    'Founder & Lead Developer',
    'Independent product, alongside my employment',
    'Launched web and Android clients with a shared API and offline synchronization.',
  ],
  [
    'April 2026–Present',
    'AI Product Developer',
    'Vasundhara Solutions Lab LLP',
    'Built reporting pipelines and dashboards that help publishers compare costs and earnings.',
  ],
  [
    '2025',
    'First place with my team',
    'Vasundhara Infotech Hackathon',
    'I contributed to interface design, documentation and presentation.',
  ],
]

export const sections = [
  'Overview',
  'The problem',
  'My contribution',
  'How it works',
  'Technical architecture',
  'Engineering challenges',
  'Solutions and decisions',
  'Interactive demo',
  'Outcome',
]
export function projectLinkIcon(label: string) {
  if (label === 'Google Play') return 'play'
  if (label === 'Get the app') return 'mobile'
  return 'globe'
}

export const projects = [
  {
    slug: 'traxpend',
    action: { icon: 'split', label: 'Try a split', target: '#part-0' } as const,
    teaser:
      'Gemini OCR + Whisper voice with validation fallback, offline sync with idempotent request IDs, and 18 → 3 SQL query optimization.',
    cta: 'Explore Traxpend',
    status: 'Live · 81 registered accounts (73% active) · 911+ expense records',
    metrics: [
      ['81 accounts (73% active)', 'Registered production users'],
      ['911+ expense records', 'Logged across web & Android'],
      ['18 → 3 SQL queries', 'Household summary query optimization'],
      ['Gemini OCR + Whisper', 'Voice & receipt capture with validation fallback'],
      ['Idempotent request IDs', 'Conflict-safe offline sync'],
    ] as const,
    previewSteps: [
      ['Voice note', 'Dinner, six hundred rupees.', 'mic'],
      ['Split bill', 'Three shares of ₹300, ₹200 and ₹100.', 'split'],
      ['Sync', 'The shared expense is synced to the web.', 'sync'],
    ] as const,
    title: 'Traxpend',
    hook: 'How do you turn a voice note into a shared expense?',
    role: timeline[4][1],
    date: timeline[4][0],
    links: [
      ['Open website', 'https://www.traxpend.com/'],
      ['Get the app', 'https://www.traxpend.com/download'],
      [
        'Google Play',
        'https://play.google.com/store/apps/details?id=com.traxpend.app&referrer=utm_source%3Dtraxpend_website%26utm_medium%3Dwebsite%26utm_campaign%3Ddownload_page_hero',
      ],
    ],
    overview:
      'I founded Traxpend and launched it on the web and Android, serving 81 registered accounts (73% active) and 911+ expense records. People use it to track personal budgets, split shared bills and settle balances by typing, scanning receipts with Gemini OCR, or logging expenses by voice with Whisper.',
    problem:
      'A bill can be split unevenly, repaid in stages and entered from a phone with no connection. A wrong payer or duplicate entry changes everyone’s balance.',
    contribution:
      'I built both clients, the shared API, AI capture with validation fallback, offline sync with idempotent request IDs, and the 18 → 3 SQL query optimization. I used React and TypeScript on the web and React Native with Expo on Android.',
    steps: [
      'Whisper transcribes a voice note and a language model extracts the amount, date, payer and category as structured data with a validation fallback.',
      'For receipts, Gemini OCR reads the merchant and total. If validation flags an uncertainty or the scan fails, a secondary vision model runs through Groq and manual entry is always available.',
      'Before saving, the payer and category are checked against that household’s records. The settlement calculation accounts for unequal shares and partial repayments.',
    ],
    architecture:
      'Both clients use a Django REST API backed by PostgreSQL, where optimizing household summary endpoints cut database queries from 18 down to 3 (18 → 3 SQL query optimization). The AI budget assistant answers from monthly household totals calculated by category and member via the Django ORM. On Android, subscriptions are verified through the Google Play Developer API before unlocking paid features.',
    challenge:
      'Speech can mix languages, numerals and relative dates. Separately, losing connectivity after sending a save leaves the device unsure whether it succeeded.',
    decision:
      'I paired Gemini OCR + Whisper voice with validation fallback, including a parser for Hindi and Gujarati numerals and relative dates like “yesterday.” Offline saves reuse idempotent request IDs on every retry, while version checks flag conflicting edits if the server record changed.',
    outcome:
      'Live in production with 81 registered accounts (73% active) and 911+ expense records across web and Android, backed by an 18 → 3 SQL query optimization, Gemini OCR + Whisper voice with validation fallback, and offline sync with idempotent request IDs.',
  },
  {
    slug: 'revenue-sensor',
    action: { icon: 'chart', label: 'Try the simulator', target: '#part-0' } as const,
    teaser:
      '10 external APIs integrated, 50 currencies with daily historical FX rates, and 8 automated anomaly checks per sync.',
    cta: 'Inside Revenue Sensor',
    status: 'SaaS · Vasundhara Solutions Lab LLP',
    metrics: [
      ['10 external APIs', 'Ad spend & monetization feeds integrated'],
      ['50 currencies', 'Daily historical FX rates retained'],
      ['8 anomaly checks / sync', 'Automated data integrity verification'],
    ] as const,
    previewSteps: [
      ['Missing', 'Revenue is missing. Return on ₹1,200 of spend is unavailable.', 'missing'],
      ['₹900', 'Return on ad spend is 0.75 times.', 'loss'],
      ['₹1,500', 'Return on ad spend is 1.25 times.', 'gain'],
    ] as const,
    title: 'Revenue Sensor',
    hook: 'Did the ads lose money, or is the revenue report late?',
    role: 'AI Product Developer',
    date: 'May 2026–Present',
    links: [['Website', 'https://revenuesensor.com/']],
    overview:
      'Revenue Sensor is a SaaS product in the Scale Sensor suite at Vasundhara Solutions Lab LLP. In May 2026 I began building its reporting workflow—integrating 10 external APIs, 50 currencies with daily historical FX rates, and 8 automated anomaly checks per sync for publishers, marketers and finance teams.',
    problem:
      'Ad platforms and app stores report at different times. Treating a late earnings feed as zero can make a profitable campaign look like a loss.',
    contribution:
      'I built the reporting system end to end: 10 external API integrations, multi-currency FX normalization across 50 currencies, 8 automated anomaly checks per sync, daily profit pipelines, dashboards and a budget simulator.',
    steps: [
      'Ingest spend and earnings from 10 external APIs across ad networks and app stores including Google Ads, Meta Ads, TikTok Ads, Apple Search Ads, Google Play, App Store Connect and AdMob.',
      'Align reporting periods across time zones and convert across 50 currencies using stored daily historical FX rates.',
      'Run 8 automated anomaly checks per sync to flag missing or inconsistent feeds before matching spend and earnings by app, country and date.',
    ],
    architecture:
      'Ten external platform APIs feed the reporting backend directly, running 8 automated anomaly checks on every sync alongside a daily historical FX rate store covering 50 currencies so publishers can compare results across markets without adding an SDK.',
    challenge:
      'Midnight falls at different times in different markets. Recalculating older figures at today’s exchange rate would also change historical profit.',
    decision:
      'I aligned reporting windows, retained daily historical FX rates across 50 currencies, and enforced 8 automated anomaly checks per sync. A missing feed leaves the return unavailable; a confirmed zero with positive spend produces a real 0× return.',
    outcome:
      'Shipped to production with 10 external APIs integrated, 50 currencies using daily historical FX rates, and 8 automated anomaly checks per sync so teams spot reporting gaps immediately.',
  },
  {
    slug: 'interview-portal',
    action: { icon: 'exam', label: 'Try the dashboard', target: '#part-7' } as const,
    teaser: 'Watch scores arrive live.',
    cta: 'Explore the portal',
    status: '',
    previewSteps: [
      ['Start', 'The Python assessment begins.', 'start'],
      ['Functions', 'Five answers submitted. Four correct.', 'code'],
      ['Results', 'Nine out of ten correct. One tab switch flagged for review.', 'exam'],
    ] as const,
    title: 'Interview Portal',
    hook: 'How can a recruiter review a timed assessment as results arrive?',
    role: 'Developer',
    date: 'August–September 2025',
    links: [],
    overview: 'A timed assessment portal with a candidate flow and a recruiter dashboard.',
    problem:
      'Candidates need the right questions for their technology stack. Recruiters need to check results during an assessment without repeatedly reloading the page.',
    contribution:
      'I built candidate registration, stack selection, topic-based questions, access checks and the recruiter’s results view.',
    steps: [
      'Register and select a technology stack.',
      'Use a valid access key to enter a timed assessment organized by topic.',
      'Review incoming scores and tab-switch flags in the dashboard.',
    ],
    architecture:
      'Django manages assessments and queries scores from SQLite through the ORM. JavaScript uses AJAX to refresh the results in place.',
    challenge:
      'Access control, time limits and activity signals have different meanings. A tab switch alone cannot explain why someone left an assessment.',
    decision:
      'I restricted entry with access keys and surfaced tab switches as flags for review. The dashboard can update independently of the candidate’s question view.',
    outcome:
      'Candidates can complete timed topic assessments while recruiters review incoming scores without a page reload.',
  },
  {
    slug: 'messaging',
    action: { icon: 'chat', label: 'Trace a message', target: '#part-7' } as const,
    teaser: 'Follow a message across devices.',
    cta: 'Explore the chat app',
    status: '',
    previewSteps: [
      ['Compose', 'Draft message, “Ready to review?”', 'compose'],
      ['Send', 'The message leaves the sender’s browser.', 'send'],
      ['Receive', 'The message appears in the team chat.', 'inbox'],
    ] as const,
    title: 'Real-Time Messaging Application',
    hook: 'How do two people see the same conversation update instantly?',
    role: 'Developer',
    date: 'September–October 2025',
    links: [],
    overview:
      'A browser messaging application for private conversations and group chats with live presence indicators.',
    problem:
      'A conversation becomes difficult to follow if people have to refresh for every reply or guess who is online.',
    contribution:
      'I implemented private and group messaging with Django Channels and WebSockets and added live presence to the interface.',
    steps: [
      'The sender submits a message in the browser.',
      'A WebSocket carries it to Django Channels, which routes it to the conversation.',
      'Connected browsers receive the event and display the message.',
    ],
    architecture:
      'HTML and CSS provide the conversation view. JavaScript handles socket events and updates the page as messages arrive.',
    challenge:
      'A private exchange and a group conversation need different audiences. Online status also changes independently of what people write.',
    decision:
      'I used persistent WebSocket connections for message delivery and separate presence indicators so people can see who is online without sending a message.',
    outcome:
      'The application supports live one-to-one and group conversations with visible online status.',
  },
]
