import { useRef } from 'react'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { cn, hasFinePointer } from '../../lib/utils'

/**
 * A card that tilts in 3D towards the mouse, with a soft light that follows it.
 * Flat on touch screens and for visitors who prefer reduced motion.
 * Give the parent the `group` class to show the light only on hover.
 */
export default function TiltCard({ as = 'div', max = 8, glare = true, className, innerClassName, children, ...props }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const spring = { stiffness: 180, damping: 18, mass: 0.6 }
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring)
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring)
  const lightX = useTransform(px, (v) => `${v * 100}%`)
  const lightY = useTransform(py, (v) => `${v * 100}%`)
  const light = useMotionTemplate`radial-gradient(420px circle at ${lightX} ${lightY}, rgb(255 255 255 / 0.25), transparent 55%)`

  const active = !reduce && hasFinePointer()
  const Component = motion[as]

  return (
    <Component
      ref={ref}
      className={cn('group perspective', className)}
      onPointerMove={(event) => {
        if (!active || !ref.current) return
        const rect = ref.current.getBoundingClientRect()
        px.set((event.clientX - rect.left) / rect.width)
        py.set((event.clientY - rect.top) / rect.height)
      }}
      onPointerLeave={() => {
        px.set(0.5)
        py.set(0.5)
      }}
      {...props}
    >
      <motion.div
        style={active ? { rotateX, rotateY, transformStyle: 'preserve-3d' } : undefined}
        className={cn('relative h-full', innerClassName)}
      >
        {children}
        {active && glare && (
          <motion.div
            aria-hidden="true"
            style={{ background: light }}
            className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0 mix-blend-soft-light transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
      </motion.div>
    </Component>
  )
}
