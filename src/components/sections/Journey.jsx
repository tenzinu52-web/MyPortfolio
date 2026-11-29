import { useEffect, useRef } from 'react'
import { animate, motion, useInView, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { BookOpen, Briefcase, FolderGit2, GraduationCap } from 'lucide-react'
import { site } from '../../data/site'
import { cn } from '../../lib/utils'
import CollegeText from '../ui/CollegeText'
import Section from '../ui/Section'
import SectionHeading from '../ui/SectionHeading'

const CATEGORY = {
  Education: GraduationCap,
  'Client work': Briefcase,
  'Own projects': FolderGit2,
  Learning: BookOpen,
}
const EASE = [0.16, 1, 0.3, 1]

/** Pulls the years out of a period like "2025 to 2029" or "2023 to present". */
function parsePeriod(period = '') {
  const years = period.match(/\d{4}/g) ?? []
  return { start: years[0] ? Number(years[0]) : null, end: years[1] ? Number(years[1]) : null, present: /present/i.test(period) }
}

/** A year that counts up to its value the first time it scrolls into view. */
function CountUp({ value }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -20% 0px' })
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!inView || reduce || !ref.current) return undefined
    const el = ref.current
    const controls = animate(value - 18, value, {
      duration: 1.4,
      ease: EASE,
      onUpdate: (v) => {
        el.textContent = String(Math.round(v))
      },
    })
    return () => controls.stop()
  }, [inView, reduce, value])
  return <span ref={ref}>{value}</span>
}

/** The title, revealed word by word from under a mask. */
function MaskedTitle({ text }) {
  const reduce = useReducedMotion()
  return (
    <h3 className="text-balance text-2xl font-semibold leading-[1.1] tracking-[-0.03em] text-ink transition-transform duration-500 group-hover:translate-x-1.5 sm:text-[2rem]">
      {text.split(' ').map((word, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block"
            initial={reduce ? false : { y: '105%' }}
            whileInView={{ y: '0%' }}
            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.15 + i * 0.05 }}
          >
            {word}
            {' '}
          </motion.span>
        </span>
      ))}
    </h3>
  )
}

function Entry({ entry, index }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const lit = useInView(ref, { once: true, margin: '0px 0px -35% 0px' })
  const CategoryIcon = CATEGORY[entry.category] ?? BookOpen
  const { start, end, present } = parsePeriod(entry.period)

  return (
    <li ref={ref} className="group relative grid gap-x-16 gap-y-4 py-10 pl-12 sm:py-12 lg:grid-cols-[11rem_1fr] lg:pl-0">
      {/* Dot on the line: lights up gold with a ripple when the row comes into view */}
      <span aria-hidden="true" className="absolute left-[0.65rem] top-[3.4rem] -translate-x-1/2 sm:top-[3.9rem] lg:left-[13rem]">
        <span
          className={cn(
            'relative block size-3.5 rounded-full border-2 transition-[background-color,border-color,transform] duration-700 group-hover:scale-125',
            lit ? 'border-accent bg-accent' : 'border-line-strong bg-bg',
          )}
        />
        {lit && !reduce && (
          <motion.span
            className="absolute inset-0 rounded-full border border-accent"
            initial={{ scale: 1, opacity: 0.9 }}
            animate={{ scale: 3.2, opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        )}
      </span>

      {/* Year */}
      <div className="lg:pt-1 lg:text-right">
        <p className="font-mono text-[2.4rem] font-medium leading-none tracking-[-0.04em] text-ink tabular-nums sm:text-5xl">
          {start ? <CountUp value={start} /> : present ? 'Now' : String(index + 1).padStart(2, '0')}
        </p>
        <p className="mt-2 font-mono text-xs uppercase tracking-[0.16em] text-muted">
          {end ? `to ${end}` : start && present ? 'to now' : !start && import.meta.env.DEV ? 'add year in site.js' : ' '}
        </p>
      </div>

      {/* Details */}
      <div className="max-w-2xl">
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -15% 0px' }}
          transition={{ duration: 0.7, ease: EASE }}
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-accent"
        >
          <CategoryIcon size={13} />
          {entry.category}
        </motion.p>

        <div className="mt-3">
          <MaskedTitle text={entry.title} />
        </div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -15% 0px' }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
        >
          <p className="mt-2 text-sm font-medium text-ink-2">
            <CollegeText>{entry.org}</CollegeText>
          </p>
          <p className="mt-4 text-pretty leading-relaxed text-muted">{entry.text}</p>
        </motion.div>

        {entry.tags?.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {entry.tags.map((tag, i) => (
              <motion.li
                key={tag}
                initial={reduce ? false : { opacity: 0, scale: 0.8, y: 6 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.5 + i * 0.07 }}
                className="rounded-full border border-line-strong px-3 py-1 font-mono text-[11px] text-ink-2 transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-bg"
              >
                {tag}
              </motion.li>
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}

export default function Journey() {
  const list = useRef(null)
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 70%', 'end 60%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 })

  return (
    <Section id="journey">
      <SectionHeading
        index={2}
        eyebrow="Journey"
        title="How I got here"
        description="From my first HTML page to client sites in Bangkok and a degree at GCIT."
      />

      <div ref={list} className="relative mt-14 border-t border-line-strong">
        {/* The line, with a gold fill that draws down as you scroll */}
        <div aria-hidden="true" className="absolute bottom-0 left-[0.65rem] top-0 w-px -translate-x-1/2 bg-line-strong lg:left-[13rem]">
          <motion.div style={{ scaleY: progress }} className="h-full w-full origin-top bg-gradient-to-b from-ink via-accent to-accent" />
        </div>

        <ol className="divide-y divide-line">
          {site.journey.map((entry, i) => (
            <Entry key={entry.title} entry={entry} index={i} />
          ))}
        </ol>
      </div>
    </Section>
  )
}
