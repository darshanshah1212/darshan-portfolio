import { person, projects, services, toolkit } from '../content'
import { previews } from './score'

const email = ['Email Darshan', 'mailto:' + person.email]
const linkedin = ['Connect on LinkedIn', person.linkedin]
const github = ['Open GitHub', person.github]
const work = ['Explore projects', '/?work=0']
const tools = ['See the full toolkit', '/quick/#toolkit']
const processLink = ['Walk through one feature', '/?chapter=workflow']
const quick = ['View quick profile', '/quick/']
const link = (i: number) => ['Explore ' + projects[i].title, '/work/' + projects[i].slug + '/']
function asGuide(copy: string) {
  return copy
    .replace(/\bI’m\b/g, 'Darshan is')
    .replace(/\bI\b/g, 'Darshan')
    .replace(/\bmy\b/g, 'his')
}
const chapters: [number, string][] = [
  [0, 'Hi! I’m Darshan’s guide.'],
  [4, 'He builds AI apps in Surat.'],
  [12, 'Tap a service to see it in action.'],
  [17, 'He automates repetitive work.'],
  [20.5, 'One API, web and mobile.'],
  [25, 'Watch a voice note turn into data.'],
  [31, 'The scan adds a room.'],
  [37, 'Would you assume AM or PM?'],
  [43, 'Tap a row to explore the tools.'],
  [47.25, 'Whisper turns speech into text.'],
  [49, 'SQL brings the data together.'],
  [51.5, 'Remember “Friday at three”?'],
  [54, 'The API needs an AM or PM.'],
  [56, 'Try an impossible time, too.'],
  [58, 'Check both screens before launch.'],
  [60.5, 'Darshan started with a BCA.'],
  [63, 'His team won a hackathon!'],
  [65, 'From Python intern to AI developer.'],
  [67.5, 'He founded an app alongside work.'],
  [70, 'Ready to see what he shipped?'],
  [72.88, 'Tap the mic to split dinner.'],
  [75, 'Try saving the split.'],
  [76, 'One bill, three shares.'],
  [77.5, 'Try the revenue amounts.'],
  [80.25, 'Watch the line cross ad spend.'],
  [83, 'Tap a topic to see the score.'],
  [87, 'A flag needs a human review.'],
  [88.5, 'Tap the send arrow.'],
  [92, 'Watch both chats update.'],
  [94, person.available ? 'Have a role in mind? Let’s talk.' : 'Have a question? Say hello.'],
]
let guide: HTMLElement | undefined
let cue = 0
let inCase: number | undefined
let lastFrame = 0
let reduce = false
export function guideFrame(value: number, still: boolean) {
  lastFrame = value
  reduce = still
  if (!guide || inCase !== undefined) return
  const p = still ? 0 : Math.min(97.95, value)
  const i = chapters.findLastIndex(([at]) => value >= at)
  if (i !== cue) {
    cue = i
    document.getElementById('pip-line')!.textContent = chapters[i][1]
  }
  guide.style.setProperty('--hop', -Math.abs(Math.sin(p * 1.21)) * 4 + 'px')
  guide.style.setProperty('--leaf', Math.sin(p * 0.7) * 12 + 'deg')
  guide.style.setProperty('--paw', 18 + Math.sin(p * 1.5) * 24 + 'deg')
  guide.style.setProperty('--blink', String(1 - 0.82 * Math.max(0, Math.sin(p * 1.11)) ** 60))
}
export function attachGuide(parent: HTMLElement, index?: number) {
  if (!guide) return
  inCase = index
  parent.append(guide)
  guide.classList.toggle('compact', inCase !== undefined || !document.querySelector('#stage'))
  if (index === undefined) guideFrame(lastFrame, reduce)
}

