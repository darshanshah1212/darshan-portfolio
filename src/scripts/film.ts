import { initPreviews } from './previews'
import { attachGuide, guideFrame } from './guide'
import { initIllustrations } from './illustrations'
import { initValley } from './flight'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { chapters, starts, marks, ramp, cuts, works, rests, transitionSpan } from './score'
import './demo'
import '../styles/detail.css'

gsap.registerPlugin(ScrollTrigger)
const get = <E extends HTMLElement = HTMLElement>(s: string) => document.querySelector<E>(s)!
const all = (s: string) => Array.from(document.querySelectorAll<HTMLElement>(s))
const stage = get('#stage'),
  paintValley = initValley(),
  shortcuts = all('header [data-section]')
const chapterMenu = get<HTMLDialogElement>('#chapters'),
  detail = get<HTMLDialogElement>('#detail')
const scenes = all('.scene'),
  nav = all('#chapters [data-seek]'),
  index = all('#projects button'),
  beats = all('.work .beats')
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const portrait = matchMedia('(max-aspect-ratio: 10/11)')
const changes = cuts.map(transitionSpan)
const firstProject = scenes.findIndex((scene) => scene.classList.contains('work'))
const lastSplit = scenes.findLastIndex((scene) => scene.classList.contains('journey'))
const columns = scenes.map((scene) =>
  Array.from(scene.querySelectorAll<HTMLElement>(':scope.split > *, :scope > .split > *')),
)
const wave = get('.wave')
const bridge = get('#bridge')
// When the next mobile heading needs more lines, retire the list first.
// Measure only at layout changes so scrolling doesn't force reflow.
const listFirst = new Set<number>()
function measureColumns() {
  listFirst.clear()
  if (!portrait.matches) return
  for (let i = 1; i < lastSplit; i++) {
    const start = (j: number) =>
      Math.max(...columns[j].map((part) => part.offsetTop)) - scenes[j].offsetHeight / 2
    if (start(i + 1) > start(i)) listFirst.add(i)
  }
}
measureColumns()
document.fonts.ready.then(() => {
  measureColumns()
  paint(last)
})
const footer = get('footer'),
  projects = get('#projects'),
  chapter = get('#chapter'),
  next = get('#next')
const samples = all('.sample article'),
  judgment = get('.judgment')
const illustrate = initIllustrations()
const preview = initPreviews()
let last = 0,
  active = -1,
  current = 0
