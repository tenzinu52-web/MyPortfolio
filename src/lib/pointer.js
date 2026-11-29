import { motionValue } from 'framer-motion'

/**
 * The mouse position across the window, as -1…1 on each axis (0 is the centre).
 * One listener feeds every parallax layer, the 3D scene and the cursor.
 */
export const pointer = {
  x: motionValue(0),
  y: motionValue(0),
  clientX: motionValue(-100),
  clientY: motionValue(-100),
}

let started = false
export function startPointer() {
  if (started || typeof window === 'undefined') return
  started = true
  const track = (event) => {
    pointer.clientX.set(event.clientX)
    pointer.clientY.set(event.clientY)
    pointer.x.set((event.clientX / window.innerWidth) * 2 - 1)
    pointer.y.set((event.clientY / window.innerHeight) * 2 - 1)
  }
  window.addEventListener('pointermove', track, { passive: true })
  // A tap on a touch screen has no move before it, so track the press too.
  window.addEventListener('pointerdown', track, { passive: true })
}
