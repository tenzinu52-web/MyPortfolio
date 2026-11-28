import { motion, useReducedMotion } from 'framer-motion'

/**
 * Fades and lifts its children into place the first time they scroll into view.
 * `delay` staggers siblings; `as` picks the element (div by default).
 */
export default function Reveal({ as = 'div', delay = 0, y = 28, className, children, ...props }) {
  const reduce = useReducedMotion()
  const Component = motion[as]
  return (
    <Component
      className={className}
      initial={reduce ? false : { opacity: 0, y, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
      {...props}
    >
      {children}
    </Component>
  )
}
