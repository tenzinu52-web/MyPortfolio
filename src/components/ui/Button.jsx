import { motion, useReducedMotion, useSpring } from 'framer-motion'
import { cn, hasFinePointer, isUsableHref } from '../../lib/utils'

const base =
  'group relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-[background-color,color,box-shadow,border-color] duration-300'

const variants = {
  primary: 'bg-ink text-bg shadow-soft hover:shadow-soft-lg',
  glass: 'glass text-ink hover:bg-surface-strong',
  outline: 'border border-line-strong text-ink hover:border-ink hover:bg-ink hover:text-bg',
}

const sizes = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-12 px-6 text-[15px]',
  lg: 'h-14 px-7 text-base',
}

/** Pulls gently towards the mouse while hovered. */
function useMagnet(strength = 0.25) {
  const reduce = useReducedMotion()
  const x = useSpring(0, { stiffness: 220, damping: 16 })
  const y = useSpring(0, { stiffness: 220, damping: 16 })
  if (reduce || !hasFinePointer()) return {}
  return {
    style: { x, y },
    onPointerMove: (event) => {
      const rect = event.currentTarget.getBoundingClientRect()
      x.set((event.clientX - rect.left - rect.width / 2) * strength)
      y.set((event.clientY - rect.top - rect.height / 2) * strength)
    },
    onPointerLeave: () => {
      x.set(0)
      y.set(0)
    },
  }
}

/**
 * A pill button. With `href` it renders a link; external links open in a new tab.
 * A link whose address is empty or still a placeholder renders as a disabled pill instead.
 */
export default function Button({
  href,
  variant = 'primary',
  size = 'md',
  magnetic = true,
  className,
  children,
  disabledLabel,
  ...props
}) {
  const magnet = useMagnet()
  const classes = cn(base, variants[variant], sizes[size], className)
  const motionProps = magnetic ? magnet : {}

  if (href !== undefined) {
    const usable = href.startsWith('mailto:') || href.startsWith('#') || isUsableHref(href)
    if (!usable) {
      return (
        <span
          className={cn(base, sizes[size], 'cursor-not-allowed border border-dashed border-line-strong text-muted', className)}
          title="Add this link in src/data/site.js"
          aria-disabled="true"
        >
          {disabledLabel ?? children}
        </span>
      )
    }
    const external = /^https?:/.test(href)
    return (
      <motion.a
        href={href}
        className={classes}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...motionProps}
        {...props}
      >
        {children}
        {external && <span className="sr-only"> (opens in a new tab)</span>}
      </motion.a>
    )
  }

  return (
    <motion.button type="button" className={classes} {...motionProps} {...props}>
      {children}
    </motion.button>
  )
}