type Reply = { text: string; links: string[][]; topic?: number; next?: string[] }
function say(text: string, ...links: string[][]): Reply {
  return { text, links }
}
const about = [
  'Why hire Darshan?',
  'Production metrics',
  'Remote & timezone?',
  'Workflow',
  'Show projects',
  'Contact',
]
const followUps = [
  'Why hire Darshan?',
  'Solutions Engineering fit',
  'Production metrics',
  'Tech stack',
  'Remote & timezone?',
]
const topics = [
  /trax\s?pend|expense|split bills?|receipt|roommate/,
  /revenue\s?sensor|saas|roas|ad spend|scale sensor/,
  /interview|recruit|assessment/,
  /messaging|group chat|websocket|message app/,
]
function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}
// Match portfolio topics locally. No input is persisted or sent to a server.
export function answer(input: string, context?: number): Reply {
  const q = normalize(input)
  const specific = topics.findIndex((re) => re.test(q))
  const index = specific >= 0 ? specific : context
  if (/how many|number of|user count|metrics|stats|numbers/.test(q) && index === 0)
    return {
      ...say(
        'Traxpend serves 81 registered accounts (73% active) and 911+ expense records across web and Android—with household SQL queries cut from 18 down to 3.\n\nWant to see how the offline sync and AI receipt fallback hold up in production?',
        link(0),
        email,
      ),
      topic: 0,
    }
  if (/how many|metrics|stats|numbers|apis|currencies|checks|anomaly/.test(q) && index === 1)
    return {
      ...say(
        'Revenue Sensor integrates 10 external APIs, tracks 50 currencies with daily historical FX rates, and runs 8 automated anomaly checks per sync—catching late feeds before they distort ROAS.\n\nHappy to walk your team through the pipeline architecture.',
        link(1),
        email,
      ),
      topic: 1,
    }
  if (/metric|numbers|stats|impact|results|kpi|traction|proof|production/.test(q) && specific < 0)
    return {
      ...say(
        'Here is what Darshan has shipped in production:\n• Revenue Sensor: 10 external APIs integrated, 50 currencies with daily historical FX rates, 8 automated anomaly checks per sync.\n• Traxpend: 81 registered accounts (73% active), 911+ expense records, 18 → 3 SQL query optimization, Gemini OCR + Whisper voice with validation fallback, and offline sync with idempotent request IDs.\n\nWhich project would you like to inspect first?',
        link(0),
        link(1),
        email,
      ),
      next: ['How Traxpend syncs offline', 'Revenue Sensor APIs', 'Why hire Darshan?'],
    }
  if (
    /why (should we )?hire|why darshan|why you|stand out|unique|strength|best fit|pitch|convince|what makes (him|you)|value add|bring to the team/.test(
      q,
    )
  )
    return {
      ...say(
        'Three reasons hiring managers pick Darshan:\n1. End-to-end ownership: He ships complete systems—from integrating 10 external APIs and 50-currency FX pipelines in Revenue Sensor to launching Traxpend (81 accounts, 73% active, 911+ records) on web & Android.\n2. Production rigor: He cut Traxpend’s SQL queries from 18 → 3, paired Gemini OCR + Whisper with validation fallbacks, and added 8 automated anomaly checks per sync.\n3. Product + client fluency: He bridges engineering, UX, and stakeholder clarity.\n\nIf you’re hiring for Solutions Engineering, Technical Implementation, AI Product, or Full-Stack, Darshan would love to hear what your team is building.',
        email,
        linkedin,
        quick,
      ),
      next: ['Solutions Engineering fit', 'Remote & timezone?', 'Production metrics'],
    }
  if (
    /solutions? engineer|technical implementation|customer|client|onboarding|demo|stakeholder|presales|pre sales|integration/.test(
      q,
    )
  )
    return {
      ...say(
        'Solutions Engineering and Technical Implementation fit Darshan naturally: he translates messy real-world workflows into reliable integrations. At Revenue Sensor he integrated 10 external ad & store APIs, aligned time zones across 50 currencies, and built interactive simulators so non-technical teams can inspect ROAS clearly. On top of that, he enjoys walking stakeholders through live systems.\n\nWant to talk through an integration or customer implementation challenge your team is solving?',
        link(1),
        email,
        linkedin,
      ),
      next: ['Why hire Darshan?', 'Remote & timezone?', 'First 30 days'],
    }
  if (/first (30|60|90)|ramp|onboard|start a new|how would (he|you) start/.test(q))
    return {
      ...say(
        'Darshan follows the same rhythm he uses to ship products: map the core user or customer decision first, ship one clean vertical slice end-to-end (screen → API → database), verify edge cases and failure modes early, and document clearly for teammates.\n\nIn a new team, that means fast, low-drama momentum in week one. Want to connect him with your hiring team?',
        processLink,
        email,
        linkedin,
      ),
      next: ['Why hire Darshan?', 'Production metrics', 'Remote & timezone?'],
    }
  if (/weakness|mistake|fail|regret|improve|growth area|hardest lesson/.test(q))
    return {
      ...say(
        'Early on, Darshan learned never to trust external APIs, AI extractions, or mobile networks blindly. That’s exactly why his current systems have strict safeguards—secondary vision fallbacks when OCR hesitates, idempotent request IDs for flaky connections, and 8 automated anomaly checks per sync.\n\nHe turns edge-case lessons straight into durable engineering habits. Curious how he approaches system design on your stack?',
        email,
        linkedin,
      ),
      next: ['How he handles bugs', 'Why hire Darshan?', 'Tech stack'],
    }
  if (
    index === undefined &&
    /bug|incident|reliab|edge case|hallucinat|accura|validat|fallback|error handling|offline|idempoten/.test(
      q,
    )
  )
    return {
      ...say(
        'Darshan designs for the moments real users and APIs misbehave: Traxpend pairs Gemini OCR + Whisper voice with structured validation and a Groq fallback, plus offline sync using idempotent request IDs and version checks. Revenue Sensor runs 8 automated anomaly checks on every sync and never fakes missing revenue as zero.\n\nReliability is where he spends his sharpest engineering effort—reach out if your product needs that mindset.',
        link(0),
        link(1),
        email,
      ),
      next: ['18 → 3 SQL optimization', 'Why hire Darshan?', 'Contact'],
    }
  if (/sql|optimiz|query|performance|scale|database|postgres|architecture|system design/.test(q) && index === undefined)
    return {
      ...say(
        'Darshan cares deeply about clean data paths: in Traxpend he cut household summary queries from 18 down to 3 SQL queries in Django ORM + PostgreSQL, and in Revenue Sensor he built daily historical FX normalization across 50 currencies so historical profit never shifts.\n\nWant to dive into either architecture or chat with him directly?',
        link(0),
        link(1),
        email,
      ),
      next: ['Production metrics', 'Tech stack', 'Contact'],
    }
  if (/team|collaborat|lead|ownership|culture|async|communicat|management/.test(q))
    return {
      ...say(
        'Darshan works with high ownership and low friction: he built Revenue Sensor’s end-to-end reporting pipeline at Vasundhara Solutions Lab LLP while independently launching and supporting Traxpend (81 accounts, 911+ records) alongside full-time work—and previously led UI, docs, and presentation for a 1st-place hackathon win.\n\nHe’s ready to bring that same ownership to an international remote team.',
        email,
        linkedin,
        quick,
      ),
      next: ['Remote & timezone?', 'Why hire Darshan?', 'Book a chat'],
    }
  if (/remote|time\s?zone|overlap|apac|us |usa|europe|hours|relocat|worldwide|international/.test(q))
    return {
      ...say(
        'Darshan works from Surat, India (IST / UTC+5:30) and is actively open to international remote roles with strong APAC & US overlap. He communicates cleanly async with Git, clear API contracts, and short walkthroughs—and is flexible for live syncs with global teams.\n\nSend over your team’s timezone and role details to set up an intro call!',
        email,
        linkedin,
      ),
      next: ['Why hire Darshan?', 'Book a chat', 'Production metrics'],
    }
  if (/favorite|best project|proudest|proud of/.test(q))
    return {
      ...say(
        'Traxpend and Revenue Sensor highlight two sides of Darshan’s craft: Traxpend is a live web + Android product (81 accounts, 73% active, 911+ records) with voice/OCR AI and offline sync, while Revenue Sensor orchestrates 10 external APIs, 50 currencies, and 8 automated anomaly checks per sync.\n\nTake a look at either case study—or ask Darshan for a quick live walkthrough.',
        link(0),
        link(1),
        email,
      ),
    }
  if (index === 1 && /missing|zero|currency|time zone|exchange|reports? late/.test(q))
    return { ...say(asGuide(projects[1].decision), link(1)), topic: 1 }
  if (index === 1 && /what is roas|return on ad spend/.test(q))
    return {
      ...say(
        'Return on ad spend is revenue divided by ad spend. In the demo, ₹1,500 from ₹1,200 in spend gives 1.25×.',
        link(1),
      ),
      topic: 1,
    }
  if (/resume|cv\b|pdf/.test(q))
    return {
      ...say(
        'Darshan tailors his résumé by role—Solutions Engineering, Technical Implementation, AI Product, or Full-Stack—so you only see what matters to your team. Reach out on email or LinkedIn and he’ll send the exact version right away.',
        email,
        linkedin,
        quick,
      ),
      next: ['Why hire Darshan?', 'Production metrics', 'Contact'],
    }
  if (index === 0 && /subscription|paid feature|purchase|budget assistant/.test(q))
    return { ...say(asGuide(projects[0].architecture), link(0)), topic: 0 }
  if (
    specific < 0 &&
    /workflow|how (does he|do you|does darshan) (build|work|develop)|process|how .*ship|delivery steps/.test(
      q,
    )
  )
    return say(
      'He maps the user’s decision, connects a screen to an API, checks edge cases in Postman and tests the deployed feature on desktop and mobile. Follow the example of a voice note with an ambiguous time.',
      processLink,
      tools,
    )
  if (
    specific < 0 &&
    /cursor|claude|coding tools|developer tools|postman|deployment|vercel|render/.test(q)
  )
    return say(
      'Darshan uses Cursor and Claude Code for development, Git and GitHub for version control, Postman to check API responses, and Vercel and Render for deployment.',
      tools,
      processLink,
    )
  if (/github|source code|repos?\b/.test(q))
    return say(
      'You can explore Darshan’s repositories on GitHub—and if you’d like a guided walkthrough of Traxpend or Revenue Sensor’s architecture, just drop him a note.',
      github,
      email,
    )
  if (/linkedin/.test(q))
    return say(
      'Here’s Darshan’s verified LinkedIn profile. Feel free to connect or message him directly about your open role.',
      linkedin,
      email,
    )
  if (
    /contact|hire|hiring|email|reach|connect|available|availability|freelance|contract|full\s?time|salary|comp|rate|pricing|price|budget for|job opening|work with|collaborat|looking for|open to|book|call|interview|chat/.test(
      q,
    )
  )
    return {
      ...say(
        asGuide(person.availability) +
          '\n\nReach Darshan directly at ' +
          person.email +
          ' or on LinkedIn—he responds promptly and is happy to jump on a quick intro call.',
        email,
        linkedin,
        quick,
      ),
      next: ['Why hire Darshan?', 'Production metrics', 'Remote & timezone?'],
    }
  if (/who (are|r) you|\bpip\b|your name|chatbot/.test(q))
    return {
      ...say(
        'I’m Pip, Darshan’s portfolio guide! Ask me anything—from “Why should we hire Darshan?” and production metrics to his technical architecture or remote availability.',
        quick,
        email,
      ),
      next: ['Why hire Darshan?', 'Production metrics', 'Remote & timezone?'],
    }
  if (/where.*(live|from|based|located)|location|based|city|live in|surat/.test(q) && specific < 0)
    return say(
      'Darshan is based in ' +
        person.location +
        ' (IST / UTC+5:30) and is open to international remote roles worldwide with APAC & US overlap. Reach out to coordinate a time that works for your team.',
      email,
      linkedin,
    )
  if (/education|college|stud(y|ied)|degree|university|course|certificate/.test(q))
    return say(
      'Darshan earned his Bachelor of Computer Applications at Veer Narmad South Gujarat University in Surat (2022–2025). He also completed Google’s Foundations of UX Design course in March 2025.',
      quick,
    )
  if (/hackathon|award|achieve|won|winner/.test(q))
    return say(
      'His team took first place at the 2025 Vasundhara Infotech Hackathon. He contributed to interface design, documentation and presentation.',
      quick,
    )
  if (
    specific < 0 &&
    /projects|portfolio|selected work|show work|apps has|what has he built|what did he build|see his work|what apps|project list/.test(
      q,
    )
  )
    return say(
      'Darshan founded Traxpend and built Revenue Sensor’s reporting system at Vasundhara. Explore a project or scroll through all four demos.',
      work,
      ...projects.map((_, i) => link(i)),
    )
  if (
    specific < 0 &&
    /experience|career|intern|journey|company|current role|employment|work history|employer|timeline|where.*work|vasundhara/.test(
      q,
    )
  )
    return say(
      'He started at Vasundhara Infotech as a Python/Django intern in August 2025 and became a Python Developer in December. Since April 2026 he’s been an AI Product Developer at Vasundhara Solutions Lab LLP. He also leads an independent product.',
      quick,
      email,
    )
  if (
    specific < 0 &&
    /who is|about darshan|introduce|yourself|^darshan$|tell me about him|background|profile|describe him|summary|^hi$|^hey$|^hello$/.test(
      q,
    )
  )
    return {
      ...say(
        'Darshan Shah is a Solutions Engineer, Technical Implementation specialist, and AI Product Developer from Surat, India. He ships complete web, mobile, and AI reporting systems—from Revenue Sensor (10 external APIs, 50 currencies, 8 anomaly checks/sync) to Traxpend (81 accounts, 73% active, 911+ records).\n\nWant to see what he could build for your team?',
        quick,
        work,
        email,
      ),
      next: ['Why hire Darshan?', 'Production metrics', 'Remote & timezone?'],
    }
  if (
    index !== undefined &&
    (specific >= 0 ||
      /this|the app|how|stack|tech|built|users|android|play store|download|live|challenge|demo|more|website|role|features|tools|what did|his part|end to end|offline|sync|voice|speech|vision|whisper|gemini|backend|architecture/.test(
        q,
      ))
  ) {
    const p = projects[index]
    const reply = (text: string, ...links: string[][]) => ({
      ...say(asGuide(text), ...links),
      topic: index,
    })
    if (index === 0 && /android|play store|download|live|users|install|website|where/.test(q))
      return reply(
        'Traxpend is live with real users on the web and Android. You can use it in a browser or get the app on Google Play.',
        ...p.links,
      )
    if (index === 0 && /voice|receipt|speech|offline|sync|vision|gemini|whisper/.test(q))
      return reply(
        /offline|sync/.test(q) ? p.decision : /receipt|vision|gemini/.test(q) ? p.steps[1] : p.steps[0],
        link(index),
      )
    if (/hard|challenge|problem|mistake/.test(q))
      return reply(p.challenge + ' ' + p.decision, link(index))
    if (/role|contribut|his part|did he|end to end/.test(q)) return reply(p.contribution, link(index))
    if (/stack|tech|tools|architecture|backend/.test(q)) return reply(p.architecture, link(index))
    if (/how|steps|process/.test(q)) return reply(p.steps.join(' '), link(index))
    return reply(index === 0 ? p.overview : p.overview + ' ' + p.contribution, link(index), ...p.links)
  }
  if (/tech|tools|stack|skill|framework|react|python|django|code|languages|backend|api/.test(q))
    return say(
      toolkit.map((item) => item.name + ' — ' + item.tools.join(', ')).join('\n\n') +
        '\n\nHe also uses Git, GitHub, Cursor, Claude Code, Postman, Vercel and Render.',
      tools,
      processLink,
    )
  if (/ai\b|artificial|llm|whisper|gemini|automation|speech|vision/.test(q))
    return say(
      'Darshan turns speech, receipts and images into structured records. He checks the extracted values, asks about missing details and offers manual entry when a scan fails.',
      work,
    )
  if (/build|make|services|can he|can you|help|mobile|full stack|web|offer|develop/.test(q))
    return say(services.map(([title, desc]) => title + ' — ' + desc).join('\n\n'), work, email)
  if (/thank|bye|awesome|great|nice|cool|impressive/.test(q))
    return say(
      'Glad that helped! If Darshan’s background fits what your team is hiring for, reach out on email or LinkedIn—he’d love to connect.',
      email,
      linkedin,
    )
  return {
    ...say(
      'Great question—while I don’t have a canned line for that exact phrase, here’s the short answer: Darshan learns fast and ships end-to-end. Within one year he went from Python/Django internals to integrating 10 external APIs across 50 currencies at Revenue Sensor and launching Traxpend (81 accounts, 73% active, 911+ expense records, 18 → 3 SQL query optimization).\n\nAsk Darshan directly by email or LinkedIn and he’ll give you a straight, detailed answer for your team.',
      email,
      linkedin,
      quick,
    ),
    next: ['Why hire Darshan?', 'Production metrics', 'Remote & timezone?'],
  }
}

