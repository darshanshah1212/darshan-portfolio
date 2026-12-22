import { ramp, valleyPose } from './score'

// Offset in formation, apparent size and wing phase. Different wingbeats
// prevent the silhouettes from reading as copies of one moving image.
export const flock = [
  [0, 35, 0.64, 0.3],
  [21, 8, 0.82, 1.35],
  [38, 53, 0.68, 3.4],
  [62, 25, 1, 0.95],
  [85, 4, 0.71, 2.5],
]

// Bent leading and trailing edges. The wing tips lag the shoulders and
// flatten on the glide. Paths are local to the bird, independent of zoom.
export function wings(phase: number) {
  const stroke = Math.sin(phase)
  const outer = Math.sin(phase - 0.58)
  const tip = -4 - 8 * outer
  const wrist = -3 - 4 * stroke
  const span = 20 - 2.6 * stroke * stroke
  return `M -3 0 Q -9 ${wrist - 2} ${-span} ${tip + 2} Q -10 ${wrist - 5} 0 -2 Q 3 -4 4 -2 L 7 -1 L 4 -.5 Q 10 ${wrist - 5} ${span} ${tip - 1} Q 11 ${wrist - 2} 2 1 L -2 2 L -6 3 Z`
}

export function initValley() {
  const hills = document.getElementById('landscape')!
  const trees = document.getElementById('trees')!
  const sun = document.getElementById('sun')!
  const group = document.getElementById('flight')!
  const birds = Array.from(group.querySelectorAll('svg'))
  const paths = birds.map((b) => b.querySelector('path')!)
  const layer = (node: HTMLElement, x: number, y: number, scale: number, alpha: number) => {
    node.style.transform = `translate3d(${x * 100}%,${y * 100}%,0) scale(${scale})`
    node.style.opacity = String(alpha)
  }
  return (position: number, portrait: boolean, reduce: boolean) => {
    const p = reduce ? 0 : Math.min(position, 97.95)
    const { x, y, scale, opacity } = valleyPose(p, portrait)
    const quiet = reduce && position >= 12 && position < 94
    // Keep the distant sky and ridges steady relative to the nearer slopes.
    layer(hills, x * 0.64, y * 0.84, 1 + (scale - 1) * 0.64, quiet ? 0.2 : opacity)
    layer(trees, x, y, scale, quiet ? 0.14 : opacity * 0.86)
    const day = ramp(p, 0, 15) - ramp(p, 91, 98)
    sun.style.transform = `translate3d(${x * 22}vw,${y * 37 - 4 * Math.sin(p * 0.077)}vh,0)`
    sun.style.opacity = String(quiet ? 0 : 0.8 - day * 0.62)
    const rise = ramp(p, 0, 6)
    const cross = ramp(p, 0, 16)
    const journey = p / 98
    const glide = 0.48 * cross + 0.52 * journey
    const flightX = (portrait ? 9 : 15) + glide * (portrait ? 60 : 61)
    const flightY =
      (portrait ? 65 : 58) -
      (portrait ? 4 : 6) * Math.sin(Math.PI * rise) +
      (portrait ? 18 : 21) * day +
      (portrait ? 2 : 4) * Math.sin(glide * 9) -
      (portrait ? -6 : 10) * ramp(p, 92, 98)
    const bank = 4 * Math.sin(glide * 15) - 6 * Math.sin(p * 0.25)
    const distance = 1 + 0.13 * rise - 0.33 * day
    group.style.transform = `translate3d(${flightX}vw,${flightY}vh,0) rotate(${bank}deg) scale(${distance})`
    group.style.opacity = String(
      quiet ? 0 : (0.93 - 0.45 * day) * (1 - 0.63 * ramp(p, 71, 75) * (1 - ramp(p, 91, 96))),
    )
    birds.forEach((bird, i) => {
      const phase = flock[i][3]
      const beat = phase + p * (0.94 + 0.019 * i) + 0.8 * Math.sin(p * 0.89 + phase)
      const bank = 9 * Math.sin(p * 0.32 + phase)
      bird.style.transform = `translate3d(${Math.sin(phase + p * 0.23) * 14}%,${Math.sin(phase + p * 0.38) * 28}%,0) rotate(${bank}deg)`
      paths[i].setAttribute('d', wings(beat))
    })
  }
}
