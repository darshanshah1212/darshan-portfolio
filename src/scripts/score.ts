export const chapters = [
  'Who I am',
  'Services',
  'AI in action',
  'Tools & workflow',
  'Journey',
  'Selected work',
  'Contact',
]
export const starts = [0, 12, 25, 43, 60.5, 72, 94]
// Three seekable, stable frames per product. Leave room for the wipes.
export const previews = [
  [73.5, 75, 76.5],
  [78.5, 80.25, 82],
  [84, 85.75, 87.5],
  [89.5, 91.25, 93],
]
export const works = previews.map(([start]) => start)
export const toolStops = [44.8, 46.4, 48.1, 49.8]
export const processStops = [53, 55, 57, 59]
export const seeks = [0, 15, 27, toolStops[0], 62.5, works[0], 100]
export const marks = {
  introduction: 0,
  generative: 15,
  automation: 19,
  product: 22,
  speech: 27,
  image: 31.5,
  record: 35.7,
  question: 40.5,
  interface: toolStops[0],
  api: toolStops[1],
  intelligence: toolStops[2],
  data: toolStops[3],
  plan: processStops[0],
  build: processStops[1],
  test: processStops[2],
  release: processStops[3],
  education: seeks[4],
  employment: 67.5,
  reveal: 71.25,
  traxpend: works[0],
  split: previews[0][1],
  synced: previews[0][2],
  revenue: works[1],
  partial: previews[1][1],
  reported: previews[1][2],
  interview: works[2],
  functions: previews[2][1],
  submitted: previews[2][2],
  messaging: works[3],
  sent: previews[3][1],
  delivered: previews[3][2],
  contact: 98,
  end: 100,
}
export const cuts = [12, 25, 43, 51.5, 60.5, 65, 70, 72, 77.5, 83, 88.5, 94]
export const rests = [
  0,
  15,
  27,
  marks.interface,
  marks.plan,
  marks.education,
  marks.employment,
  71.25,
  ...works,
  100,
]
export function ramp(x: number, a: number, b: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// Keep the gallery closed until 72%. All other transitions straddle a cut.
export function transitionSpan(cut: number): [number, number] {
  if (cut === 72) return [72, 73.4]
  const radius = cut >= 72 ? 0.9 : cut === 70 ? 1.05 : cut >= 43 ? 1.4 : 2
  return [cut - radius, cut + radius]
}

// A continuous track across the same ink painting. Horizontal offsets are
// fractions of the available crop, so the image edges never enter the frame.
export function valleyPose(p: number, portrait: boolean) {
  // Settle just before 98% so rounding a fractional scroll pixel still lands on the hold.
  if (p >= 97.95) p = 98
  const travel = Math.min(p / 98, 1)
  const pan = travel * 0.62 + ramp(travel, 0, 1) * 0.38
  const depth = ramp(p, 0, 16) * (1 - ramp(p, 87, 98))
  const zoom = depth * (portrait ? 0.085 : 0.23)
  const x = -(portrait ? 0.39 * pan : 0) - zoom * (0.34 + 0.66 * pan)
  const reading = ramp(p, 0, 16) * (1 - ramp(p, 91, 98))
  // Lift the horizon through the introduction to the gallery.
  const lift = ramp(p, 64, 71) * (1 - ramp(p, 71, 76))
  const y = reading * ((portrait ? 0.185 : 0.21) + 0.027 * Math.sin(pan * Math.PI * 3) - 0.128 * lift)
  return { x, y, scale: 1 + zoom, opacity: 1 - reading * (0.51 - 0.28 * lift) }
}
