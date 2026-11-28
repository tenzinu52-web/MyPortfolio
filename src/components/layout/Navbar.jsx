import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { site } from '../../data/site'
import { scrollToId } from '../../lib/scroll'
import { cn } from '../../lib/utils'
import { useActiveSection } from '../../hooks/useActiveSection'
import { useTheme } from '../../hooks/useTheme'

const IDS = site.nav.map((item) => item.id)

export function ThemeToggle({ className }) {
  const { dark, toggle } = useTheme()
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'relative grid size-10 place-items-center overflow-hidden rounded-full text-ink transition-colors hover:bg-ink/[.06]',
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={dark ? 'moon' : 'sun'}
          initial={{ y: 18, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -18, rotate: 90, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="grid place-items-center"
        >
          {dark ? <Moon size={18} /> : <Sun size={18} />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}

export default function Navbar({ ready }) {
  const active = useActiveSection(IDS)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (id) => (event) => {
    event.preventDefault()
    setOpen(false)
    scrollToId(id)
  }

  return (
    <motion.header
      initial={{ y: -90, opacity: 0 }}
      animate={ready ? { y: 0, opacity: 1 } : undefined}
      transition={{ duration: 1, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-5"
    >
      <nav
        aria-label="Main"
        className={cn(
          'glass relative flex w-full max-w-[860px] items-center justify-between gap-2 rounded-full p-1.5 transition-shadow duration-500 md:w-auto md:justify-start',
          scrolled && 'shadow-soft-lg',
        )}
      >
        <a
          href="#home"
          onClick={go('home')}
          aria-label={`${site.name}, back to top`}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-sm font-semibold tracking-tight text-bg"
        >
          {site.initials}
        </a>

        <ul className="hidden items-center md:flex">
          {site.nav.map((item) => {
            const isActive = active === item.id
            return (
              <li key={item.id} className="relative">
                <a
                  href={`#${item.id}`}
                  onClick={go(item.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'relative z-10 block rounded-full px-4 py-2.5 text-sm font-medium transition-colors duration-300',
                    isActive ? 'text-bg' : 'text-muted hover:text-ink',
                  )}
                >
                  {item.label}
                </a>
                {isActive && (
                  <motion.span
                    layoutId="nav-active"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-ink"
                  />
                )}
              </li>
            )
          })}
        </ul>

        <div className="flex items-center md:ml-1 md:border-l md:border-line md:pl-1">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-ink/[.06] md:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="glass glass-strong absolute inset-x-0 top-[calc(100%+10px)] origin-top rounded-3xl p-2 md:hidden"
            >
              <ul>
                {site.nav.map((item, i) => (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * i, duration: 0.35 }}
                  >
                    <a
                      href={`#${item.id}`}
                      onClick={go(item.id)}
                      className={cn(
                        'flex items-center justify-between rounded-2xl px-4 py-3.5 text-lg font-medium',
                        active === item.id ? 'bg-ink text-bg' : 'text-ink hover:bg-ink/[.05]',
                      )}
                    >
                      {item.label}
                      <span className="font-mono text-xs opacity-60">0{i + 1}</span>
                    </a>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </motion.header>
  )
}
