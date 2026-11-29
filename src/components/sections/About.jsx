import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, AtSign, Briefcase, GraduationCap, MapPin, User } from 'lucide-react'
import { site } from '../../data/site'
import { Icon, GithubIcon } from '../../lib/icons'
import { isRealEmail, isRealUrl, prettyUrl, showPlaceholder } from '../../lib/utils'
import CollegeText from '../ui/CollegeText'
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
  education && { icon: GraduationCap, label: 'Studying', value: `Computer Science, GCIT · ${education.period.replace(' to ', '–')}`, href: site.college?.url },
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

/** A simple outlined icon, the same as the contact list; it turns gold on hover. */
function IconTile({ icon: TileIcon }) {
  return (
    <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-solid text-ink transition-[background-color,border-color,color] duration-500 group-hover:border-white/15 group-hover:bg-white/5 group-hover:text-[#e7b54a]">
      <TileIcon size={18} />
    </span>
  )
}

/** A fact card, styled like the skill cards: light, and black-and-gold on hover. */
function Fact({ fact, index }) {
  const ease = 'duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]'
  const body = (
    <>
      <span
        aria-hidden="true"
        className={`absolute inset-0 origin-bottom scale-y-0 rounded-[inherit] bg-[#0f0f12] transition-transform group-hover:scale-y-100 group-focus-visible:scale-y-100 ${ease}`}
      />
      <span className="relative">
        <IconTile icon={fact.icon} />
      </span>
      <span className="relative min-w-0 flex-1">
        <span className={`block font-mono text-[10px] uppercase tracking-[0.16em] text-muted transition-colors group-hover:text-[#e7b54a] ${ease}`}>
          {String(index + 1).padStart(2, '0')} · {fact.label}
        </span>
        <span className={`mt-0.5 block break-words text-[15px] font-medium leading-snug text-ink transition-colors group-hover:text-white ${ease}`}>
          {fact.value}
        </span>
      </span>
      {fact.href && (
        <span
          className={`relative grid size-8 shrink-0 place-items-center rounded-full border border-line-strong text-muted transition-[border-color,color,transform] group-hover:rotate-45 group-hover:border-[#e7b54a]/50 group-hover:text-[#e7b54a] ${ease}`}
        >
          <ArrowUpRight size={15} />
        </span>
      )}
    </>
  )
  const classes =
    'glass group relative flex h-full items-center gap-4 overflow-hidden rounded-[22px] p-4 outline-none transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-soft-lg'
  return (
    <Reveal delay={0.05 * index} className="h-full">
      {fact.href ? (
        <a
          href={fact.href}
          {...(fact.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className={classes}
        >
          {body}
        </a>
      ) : (
        <div tabIndex={0} className={classes}>
          {body}
        </div>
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
              <CollegeText>{paragraph}</CollegeText>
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

      {/* Interests: an editorial index. Hovering a row fills it with ink. */}
      <div className="mt-24">
        <Reveal className="flex items-end justify-between gap-4">
          <span className="eyebrow">What I'm into</span>
          <span className="font-mono text-xs text-muted">{String(about.interests.length).padStart(2, '0')} topics</span>
        </Reveal>
        <ul className="mt-6 border-t border-line-strong">
          {about.interests.map((interest, i) => (
            <Reveal as="li" key={interest.title} delay={0.06 * i} className="group relative overflow-hidden border-b border-line-strong">
              <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 bg-ink transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100" />
              <div className="relative grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 gap-y-2 px-1 py-6 transition-colors duration-300 sm:grid-cols-[4rem_minmax(0,1.1fr)_minmax(0,1fr)_auto] sm:gap-x-6 sm:px-3 sm:py-8">
                <span className="font-mono text-sm text-muted transition-colors duration-300 group-hover:text-accent">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="text-[clamp(1.4rem,3.6vw,2.6rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-ink transition-[color,transform] duration-500 group-hover:translate-x-2 group-hover:text-bg">
                  {interest.title}
                </h3>
                <p className="col-start-2 row-start-2 text-pretty text-muted transition-colors duration-300 group-hover:text-bg/70 sm:col-start-3 sm:row-start-1">
                  {interest.text}
                </p>
                <span className="col-start-3 row-start-1 grid size-11 place-items-center rounded-full border border-line-strong text-ink transition-[background-color,border-color,color,transform] duration-500 group-hover:rotate-[-20deg] group-hover:border-transparent group-hover:bg-accent group-hover:text-[#111114] sm:col-start-4 sm:size-12">
                  <Icon name={interest.icon} size={18} />
                </span>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  )
}
