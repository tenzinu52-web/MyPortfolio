import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, AtSign, Briefcase, GraduationCap, MapPin, User } from 'lucide-react'
import { site } from '../../data/site'
import { Icon, GithubIcon } from '../../lib/icons'
import { isRealEmail, isRealUrl, prettyUrl, showPlaceholder } from '../../lib/utils'
import Placeholder from '../ui/Placeholder'
import Reveal from '../ui/Reveal'
import Section from '../ui/Section'
import SectionHeading from '../ui/SectionHeading'
import TiltCard from '../ui/TiltCard'

const education = site.journey.find((entry) => entry.category === 'Education')

const FACTS = [
  { icon: User, label: 'Name', value: site.name },
  { icon: Briefcase, label: 'Role', value: site.role },
  { icon: MapPin, label: 'Based in', value: site.location },
  education && { icon: GraduationCap, label: 'Studying', value: `Computer Science, GCIT · ${education.period.replace(' to ', '–')}` },
  isRealEmail(site.email) && { icon: AtSign, label: 'Email', value: site.email, href: `mailto:${site.email}` },
  isRealUrl(site.socials.github) && {
    icon: GithubIcon,
    label: 'GitHub',
    value: prettyUrl(site.socials.github).replace('github.com/', '@'),
    href: site.socials.github,
  },
].filter(Boolean)

/** A small CSS cube that turns slowly, for depth around the photo. */
function Cube({ size = 56, className }) {
  const reduce = useReducedMotion()
  const half = size / 2
  const faces = [
    `rotateY(0deg) translateZ(${half}px)`,
    `rotateY(90deg) translateZ(${half}px)`,
    `rotateY(180deg) translateZ(${half}px)`,
    `rotateY(-90deg) translateZ(${half}px)`,
    `rotateX(90deg) translateZ(${half}px)`,
    `rotateX(-90deg) translateZ(${half}px)`,
  ]
  return (
    <motion.div
      aria-hidden="true"
      className={className}
      style={{ width: size, height: size, perspective: 600 }}
      animate={reduce ? undefined : { y: [0, -14, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
    >
      <motion.div
        className="preserve-3d relative size-full"
        initial={{ rotateX: -24, rotateY: 30 }}
        animate={reduce ? undefined : { rotateX: [-24, 336], rotateY: [30, 390] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
      >
        {faces.map((transform) => (
          <span
            key={transform}
            className="absolute inset-0 rounded-[10px] border border-line-strong bg-surface-strong backdrop-blur-md"
            style={{ transform }}
          />
        ))}
      </motion.div>
    </motion.div>
  )
}

function FloatingOrb({ className, delay = 0 }) {
  const reduce = useReducedMotion()
  return (
    <motion.span
      aria-hidden="true"
      className={className}
      animate={reduce ? undefined : { y: [0, -16, 0], x: [0, 6, 0] }}
      transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay }}
    />
  )
}

function PortraitCard() {
  return (
    <div className="relative mx-auto w-full max-w-md lg:mx-0">
      <Cube className="absolute -right-4 -top-6 z-20 sm:-right-8" />
      <FloatingOrb
        delay={1}
        className="absolute -bottom-6 -left-5 z-20 size-16 rounded-full bg-[radial-gradient(circle_at_30%_30%,#ffe0a3,#f0a31a_55%,#b86f00)] shadow-soft-lg"
      />
      <FloatingOrb
        delay={2.5}
        className="absolute -left-10 top-1/3 z-0 size-28 rounded-full border-[10px] border-line-strong"
      />

      <TiltCard max={7} className="relative z-10" innerClassName="preserve-3d">
        <div className="glass rounded-[2.25rem] p-3">
          <div className="relative overflow-hidden rounded-[1.75rem]">
            <img
              src={site.hero.portrait}
              alt={site.hero.portraitAlt}
              width="800"
              height="1000"
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/55 to-transparent" />
          </div>
        </div>

        {/* Name plate that sits in front of the photo in 3D. */}
        <div className="absolute inset-x-7 bottom-7" style={{ transform: 'translateZ(50px)' }}>
          <div className="glass glass-strong flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{site.name}</p>
              <p className="truncate text-sm text-muted">{site.role}</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-bg">
              <MapPin size={12} /> {site.location}
            </span>
          </div>
        </div>
      </TiltCard>
    </div>
  )
}

function Fact({ fact, index }) {
  const FactIcon = fact.icon
  const body = (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-solid text-ink transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-bg">
        <FactIcon size={17} />
      </span>
      <span className="min-w-0">
        <span className="block font-mono text-[10px] uppercase tracking-wider text-muted">{fact.label}</span>
        <span className="block truncate text-[15px] font-medium text-ink">{fact.value}</span>
      </span>
      {fact.href && (
        <ArrowUpRight size={16} className="ml-auto shrink-0 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
      )}
    </>
  )
  const classes =
    'glass group flex items-center gap-3.5 rounded-2xl p-3.5 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-soft-lg'
  return (
    <Reveal delay={0.05 * index}>
      {fact.href ? (
        <a
          href={fact.href}
          {...(fact.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className={classes}
        >
          {body}
        </a>
      ) : (
        <div className={classes}>{body}</div>
      )}
    </Reveal>
  )
}

export default function About() {
  const { about } = site
  return (
    <Section id="about">
      <div className="grid items-start gap-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <Reveal className="lg:sticky lg:top-28">
          <PortraitCard />
        </Reveal>

        <div>
          <SectionHeading index={1} eyebrow="About" title={about.title} />
          <Reveal as="p" delay={0.1} className="mt-8 text-balance text-2xl font-medium leading-snug tracking-tight text-ink sm:text-[1.7rem]">
            {about.lead}
          </Reveal>
          {about.paragraphs.map((paragraph, i) => (
            <Reveal as="p" key={i} delay={0.12 + i * 0.05} className="mt-5 text-pretty text-lg leading-relaxed text-muted">
              {paragraph}
            </Reveal>
          ))}
          {showPlaceholder(about, site) && (
            <Reveal className="mt-5">
              <Placeholder>Draft copy. Rewrite in your own words</Placeholder>
            </Reveal>
          )}

          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            {FACTS.map((fact, i) => (
              <Fact key={fact.label} fact={fact} index={i} />
            ))}
          </div>
        </div>
      </div>

      {/* Interests */}
      <div className="mt-24">
        <Reveal className="eyebrow">What I'm into</Reveal>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {about.interests.map((interest, i) => (
            <Reveal key={interest.title} delay={0.06 * i}>
              <TiltCard max={10} className="h-full">
                <div className="glass h-full rounded-3xl p-6">
                  <motion.span
                    whileHover={{ rotate: 12, scale: 1.08 }}
                    className="grid size-12 place-items-center rounded-2xl bg-ink text-bg shadow-soft"
                    style={{ transform: 'translateZ(30px)' }}
                  >
                    <Icon name={interest.icon} size={20} />
                  </motion.span>
                  <h3 className="mt-6 text-lg font-semibold tracking-tight text-ink">{interest.title}</h3>
                  <p className="mt-1.5 text-muted">{interest.text}</p>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  )
}
