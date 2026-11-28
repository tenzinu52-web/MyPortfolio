import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useSpring } from 'framer-motion'
import { pointer } from '../../lib/pointer'
import { hasFinePointer, prefersReducedMotion } from '../../lib/utils'

const INTERACTIVE = 'a, button, [role="button"], label, summary, [data-cursor]'

/**
 * A dot that tracks the mouse exactly, and a ring that follows with a little lag.
 * The ring grows over anything clickable and shows a word over [data-cursor="Word"].
 * Desktop only; touch screens and reduced-motion visitors keep the normal pointer.
 */
export default function Cursor() {
  const [enabled] = useState(() => hasFinePointer() && !prefersReducedMotion())
  const [hover, setHover] = useState(false)
  const [label, setLabel] = useState('')
  const [visible, setVisible] = useState(false)
  const [down, setDown] = useState(false)
  const ringX = useSpring(pointer.clientX, { stiffness: 420, damping: 34, mass: 0.5 })
  const ringY = useSpring(pointer.clientY, { stiffness: 420, damping: 34, mass: 0.5 })

  useEffect(() => {
    if (!enabled) return undefined
    const root = document.documentElement
    root.classList.add('has-cursor')

    const onOver = (event) => {
      const target = event.target.closest?.(INTERACTIVE)
      setHover(Boolean(target))
      setLabel(target?.getAttribute('data-cursor') || '')
    }
    const onMove = () => setVisible(true)
    const onLeave = () => setVisible(false)
    const onDown = () => setDown(true)
    const onUp = () => setDown(false)

    window.addEventListener('pointerover', onOver)
    window.addEventListener('pointermove', onMove, { once: true })
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('pointerenter', onMove)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    return () => {
      root.classList.remove('has-cursor')
      window.removeEventListener('pointerover', onOver)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('pointerenter', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
    }
  }, [enabled])

  if (!enabled) return null

  const size = label ? 84 : hover ? 56 : 34

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[400]" style={{ opacity: visible ? 1 : 0, transition: 'opacity .3s' }}>
      <motion.div
        className="absolute left-0 top-0 grid place-items-center rounded-full border-[1.5px]"
        style={{ x: ringX, y: ringY, translateX: '-50%', translateY: '-50%' }}
        animate={{
          width: size,
          height: size,
          scale: down ? 0.85 : 1,
          backgroundColor: label ? 'var(--ink)' : 'rgba(0,0,0,0)',
          borderColor: label ? 'var(--ink)' : hover ? 'var(--ink)' : 'var(--line-strong)',
        }}
        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      >
        <AnimatePresence>
          {label && (
            <motion.span
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              className="text-xs font-medium text-bg"
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
      <motion.div
        className="absolute left-0 top-0 size-1.5 rounded-full bg-ink"
        style={{ x: pointer.clientX, y: pointer.clientY, translateX: '-50%', translateY: '-50%' }}
        animate={{ scale: hover ? 0 : 1 }}
      />
    </div>
  )
}