export function startGuide() {
  guide = document.getElementById('guide')!
  if (!guide) return
  const launcher = document.querySelector<HTMLButtonElement>('#pip-launch')!
  const chat = document.querySelector<HTMLDialogElement>('#pip-chat')!
  const form = document.querySelector<HTMLFormElement>('#pip-form')!
  const input = document.querySelector<HTMLInputElement>('#pip-query')!
  const log = document.getElementById('pip-log')!
  const prompts = document.getElementById('pip-prompts')!
  const project = document.querySelector<HTMLElement>('.case')
  inCase = project ? Number(project.dataset.case) : undefined
  guide.classList.toggle('compact', !document.querySelector('#stage'))
  guide.hidden = false
  guideFrame(lastFrame, reduce)
  let context: number | undefined
  let previous = -2
  function suggest(items: string[]) {
    prompts.replaceChildren(
      ...items.map((q) => {
        const button = document.createElement('button')
        button.textContent = q
        button.onclick = () => ask(q)
        return button
      }),
    )
  }
  function post(text: string, visitor = false, links: string[][] = []) {
    const p = document.createElement('p')
    if (visitor) p.className = 'from-visitor'
    p.textContent = text
    for (const [title, url] of links) {
      const a = document.createElement('a')
      a.href = url
      a.textContent = title
      if (url.startsWith('https:')) {
        a.target = '_blank'
        a.rel = 'noopener'
      }
      if (
        (url === work[1] || url === processLink[1]) &&
        document.querySelector('#stage') &&
        inCase === undefined
      ) {
        a.onclick = (e) => {
          e.preventDefault()
          chat.close()
          const selector = url === work[1] ? 'header [data-section="5"]' : '.skills .build-next'
          document.querySelector<HTMLButtonElement>(selector)!.click()
        }
      }
      p.append(a)
    }
    log.append(p)
    log.scrollTop = log.scrollHeight
  }
  function ask(q: string) {
    const message = q.trim()
    if (!message) return
    post(message, true)
    const reply = answer(message, context)
    context = reply.topic
    post(reply.text, false, reply.links)
    suggest(
      reply.next ??
        (context === undefined
          ? followUps
          : ['His role', 'How it works', 'Challenges', 'Why hire Darshan?', 'All projects']),
    )
    input.value = ''
    log.scrollTop = log.scrollHeight
  }
  launcher.onclick = () => {
    const current =
      inCase ??
      (lastFrame >= 72 && lastFrame < 94
        ? previews.findLastIndex(([start]) => lastFrame >= start - 1)
        : -1)
    if (previous !== current) {
      previous = current
      context = current < 0 ? undefined : current
      post(
        context === undefined
          ? 'Hi, I’m Pip! What would you like to know about Darshan?'
          : 'Curious about ' + projects[context].title + '? Ask me what Darshan built or how it works.',
      )
      suggest(context === undefined ? about : ['His role', 'How it works', 'Challenges', 'All projects'])
    }
    chat.showModal()
    log.scrollTop = log.scrollHeight
    if (matchMedia('(pointer:fine)').matches) input.focus()
  }
  form.onsubmit = (e) => {
    e.preventDefault()
    ask(input.value)
  }
  document.getElementById('pip-close')!.onclick = () => chat.close()
  chat.onclick = (e) => {
    if (e.target === chat) {
      const r = chat.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        chat.close()
    }
  }
  chat.onclose = () => launcher.focus({ preventScroll: true })
}