const travel = () => document.documentElement.scrollHeight - innerHeight
function showAt(node: HTMLElement, amount: number) {
  const opacity = String(amount)
  if (node.style.opacity === opacity) return
  node.style.visibility = amount > 0.001 ? 'visible' : 'hidden'
  node.style.opacity = opacity
  node.inert = amount < 0.45
}
function select(buttons: HTMLElement[], i: number) {
  buttons.forEach((n, j) => {
    if (i === j) n.setAttribute('aria-current', 'true')
    else n.removeAttribute('aria-current')
  })
}
function paint(value: number) {
  last = value
  current = cuts.filter((s) => value >= s).length
  const step = starts.filter((s) => value >= s).length - 1
  if (step !== active) {
    active = step
    chapter.textContent = '0' + (step + 1) + '   /   ' + chapters[step]
    select(nav, step)
    select(
      shortcuts,
      shortcuts.findIndex((n) => Number(n.dataset.section) === step),
    )
  }
  const p = reduced.matches
    ? step === 2
      ? [27, 31, 36, 40][[29, 33, 37].filter((n) => value > n).length]
      : rests[current]
    : value
  // The paper, header and footer stay fixed. The valley follows a single
  // continuous path, even when the text is holding for a reading interval.
  paintValley(p, portrait.matches, reduced.matches)
  const boundaryIndex = changes.findIndex(([a, b]) => p > a && p < b)
  const boundaryCut = cuts[boundaryIndex]
  const centered = boundaryCut === 12 || boundaryCut === 94
  if (centered && !reduced.matches) {
    const t = ramp(p, ...changes[boundaryIndex])
    const label = boundaryCut === 12 ? 'Services' : 'Contact'
    if (bridge.textContent !== label) bridge.textContent = label
    showAt(bridge, 1 - ramp(Math.abs(t - 0.5), 0.02, 0.16))
    bridge.style.translate = `${(0.5 - t) * 10}vw 0`
  } else if (p > 69.65 && p < 73.15) {
    // Carry the same line over both sides of the gallery introduction.
    if (bridge.textContent !== chapters[5]) bridge.textContent = chapters[5]
    const lift = ramp(p, 69.8, 70.55) * (1 - ramp(p, 72.4, 73))
    bridge.style.translate = `0 ${-6 - lift * 8}vh`
    showAt(bridge, ramp(p, 69.65, 70) * (1 - ramp(p, 72.84, 73.15)))
  } else showAt(bridge, 0)
  scenes.forEach((node, i) => {
    const enter = i ? ramp(p, ...changes[i - 1]) : 1
    const exit = i === cuts.length ? 0 : ramp(p, ...changes[i])
    if (enter === 0 || exit === 1) {
      showAt(node, 0)
      return
    }
    const leaving = exit > 0
    const boundary = leaving ? i : i - 1
    const t = leaving ? exit : enter
    // Hand off headings and details at different points, without stacking text.
    const spread = boundary >= 1 && boundary < lastSplit
    const parts = columns[i]
    const shift = (amount: number) =>
      `translate3d(${amount * (portrait.matches ? 2.5 : 3.2)}vw, ${amount * 1.5}vh,0)`
    if (spread && parts.length) {
      showAt(node, 1)
      node.style.translate = 'none'
      parts.forEach((part, j) => {
        // On phones the drawing sits above the service list.
        const lower = portrait.matches && i === 1 ? j === 0 : j === 1
        const phase = lower !== listFirst.has(boundary) ? 0.68 : 0.32
        const opacity = leaving ? 1 - ramp(t, phase - 0.32, phase) : ramp(t, phase, phase + 0.32)
        part.style.opacity = String(opacity)
        part.style.transform = shift((leaving ? -1 : 1) * (1 - opacity))
        part.inert = opacity < 0.45
      })
      // A fractional scroll pixel can leave the container in its transition
      // after both columns have become invisible. Retire it with its children.
      node.inert = parts.every((part) => part.inert)
    } else {
      const gallery = boundary >= firstProject && boundary < firstProject + beats.length - 1
      // Within Work the drawing passes across a soft edge while the caption
      // changes over. Never pair two different products at full opacity.
      const edge = centered ? 0.42 : 0.5
      const amount = leaving ? 1 - ramp(t, 0, edge) : ramp(t, 1 - edge, 1)
      showAt(node, gallery ? 1 : amount)
      node.inert = amount < 0.45
      if (beats[i - firstProject]) beats[i - firstProject].style.opacity = String(gallery ? amount : 1)
      const offset = (leaving ? -1 : 1) * (1 - amount)
      node.style.translate = gallery ? 'none' : `${offset * 2}vw ${offset * 1.8}vh`
      for (const [j, part] of parts.entries()) {
        part.style.opacity = String(gallery && !j ? amount : 1)
        if (gallery && j && t > 0 && t < 1) {
          // Keep just one sample label during the horizontal handoff.
          part.style.setProperty('--legend', String(leaving ? 1 - t : t))
        } else part.style.removeProperty('--legend')
        part.style.transform = gallery && !j ? shift(offset) : 'none'
        if (gallery && j && t > 0 && t < 1) {
          // Slide the drawings past each other without splicing two dashboards together.
          const offset = leaving ? -t : 1 - t
          const fade = 10 * Math.sin(Math.PI * t)
          part.style.setProperty('--slide', `${offset * 108}%`)
          part.style.maskImage = `linear-gradient(90deg,transparent,#000 ${fade}%,#000 ${100 - fade}%,transparent)`
        } else {
          part.style.maskImage = 'none'
          part.style.removeProperty('--slide')
        }
        part.inert = false
      }
    }
  })
  showAt(footer, ramp(p, 11, 14) * (1 - ramp(p, 93, 95)))
  showAt(projects, ramp(p, 72, 73) * (1 - ramp(p, 93, 94)))
  select(index, current - firstProject)
  const reveal = (n: number) => (reduced.matches ? Number(p > n) : ramp(p, n, n + 1.8))
  wave.style.transform = `scaleX(${reduced.matches ? 1 : 0.35 + 0.65 * ramp(p, 25.5, 29)})`
  samples.forEach((el, i) => {
    const visible = i ? reveal([0, 29, 33, 37][i]) : 1
    showAt(el, visible)
    el.style.transform = `translateX(${(1 - visible) * 18}px)`
  })
  showAt(judgment, reveal(37))
  illustrate(p, value, reduced.matches)
  preview(value, reduced.matches)
  guideFrame(value, reduced.matches)
}
const cursor = { position: 0 }
document.documentElement.classList.add('running')
const initialY = scrollY
let size = [innerWidth, innerHeight]
const master = gsap.timeline({
  onUpdate: () => {
    if (size[0] === innerWidth && size[1] === innerHeight) paint(cursor.position)
  },
  scrollTrigger: {
    trigger: '#track',
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onRefresh: (trigger) => {
      if (size[0] === innerWidth && size[1] === innerHeight) paint(trigger.progress * 100)
    },
  },
})
master.to(cursor, { position: 100, duration: 100, ease: 'none' })
for (const [name, at] of Object.entries(marks)) master.addLabel(name, at)
chapters.forEach((name, i) => master.addLabel(name, starts[i]))
function seek(to: number) {
  window.scrollTo(0, (travel() * to) / 100)
  ScrollTrigger.update()
}
window.addEventListener('resize', () => {
  const prev = last
  if (size[0] !== innerWidth || size[1] !== innerHeight) {
    ScrollTrigger.refresh()
    size = [innerWidth, innerHeight]
    measureColumns()
    seek(prev)
    paint(prev)
  }
})
reduced.addEventListener('change', () => paint(last))
const show = () => chapterMenu.showModal()
get('#menu').onclick = show
chapter.onclick = show
get('.dismiss').onclick = () => chapterMenu.close()
next.onclick = () => seek(rests[current + 1] ?? 0)
all('[data-seek]').forEach(
  (b) =>
    (b.onclick = (e) => {
      e.preventDefault()
      if (chapterMenu.open) {
        chapterMenu.close()
        stage.focus({ preventScroll: true })
      }
      const to = Number(b.dataset.seek)
      if (b.closest('.beats') && !reduced.matches) {
        window.scrollTo({ top: (travel() * to) / 100, behavior: 'smooth' })
      } else seek(to)
    }),
)
get('#copy').onclick = async () => {
  const label = get('#copy span')
  try {
    await navigator.clipboard.writeText(get('.email').textContent!.trim())
    label.textContent = 'Copied'
  } catch {
    const r = document.createRange()
    r.selectNodeContents(get('.email'))
    window.getSelection()?.removeAllRanges()
    window.getSelection()?.addRange(r)
    label.textContent = 'Email selected'
  }
}
const baseTitle = document.title
let origin: HTMLElement | undefined, loading: AbortController | undefined
async function openCase(path: string, push: boolean) {
  loading?.abort()
  const request = (loading = new AbortController())
  try {
    const res = await fetch(path, { signal: request.signal })
    if (!res.ok) throw Error()
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html')
    const content = doc.querySelector<HTMLElement>('.case')!
    const back = content.querySelector<HTMLAnchorElement>('.close')!
    back.onclick = (e) => {
      e.preventDefault()
      history.back()
    }
    content.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach(
      (link) =>
        (link.onclick = (e) => {
          e.preventDefault()
          const dest = content.querySelector<HTMLElement>(link.hash)!
          dest.scrollIntoView()
          dest.focus({ preventScroll: true })
        }),
    )
    if (push) {
      history.replaceState({ ...history.state, at: last, project: origin?.dataset.project }, '')
      history.pushState({ case: path, at: last }, '', path)
    }
    document.title = doc.title
    detail.replaceChildren(content)
    attachGuide(detail, Number(content.dataset.case))
    detail.showModal()
    detail.scrollTop = 0
    back.focus({ preventScroll: true })
  } catch {
    if (!request.signal.aborted) location.assign(path)
  }
}
all('[data-project]').forEach(
  (b) =>
    (b.onclick = (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      // The drawings mirror the native, keyboard-accessible step buttons.
      const action = (e.target as Element).closest<SVGElement>('[data-preview]')?.dataset.preview
      if (action) {
        const controls = Array.from(beats[Number(b.dataset.project)].querySelectorAll('button'))
        const active = controls.findIndex((button) => button.hasAttribute('aria-current'))
        const target =
          action === 'next'
            ? (active + 1) % 3
            : action === 'send'
              ? active === 2
                ? 0
                : 2
              : Number(action)
        controls[target].click()
        return
      }
      origin = b
      openCase(b.getAttribute('href')!, true)
    }),
)
detail.oncancel = (e) => {
  e.preventDefault()
  history.back()
}
window.addEventListener('popstate', (e) => {
  loading?.abort()
  if (e.state?.case) {
    openCase(e.state.case, false)
    return
  }
  if (detail.open) attachGuide(document.body)
  detail.close()
  document.title = baseTitle
  if (e.state?.at != null) seek(e.state.at)
  origin?.focus({ preventScroll: true })
})
window.addEventListener('pageshow', () => {
  ScrollTrigger.refresh()
  if (initialY > 0 && scrollY === 0) scrollTo(0, initialY)
  const params = new URLSearchParams(location.search)
  const chapter = params.get('chapter')
  if (chapter === 'tools' || chapter === 'workflow') {
    seek(chapter === 'tools' ? marks.interface : marks.plan)
    history.replaceState({ at: last }, '', '/')
  }
  const jump = params.get('work')
  if (jump !== null && works[Number(jump)] != null) {
    seek(works[Number(jump)])
    history.replaceState({ at: last }, '', '/')
  }
  paint((100 * scrollY) / travel())
})
paint((100 * scrollY) / travel())
