import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { BookOpen, Briefcase, CalendarDays, FolderGit2, GraduationCap } from 'lucide-react'
import { site } from '../../data/site'
import { cn } from '../../lib/utils'
import Section from '../ui/Section'
import SectionHeading from '../ui/SectionHeading'
import TiltCard from '../ui/TiltCard'

const CATEGORY = {
  Education: { icon: GraduationCap, dot: 'bg-indigo-500' },
  'Client work': { icon: Briefcase, dot: 'bg-amber-500' },
  'Own projects': { icon: FolderGit2, dot: 'bg-teal-500' },
  Learning: { icon: BookOpen, dot: 'bg-rose-500' },
}

function Entry({ entry, index }) {
  const reduce = useReducedMotion()
  const category = CATEGORY[entry.category] ?? CATEGORY.Learning
  const CategoryIcon = category.icon
  const right = index % 2 === 1

  return (
    <li className="relative grid gap-6 pl-14 lg:grid-cols-2 lg:gap-16 lg:pl-0">
      {/* Node on the line */}
      <motion.span
        initial={reduce ? false : { scale: 0.4, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, margin: '0px 0px -30% 0px' }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        className="absolute left-0 top-6 z-10 grid size-10 place-items-center rounded-full border-4 border-bg bg-ink text-bg shadow-soft lg:left-1/2 lg:-translate-x-1/2"
      >
        <CategoryIcon size={16} />
      </motion.span>

      <motion.div
        initial={reduce ? false : { opacity: 0, x: right ? 60 : -60, rotateY: right ? -12 : 12 }}
        whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
        viewport={{ once: true, margin: '0px 0px -15% 0px' }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className={cn('perspective', right ? 'lg:col-start-2' : 'lg:col-start-1')}
      >
        <TiltCard max={6}>
          <article className="glass rounded-3xl p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 font-mono text-xs text-bg">
                <CalendarDays size={12} />
                {entry.period}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-line-strong px-3 py-1 text-xs font-medium text-ink-2">
                <span className={cn('size-1.5 rounded-full', category.dot)} />
                {entry.category}
              </span>
            </div>
            <h3 className="mt-5 text-balance text-xl font-semibold tracking-tight text-ink sm:text-2xl">{entry.title}</h3>
            <p className="mt-1 text-sm font-medium text-ink-2">{entry.org}</p>
            <p className="mt-4 text-pretty leading-relaxed text-muted">{entry.text}</p>
            {entry.tags?.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {entry.tags.map((tag) => (
                  <li key={tag} className="rounded-full bg-ink/[.05] px-3 py-1 text-xs font-medium text-ink-2 dark:bg-ink/[.08]">
                    {tag}
                  </li>
                ))}
              </ul>
            )}
          </article>
        </TiltCard>
      </motion.div>
    </li>
  )
}

export default function Journey() {
  const list = useRef(null)
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 75%', 'end 55%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 })

  return (
    <Section id="journey">
      <SectionHeading
        index={2}
        eyebrow="Journey"
        title="Experience & education"
        description="Where I'm studying, who I've built for, and how I got here."
        align="center"
      />

      <div ref={list} className="relative mx-auto mt-20 max-w-5xl">
        {/* The line, and its fill that grows as you scroll. */}
        <div aria-hidden="true" className="absolute bottom-0 left-5 top-0 w-px -translate-x-1/2 bg-line-strong lg:left-1/2">
          <motion.div style={{ scaleY: progress }} className="h-full w-full origin-top bg-gradient-to-b from-ink via-ink to-accent" />
        </div>

        <ol className="space-y-12 lg:space-y-16">
          {site.journey.map((entry, i) => (
            <Entry key={entry.title} entry={entry} index={i} />
          ))}
        </ol>
      </div>
    </Section>
  )
}
