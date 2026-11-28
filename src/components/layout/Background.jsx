import { motion, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { pointer } from '../../lib/pointer'

/** The page backdrop: a fading dot grid and two soft glows that drift and follow the mouse a little. */
export default function Background() {
  const reduce = useReducedMotion()
  const x = useSpring(useTransform(pointer.x, (v) => v * -30), { stiffness: 40, damping: 20 })
  const y = useSpring(useTransform(pointer.y, (v) => v * -30), { stiffness: 40, damping: 20 })

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="dot-grid absolute inset-0" />
      <motion.div style={reduce ? undefined : { x, y }} className="absolute inset-0">
        <div
          className="absolute -left-[10%] -top-[15%] size-[55vmax] rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, var(--glow-a), transparent 62%)', animation: 'drift 22s ease-in-out infinite' }}
        />
        <div
          className="absolute -bottom-[25%] -right-[15%] size-[60vmax] rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, var(--glow-b), transparent 62%)', animation: 'drift 28s ease-in-out infinite reverse' }}
        />
      </motion.div>
      {/* A faint vignette keeps the edges calm. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,var(--bg)_100%)] opacity-70" />
    </div>
  )
}
