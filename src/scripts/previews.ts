import { previews, ramp } from './score'

type Drawing = SVGGraphicsElement
const find = (selector: string) => document.querySelector<Drawing>('.app-drawing ' + selector)!
const many = (selector: string) =>
  Array.from(document.querySelectorAll<Drawing>('.app-drawing ' + selector))
function label(node: Drawing, text: string) {
  if (node.textContent !== text) node.textContent = text
}

function expense() {
  const pending = find('.pending'),
    split = find('.allocated'),
    synced = find('.sync-label'),
    phone = find('.handset')
  const wave = many('.voice-stroke'),
    portions = many('.portion')
  const ring = find('.sync-ring'),
    confirm = find('.confirm')
  const mic = find('.recorder'),
    receipt = find('.receipt'),
    state = find('.mobile-state'),
    save = find('.save-label'),
    fill = find('.save-fill')
  return (a: number, b: number) => {
    const show = ramp(a, 0.32, 0.88)
    pending.style.opacity = String(1 - ramp(a, 0.17, 0.46))
    pending.style.transform = `translateY(${-14 * a}px)`
    split.style.opacity = String(show)
    split.style.transform = `translateY(${18 * (1 - show)}px)`
    portions.forEach((el, i) =>
      el.setAttribute(
        'stroke-dasharray',
        `${[295, 195, 95][i] * ramp(a, 0.33 + i * 0.13, 0.74 + i * 0.13)} 600`,
      ),
    )
    wave.forEach((el, i) => {
      const h = 4 + Math.sin((i * Math.PI) / 45) ** 2 * (20 + 49 * Math.sin(i * 0.85 + a * 11) ** 2)
      el.setAttribute('d', `M${41 + i * 7} ${263 - h / 2}v${h}`)
    })
    phone.setAttribute(
      'transform',
      `translate(${12 * (a + b - 1)} 0) rotate(${4 - 3 * a - 1 * b} 474 200)`,
    )
    mic.style.opacity = String(1 - ramp(a, 0, 0.4))
    receipt.style.opacity = String(ramp(a, 0.4, 0.82) * (1 - ramp(b, 0.05, 0.32)))
    ring.setAttribute('stroke-dashoffset', String(1 - ramp(b, 0.2, 0.79)))
    confirm.setAttribute('stroke-dashoffset', String(1 - ramp(b, 0.61, 0.96)))
    synced.style.opacity = String(ramp(b, 0.56, 0.93))
    synced.style.translate = `0 ${10 * (1 - b)}px`
    label(state, b > 0.75 ? 'On the web' : a > 0.45 ? '3 people' : 'Voice note')
    label(save, b > 0.75 ? 'Synced' : b > 0.18 ? 'Syncing…' : a > 0.45 ? 'Save split' : 'Review split')
    fill.setAttribute('fill', b > 0.75 ? '#4d7059' : '#ac462a')
  }
}

function revenue() {
  const money = find('.money'),
    roas = find('.roas'),
    feed = find('.feed')
  const waiting = find('.waiting'),
    chart = find('.chart-window'),
    trend = find('.trend'),
    area = find('.area'),
    dot = find('.reading')
  // Each point is cumulative sample revenue. The dot and the labels use
  // the same interpolated value, including the exact break-even crossing.
  const points = [
    [40, 0],
    [72, 80],
    [104, 280],
    [136, 320],
    [168, 335],
    [200, 620],
    [232, 645],
    [264, 710],
    [296, 900],
    [328, 940],
    [360, 1060],
    [392, 1090],
    [424, 1130],
    [456, 1280],
    [488, 1430],
    [520, 1450],
    [552, 1500],
  ]
  const y = (amount: number) => 314 - 0.08 * amount
  const line = points.map(([x, amount], i) => (i ? 'L' : 'M') + x + ' ' + y(amount)).join('')
  trend.setAttribute('d', line)
  area.setAttribute('d', line + 'V314H40Z')
  return (a: number, b: number) => {
    const k = 8 * (a + b),
      idx = Math.min(15, Math.floor(k))
    const amount = Math.round(points[idx][1] + (points[idx + 1][1] - points[idx][1]) * (k - idx))
    const x = 40 + k * 32
    chart.setAttribute('width', String(x - 34))
    dot.setAttribute('cx', String(x))
    dot.setAttribute('cy', String(y(amount)))
    dot.style.opacity = String(ramp(a, 0, 0.05))
    waiting.style.opacity = String(1 - ramp(a, 0, 0.27))
    label(feed, amount ? 'Report received' : 'Today')
    label(money, amount ? '₹' + amount.toLocaleString('en-IN') : 'Missing')
    label(roas, amount ? (amount / 1200).toFixed(2) + '×' : '—')
    roas.style.fill = amount >= 1200 ? '#486953' : '#292822'
  }
}

