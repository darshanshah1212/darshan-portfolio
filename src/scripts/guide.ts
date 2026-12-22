import { person, projects, services, toolkit } from '../content'
import { previews } from './score'

const email = ['Email Darshan', 'mailto:' + person.email]
const resume = ['Download résumé (PDF)', person.resume]
const work = ['Show me his projects', '/?work=0']
const tools = ['See the full toolkit', '/quick/#toolkit']
const processLink = ['Walk through one feature', '/?chapter=workflow']
const quick = ['View his profile', '/quick/']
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

type Reply = { text: string; links: string[][]; topic?: number }
function say(text: string, ...links: string[][]): Reply {
  return { text, links }
}
const about = ['Who is Darshan?', 'What can he build?', 'Tools', 'Workflow', 'Show projects', 'Hire him']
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
  if (/how many|number of|user count/.test(q) && index === 0)
    return {
      ...say('Traxpend has real users. Darshan hasn’t shared a public user count here.', link(0)),
      topic: 0,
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
    return say(
      'Here’s Darshan’s résumé PDF. You can also open the printable profile.',
      resume,
      ['Printable profile', '/resume/'],
    )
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
    return say('You can find Darshan’s public repositories on GitHub.', ['Open GitHub', person.github])
  if (
    /contact|hire|hiring|email|reach|connect|available|availability|freelance|salary|pricing|price|budget for|job opening|work with|collaborat|looking for|open to/.test(
      q,
    )
  )
    return say(
      asGuide(person.availability) + ' You can reach Darshan at ' + person.email + '.',
      email,
      resume,
    )
  if (/who (are|r) you|\bpip\b|your name|chatbot/.test(q))
    return say(
      'I’m Pip, a little guide to Darshan’s work. I answer questions from this portfolio. Ask about his skills, career or projects.',
      quick,
    )
  if (/where.*(live|from|based|located)|location|based|city|live in|surat/.test(q) && specific < 0)
    return say(
      'Darshan is based in ' + person.location + '. Ask him directly about relocation or remote work.',
      email,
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
      resume,
    )
  if (
    specific < 0 &&
    /who is|about darshan|introduce|yourself|^darshan$|tell me about him|background|profile|describe him|summary|^hi$|^hey$|^hello$/.test(
      q,
    )
  )
    return say(
      'Darshan Shah is an AI Product Developer from Surat, India. He builds the APIs, AI features and screens people use on the web and Android.',
      quick,
      work,
    )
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
  if (/thank|bye/.test(q))
    return say('Thanks for visiting! I’ll be here if you’d like another look around.', email)
  return say(
    'I don’t have that detail in Darshan’s portfolio. I can help with his skills, experience, projects or résumé. For anything else, ask Darshan directly.',
    email,
  )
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
      if (url === person.resume) a.download = ''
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
      context === undefined
        ? ['Skills', 'Workflow', 'Experience', 'Projects', 'Résumé']
        : ['His role', 'How it works', 'Challenges', 'All projects'],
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
