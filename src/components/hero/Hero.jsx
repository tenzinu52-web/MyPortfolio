import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ArrowRight, Mail } from 'lucide-react'
import { site } from '../../data/site'
import { pointer } from '../../lib/pointer'
import { scrollToId } from '../../lib/scroll'
import { Icon, GithubIcon, LinkedinIcon } from '../../lib/icons'
import { cn, isRealUrl } from '../../lib/utils'
import { useTheme } from '../../hooks/useTheme'
import Button from '../ui/Button'

gsap.registerPlugin(useGSAP)

const HeroScene = lazy(() => import('./HeroScene'))

const cardText = (value) => value.replace('{projectCount}', String(site.portfolio.projects.length))

// Where each floating card sits around the 3D object, and how far it drifts with the mouse.
const CARD_SPOTS = [
  'left-[-2%] top-[12%] sm:left-[-4%]',
  'right-[-2%] top-[6%] sm:right-[-3%]',
  'right-[-1%] bottom-[16%] sm:right-[-5%]',
  'left-[0%] bottom-[8%] sm:left-[-2%]',
]
const DEPTHS = [22, -18, 26, -24]

function FloatingCard({ card, index, reduce }) {
  const x = useSpring(useTransform(pointer.x, (v) => v * DEPTHS[index]), { stiffness: 60, damping: 18 })
  const y = useSpring(useTransform(pointer.y, (v) => v * DEPTHS[index] * 0.7), { stiffness: 60, damping: 18 })
  return (
    <motion.div data-hero-card="" style={reduce ? undefined : { x, y }} className={cn('absolute z-10', CARD_SPOTS[index], index > 1 && 'max-sm:hidden')}>
      <motion.div
        animate={reduce ? undefined : { y: [0, -8, 0] }}
        transition={{ duration: 5 + index * 0.7, repeat: Infinity, ease: 'easeInOut', delay: index * 0.4 }}
        className="glass flex items-center gap-3 rounded-2xl py-2.5 pl-2.5 pr-4"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-ink text-bg">
          <Icon name={card.icon} size={16} strokeWidth={2} />
        </span>
        <span className="leading-tight">
          <span className="block font-mono text-[10px] uppercase tracking-wider text-muted">{card.label}</span>
          <span className="block whitespace-nowrap text-sm font-semibold text-ink">{cardText(card.value)}</span>
        </span>
      </motion.div>
    </motion.div>
  )
}

/** Shown while the 3D scene loads, and if WebGL isn't available. */
function StaticPortrait() {
  const [left, top, size] = site.hero.portraitCrop
  return (
    <div className="absolute inset-[17%] overflow-hidden rounded-full border-[6px] shadow-soft-lg" style={{ borderColor: "var(--solid)" }}>
      <img
        src={site.hero.portrait}
        alt=""
        className="absolute max-w-none"
        style={{ width: `${100 / size}%`, left: `${(-left / size) * 100}%`, top: `${(-top / size) * 100}%` }}
      />
    </div>
  )
}

function SocialRail() {
  const links = [
    { label: 'GitHub', href: site.socials.github, icon: GithubIcon },
    { label: 'LinkedIn', href: site.socials.linkedin, icon: LinkedinIcon },
    { label: 'Email', href: `mailto:${site.email}`, icon: Mail },
  ]
  return (
    <ul className="flex items-center gap-3" aria-label="Social links">
      {links.map(({ label, href, icon: LinkIcon }, i) => {
        const usable = href.startsWith('mailto:') || isRealUrl(href)
        return (
          <motion.li
            key={label}
            data-hero-fade=""
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.35 }}
          >
            {usable ? (
              <a
                href={href}
                {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                aria-label={label}
                className="glass grid size-11 place-items-center rounded-full text-ink transition-[transform,background-color,color] duration-300 hover:-translate-y-1 hover:bg-ink hover:text-bg"
              >
                <LinkIcon size={18} />
              </a>
            ) : (
              <span
                title={`Add your ${label} link in src/data/site.js`}
                className="grid size-11 cursor-not-allowed place-items-center rounded-full border border-dashed border-line-strong text-muted"
              >
                <LinkIcon size={18} />
                <span className="sr-only">{label} (not added yet)</span>
              </span>
            )}
          </motion.li>
        )
      })}
    </ul>
  )
}

