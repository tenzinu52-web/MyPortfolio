import { useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ArrowRight, Mail } from 'lucide-react'
import { site } from '../../data/site'
import { scrollToId } from '../../lib/scroll'
import { GithubIcon, InstagramIcon } from '../../lib/icons'
import { cn, isRealUrl } from '../../lib/utils'
import IdBadge from './IdBadge'
import CollegeText from '../ui/CollegeText'
import Button from '../ui/Button'

gsap.registerPlugin(useGSAP)

function SocialRail() {
  const links = [
    { label: 'GitHub', href: site.socials.github, icon: GithubIcon },
    { label: 'Instagram', href: site.socials.instagram, icon: InstagramIcon },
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
  const reduce = useReducedMotion()
  const [first, ...rest] = site.name.split(' ')
  const lines = [first, rest.join(' ')].filter(Boolean)

  useGSAP(
    () => {
      if (reduce) return
      const chars = gsap.utils.toArray('[data-char]')
      const fades = gsap.utils.toArray('[data-hero-fade]')
      if (!ready) {
        gsap.set(chars, { yPercent: 110 })
        gsap.set(fades, { autoAlpha: 0, y: 24 })
        return
      }
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .to(chars, { yPercent: 0, duration: 1.2, stagger: 0.035 }, 0.1)
        .to(fades, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.07 }, 0.35)
    },
    { scope: root, dependencies: [ready, reduce] },
  )

  return (
    <section
      id="home"
      ref={root}
      className="relative flex min-h-[100svh] items-center overflow-hidden pb-20 pt-28 sm:pt-32 lg:pb-16"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:px-10">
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
            <CollegeText>{site.hero.bio}</CollegeText>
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

        {/* ID badge on a lanyard. On smaller screens it comes first, so the lanyard never crosses the text. */}
        <div className="max-lg:order-first max-lg:pb-4">
          <IdBadge ready={ready} reduce={reduce} />
        </div>
      </div>

      <button
        type="button"
        data-hero-fade=""
        onClick={() => scrollToId('about')}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs text-muted transition-colors hover:text-ink lg:flex"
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
