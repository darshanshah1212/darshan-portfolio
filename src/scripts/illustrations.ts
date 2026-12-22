import { ramp, toolStops, processStops } from './score'

export function initIllustrations() {
  const all = (s: string) => Array.from(document.querySelectorAll<HTMLElement>(s))
  const one = (s: string) => document.querySelector<HTMLElement>(s)!
  const portrait = matchMedia('(max-aspect-ratio:10/11)')
  const head = one('#home')
  const plates = all('.plate'),
    floats = all('.float'),
    bars = all('.barplot'),
    sounds = all('.sound'),
    draws = all('.draw')
  const dial = one('.dial'),
    cog = one('.cog'),
    parcel = one('.parcel')
  const sheets = all('.sheets g.layer'),
    steps = all('.journey .entries')
  const blueprint = one('.blueprint')
  const drafts = all('.draft-sheet')
  const checks = all('.check-line .trace')
  const flow = all('.process-row')
  const flowNotes = all('.workflow .build-notes span')
  const tasks = all('.skills .build-notes span'),
    services = all('.service'),
    skills = all('.tool-row')
  const pulse = all('.sample .wave i'),
    scan = one('.sample .entries')
  // Compute the paper edge from the actual line wraps, once per layout.
  const rows = all('.sample article')
  let edges = [0, 0, 0]
  const measure = () => {
    edges = rows
      .slice(1)
      .map((row) => Math.max(0, scan.offsetHeight - row.offsetTop - rows[0].offsetTop))
  }
  measure()
  new ResizeObserver(measure).observe(scan)
  const focus = (v: number, marks: number[], staticMode: boolean) =>
    marks.reduce((sum, n) => sum + (staticMode ? Number(v > n) : ramp(v, n - 0.94, n + 0.94)), 0)
  const near = (pos: number, j: number) => Math.max(0, 1 - Math.abs(pos - j))
  const stopsBetween = (stops: number[]) => stops.slice(1).map((v, i) => (v + stops[i]) / 2)
  const toolChanges = stopsBetween(toolStops)
  const processChanges = stopsBetween(processStops)
  function highlight(row: HTMLElement, note: HTMLElement, distance: number, selected: boolean) {
    const strength = Math.max(0, 1 - Math.abs(distance))
    row.style.setProperty('--focus', String(strength))
    row.setAttribute('aria-pressed', String(selected))
    note.style.opacity = String(selected ? 1 - 0.48 * ramp(Math.abs(distance), 0.05, 0.5) : 0)
    note.style.translate = String(-distance * 8) + 'px 0'
    note.ariaHidden = String(!selected)
    return strength
  }
  return (p: number, value: number, reduce: boolean) => {
    if (p <= 14) head.style.setProperty('--push', String(reduce ? 0 : ramp(p, 0, 13)))
    if (p >= 10 && p <= 27) {
      const index = focus(value, [17, 20.5], reduce)
      const t = reduce ? 15 : p
      dial.style.transform = `rotate(${(t - 15) * 8}deg)`
      plates.forEach((el, i) => {
        const strength = near(index, i)
        services[i].style.setProperty('--focus', String(strength))
        services[i].setAttribute('aria-pressed', String(i === Math.round(index)))
        // A shared cut passes through the drawings like a page turning.
        const left = Math.max(0, i - index)
        const right = Math.max(0, index - i)
        el.style.opacity = String(Number(strength > 0))
        el.style.clipPath = strength === 1 ? 'none' : `inset(0 ${right * 100}% 0 ${left * 100}% )`
        floats[i].style.transform =
          `translateY(${reduce ? 0 : 16 * Math.sin(0.68 * t + i)}px) rotate(${reduce ? 0 : 4 * Math.cos(0.68 * t + i)}deg)`
      })
      sounds.forEach((el, i) => {
        const x = i / 54
        const amp =
          6 +
          145 *
            Math.sin(x * Math.PI) ** 1.8 *
            (0.6 + 0.4 * Math.sin(x * 11 - t * 1.3)) *
            Math.cos(i * 1.6 + t * 1.7) ** 2
        el.style.transform = `translateY(${amp / 2}px) scaleY(${amp})`
      })
      draws.forEach((el) => (el.style.strokeDashoffset = String(reduce ? 0 : 1 - ramp(p, 13, 15.5))))
      cog.style.transform = `rotate(${(t - 17) * 49}deg)`
      const route = reduce ? 0.5 : ramp(t, 17, 20.5)
      parcel.style.transform = `translate(${116 + 184 * route}px,${117 + 127 * ramp(route, 0.41, 0.59)}px)`
      bars.forEach(
        (el, i) =>
          (el.style.transform = `scaleY(${reduce ? 1 : 0.12 + 0.88 * ramp(t, 17 + i * 0.28, 18.6 + i * 0.28)})`),
      )
    }
    if (p > 23 && p < 45) {
      pulse.forEach(
        (el, i) =>
          (el.style.transform = `scaleY(${reduce ? 1 : 1 + Math.sin(i * 0.65 - p * 4) * 0.7 * (1 - ramp(p, 28, 30))})`),
      )
      const fold = edges.reduce((sum, end, i) => {
        const start = 28 + i * 4
        const closed = reduce ? Number(p < start + 1) : 1 - ramp(p, start, start + 1.6)
        return sum + (end - (edges[i + 1] || 0)) * closed
      }, 0)
      scan.style.setProperty('--fold', fold + 'px')
      scan.style.translate = `0 ${fold * (portrait.matches ? 0.08 : 0.5)}px`
      scan.style.setProperty('--sweep', String(reduce ? 1 : ramp(p, 29, 32.9)))
      scan.style.setProperty('--check', String(reduce ? 1 : ramp(p, 37.6, 40)))
    }
    if (p >= 41 && p <= 53) {
      const depth = focus(value, toolChanges, reduce)
      const separation = reduce ? 1 : ramp(p, 42, 45) * (1 - ramp(p, 49.9, 51.6))
      skills.forEach((el, i) => {
        const strength = highlight(el, tasks[i], depth - i, Math.round(depth) === i)
        const sheet = sheets[3 - i]
        sheet.style.transform = `translate(${strength * 16}px,${(i - 1.5) * (12 + 36 * separation) - strength * 9}px)`
        sheet.style.color = strength > 0.5 ? '#a63c20' : '#524e44'
        sheet.style.setProperty('--lit', String(0.035 + 0.21 * strength))
      })
    }
    if (p >= 50 && p < 62) {
      const stage = focus(value, processChanges, reduce)
      blueprint.style.setProperty('--shipped', String(ramp(stage, 2.12, 2.94)))
      blueprint.style.setProperty('--trace', String(reduce ? 0 : 1 - ramp(p, 51.7, 53.1)))
      flow.forEach((row, i) => {
        const distance = stage - i
        highlight(row, flowNotes[i], distance, Math.round(stage) === i)
        const slide = Math.max(-1, Math.min(1, -distance))
        drafts[i].style.setProperty('--slide', String(slide))
        drafts[i].style.clipPath =
          `inset(0 ${Math.max(0, -slide) * 100}% 0 ${Math.max(0, slide) * 100}%)`
      })
      checks.forEach((mark, i) => {
        mark.style.strokeDashoffset = String(reduce ? 0 : 1 - ramp(p, 56 + 0.23 * i, 56.45 + 0.23 * i))
      })
    }
    steps.forEach((step, i) => {
      const start = i ? 65 : 60.5
      if (p > start - 2 && p < start + 9)
        step.style.setProperty('--traced', String(reduce ? 1 : ramp(p, start, start + 4)))
    })
  }
}