export default function Hero({ ready }) {
  const root = useRef(null)
  const stage = useRef(null)
  const reduce = useReducedMotion()
  const { dark } = useTheme()
  const [inView, setInView] = useState(true)
  const [first, ...rest] = site.name.split(' ')
  const lines = [first, rest.join(' ')].filter(Boolean)

  // Stop rendering the 3D scene while it is scrolled out of view.
  useEffect(() => {
    const el = stage.current
    if (!el) return undefined
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: '100px' })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useGSAP(
    () => {
      if (reduce) return
      const chars = gsap.utils.toArray('[data-char]')
      const fades = gsap.utils.toArray('[data-hero-fade]')
      const cards = gsap.utils.toArray('[data-hero-card]')
      if (!ready) {
        gsap.set(chars, { yPercent: 110 })
        gsap.set(fades, { autoAlpha: 0, y: 24 })
        gsap.set(cards, { autoAlpha: 0, scale: 0.85 })
        return
      }
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .to(chars, { yPercent: 0, duration: 1.2, stagger: 0.035 }, 0.1)
        .to(fades, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.07 }, 0.35)
        .to(cards, { autoAlpha: 1, scale: 1, duration: 1, stagger: 0.12, ease: 'back.out(1.6)' }, 0.8)
    },
    { scope: root, dependencies: [ready, reduce] },
  )

  return (
    <section
      id="home"
      ref={root}
      className="relative flex min-h-[100svh] items-center overflow-hidden pb-20 pt-32 sm:pt-36 lg:pb-16"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:px-10">
        {/* Text */}
        <div className="relative z-10 max-w-2xl">
          <div data-hero-fade="" className="glass inline-flex items-center gap-2.5 rounded-full py-1.5 pl-2 pr-4 text-sm">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/60" />
              <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
            </span>
            <span className="font-medium text-ink">{site.role}</span>
            <span className="text-muted">· {site.location}</span>
          </div>

          <p data-hero-fade="" className="mt-8 text-lg text-muted">
            {site.hero.greeting}
          </p>
          <h1 aria-label={site.name} className="mt-1 text-[clamp(3.6rem,15vw,7.6rem)] font-semibold leading-[0.9] tracking-[-0.055em] text-ink">
            {lines.map((line, i) => (
              <span key={line} aria-hidden="true" className="block overflow-hidden pb-[0.06em]">
                {[...line].map((char, j) => (
                  <span key={j} data-char="" className={cn('inline-block', i === 1 && 'text-ink/35 dark:text-ink/40')}>
                    {char === ' ' ? ' ' : char}
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <p data-hero-fade="" className="mt-7 max-w-xl text-balance text-xl font-medium leading-snug tracking-tight text-ink-2 sm:text-2xl">
            {site.hero.tagline}
          </p>
          <p data-hero-fade="" className="mt-4 max-w-lg text-pretty leading-relaxed text-muted">
            {site.hero.bio}
          </p>

          <div data-hero-fade="" className="mt-9 flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={() => scrollToId('projects')}>
              View projects
              <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Button>
            <Button size="lg" variant="glass" onClick={() => scrollToId('contact')}>
              Get in touch
            </Button>
          </div>

          <div className="mt-10">
            <SocialRail />
          </div>
        </div>

        {/* 3D object */}
        <div ref={stage} className="relative mx-auto aspect-square w-full max-w-[min(620px,92vw)]">
          <div data-hero-fade="" className="absolute inset-0">
            <div aria-hidden="true" className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,var(--glow-a),transparent_65%)] blur-2xl" />
            <Suspense fallback={<StaticPortrait />}>
              <HeroScene dark={dark} reduce={reduce} active={inView} />
            </Suspense>
          </div>
          <span className="sr-only">{site.hero.portraitAlt}</span>
          {site.hero.cards.map((card, i) => (
            <FloatingCard key={card.label} card={card} index={i} reduce={reduce} />
          ))}
        </div>
      </div>

      <button
        type="button"
        data-hero-fade=""
        onClick={() => scrollToId('about')}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs text-muted transition-colors hover:text-ink sm:flex"
      >
        <span className="font-mono uppercase tracking-[0.2em]">Scroll</span>
        <span className="grid h-10 w-6 place-items-start justify-center rounded-full border border-line-strong p-1">
          <motion.span
            animate={reduce ? undefined : { y: [0, 14, 0], opacity: [1, 0.2, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="block size-1.5 rounded-full bg-ink"
          />
        </span>
      </button>
    </section>
  )
}