function assessment() {
  const ring = find('.completion'),
    count = find('.answered'),
    status = find('.status'),
    flag = find('.flag'),
    result = find('.result')
  const topics = many('.topic'),
    scores = many('.grade')
  return (a: number, b: number) => {
    ring.setAttribute('stroke-dashoffset', String(10 - 5 * (a + b)))
    label(count, Math.floor(5 * (a + b)) + '/10')
    ;[a, b].forEach((t, i) => {
      topics[i].setAttribute('stroke-dashoffset', String(1 - t * (i ? 1 : 0.8)))
      label(scores[i], t === 1 ? (i ? '5/5' : '4/5') : '—')
    })
    flag.style.opacity = String(ramp(b, 0.08, 0.48))
    flag.style.translate = `${10 * (1 - b)}px 0`
    result.style.opacity = String(ramp(b, 0.94, 1))
    label(status, b === 1 ? 'Submitted' : 'In progress')
  }
}

function messaging() {
  const outgoing = find('.outgoing'),
    received = find('.received'),
    draft = find('.draft'),
    packet = find('.packet'),
    delivered = find('.delivered'),
    send = find('.send-arrow')
  return (a: number, b: number) => {
    draft.style.opacity = String(1 - ramp(a, 0.15, 0.34))
    send.setAttribute(
      'transform',
      `translate(218 300) scale(${1 - 0.25 * Math.sin(Math.PI * a)}) translate(-218 -300)`,
    )
    const launch = ramp(a, 0.14, 0.86)
    outgoing.style.opacity = String(ramp(a, 0.14, 0.43))
    outgoing.style.translate = `0 ${105 * (1 - launch)}px`
    const t = (a + b) / 2
    packet.style.pointerEvents = t > 0.32 && t < 0.82 ? 'auto' : 'none'
    packet.style.opacity = String(ramp(t, 0.26, 0.45) * (1 - ramp(t, 0.65, 0.87)))
    packet.setAttribute(
      'transform',
      `translate(${230 + 150 * t} ${190 - 28 * Math.sin(Math.PI * t)}) rotate(${18 * t} )`,
    )
    received.style.opacity = String(ramp(b, 0.51, 0.9))
    received.style.translate = `${-24 * (1 - b)}px ${20 * (1 - b)}px`
    delivered.style.opacity = String(ramp(b, 0.8, 1))
  }
}

export function initPreviews() {
  const views = [expense(), revenue(), assessment(), messaging()]
  const steps = Array.from(document.querySelectorAll<HTMLElement>('.beats')).map((el) => [
    ...el.querySelectorAll('button'),
  ])
  return (p: number, reduce: boolean) => {
    previews.forEach(([start, mid, end], i) => {
      if (p < start - 1.85 || p > end + 1.85) return
      const phase = (from: number, to: number) =>
        reduce ? Number(p >= (from + to) / 2) : ramp(p, from + 0.08, to - 0.18)
      const a = phase(start, mid),
        b = phase(mid, end)
      views[i](a, b)
      steps[i].forEach((el, j) => {
        const t = a + b
        if (j === Math.round(t)) el.setAttribute('aria-current', 'step')
        else el.removeAttribute('aria-current')
        el.style.setProperty('--progress', String(Math.min(1, Math.max(0, t + 1 - j))))
      })
    })
  }
}
