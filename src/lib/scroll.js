import Lenis from 'lenis'
import { prefersReducedMotion } from './utils'

let lenis = null

/** Starts Lenis smooth scrolling, unless the visitor prefers reduced motion. */
export function startSmoothScroll() {
  if (lenis || prefersReducedMotion()) return lenis
  lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 })
  const raf = (time) => {
    lenis?.raf(time)
    requestAnimationFrame(raf)
  }
  requestAnimationFrame(raf)
  return lenis
}

export const getLenis = () => lenis

/** Scrolls to a section by id, leaving room for the floating nav. */
export function scrollToId(id, { immediate = false } = {}) {
  const target = id === 'home' ? 0 : document.getElementById(id)
  if (target === null) return
  if (lenis) {
    lenis.scrollTo(target, { offset: id === 'home' ? 0 : -24, immediate, duration: 1.4 })
  } else {
    const top = target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY - 24
    window.scrollTo({ top, behavior: immediate || prefersReducedMotion() ? 'auto' : 'smooth' })
  }
  if (history.replaceState) history.replaceState(null, '', id === 'home' ? ' ' : `#${id}`)
}

/** Pauses page scrolling, e.g. while a dialog is open. */
export function lockScroll(locked) {
  if (lenis) (locked ? lenis.stop() : lenis.start())
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}
