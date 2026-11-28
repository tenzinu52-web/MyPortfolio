import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, Monitor, Smartphone, X } from 'lucide-react'
import { site, slugify } from '../../data/site'
import { GithubIcon } from '../../lib/icons'
import { lockScroll } from '../../lib/scroll'
import { cn, hostname, isRealUrl } from '../../lib/utils'
import Button from '../ui/Button'
import Placeholder from '../ui/Placeholder'
import Reveal from '../ui/Reveal'
import Section from '../ui/Section'
import SectionHeading from '../ui/SectionHeading'
import TiltCard from '../ui/TiltCard'

const projects = site.portfolio.projects.map((project) => {
  const slug = slugify(project.title)
  return {
    ...project,
    slug,
    image: project.image ?? `/projects/${slug}.webp`,
    mobileImage: project.mobileImage ?? `/projects/${slug}-mobile.webp`,
  }
})

/*
 * Each card gets its own composition: where the browser and phone sit, and how they lean.
 * `span` places the card in the bento grid.
 */
const LAYOUTS = [
  {
    span: 'md:col-span-2 lg:col-span-4',
    browser: 'left-[6%] top-[12%] w-[72%] -rotate-[2deg]',
    phone: 'right-[6%] bottom-[-8%] w-[22%] rotate-[4deg]',
  },
  {
    span: 'lg:col-span-2',
    browser: 'left-[-8%] top-[10%] w-[100%] rotate-[-4deg]',
    phone: 'left-1/2 bottom-[-14%] w-[46%] -translate-x-1/2 rotate-[-2deg]',
  },
  {
    span: 'lg:col-span-2',
    browser: 'right-[-8%] top-[12%] w-[100%] rotate-[4deg]',
    phone: 'left-[10%] bottom-[-12%] w-[42%] rotate-[-5deg]',
  },
  {
    span: 'md:col-span-2 lg:col-span-4',
    browser: 'right-[6%] top-[12%] w-[72%] rotate-[2deg]',
    phone: 'left-[6%] bottom-[-8%] w-[22%] -rotate-[4deg]',
  },
  {
    span: 'md:col-span-2 lg:col-span-6',
    browser: 'left-1/2 top-[11%] w-[62%] -translate-x-1/2',
    phone: 'right-[9%] bottom-[-10%] w-[15%] rotate-[5deg]',
  },
]

function BrowserFrame({ project, className, eager }) {
  return (
    <div className={cn('overflow-hidden rounded-xl border border-black/10 bg-white shadow-soft-lg dark:border-white/10 dark:bg-neutral-900', className)}>
      <div className="flex h-7 items-center gap-1.5 border-b border-black/5 bg-neutral-100 px-3 dark:border-white/5 dark:bg-neutral-800">
        <span className="size-2 rounded-full bg-[#ff5f57]" />
        <span className="size-2 rounded-full bg-[#febc2e]" />
        <span className="size-2 rounded-full bg-[#28c840]" />
        <span className="mx-auto max-w-[60%] truncate rounded-md bg-white px-3 py-0.5 font-mono text-[10px] text-neutral-500 dark:bg-neutral-700 dark:text-neutral-300">
          {hostname(project.demo)}
        </span>
      </div>
      <div className="overflow-hidden">
        <img
          src={project.image}
          alt=""
          width="1440"
          height="900"
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="aspect-[16/10] w-full object-cover object-top transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]"
        />
      </div>
    </div>
  )
}

function PhoneFrame({ project, className }) {
  return (
    <div className={cn('rounded-[1.4rem] border-[5px] border-neutral-900 bg-neutral-900 shadow-soft-lg ring-1 ring-white/10', className)}>
      <div className="relative overflow-hidden rounded-[1rem]">
        <span className="absolute left-1/2 top-1.5 z-10 h-1.5 w-1/3 -translate-x-1/2 rounded-full bg-neutral-900" />
        <img
          src={project.mobileImage}
          alt=""
          width="780"
          height="1688"
          loading="lazy"
          decoding="async"
          className="aspect-[390/844] w-full object-cover object-top"
        />
      </div>
    </div>
  )
}

function ProjectCard({ project, index, onOpen }) {
  const layout = LAYOUTS[index % LAYOUTS.length]
  const tall = index === 1 || index === 2

  return (
    <Reveal delay={0.06 * (index % 2)} className={cn('h-full', layout.span)}>
      <TiltCard max={5} className="h-full">
        <article className="glass flex h-full flex-col overflow-hidden rounded-[2rem]">
          {/* Preview */}
          <button
            type="button"
            onClick={() => onOpen(index)}
            data-cursor="View"
            aria-label={`Open a closer look at ${project.title}`}
            className={cn(
              'relative block w-full overflow-hidden text-left',
              tall ? 'aspect-[4/3.4] lg:aspect-auto lg:flex-1' : 'aspect-[16/10] sm:aspect-[16/9]',
              index === 4 && 'lg:aspect-[21/8]',
            )}
            style={{
              background: `radial-gradient(120% 90% at 50% 0%, ${project.accent}38, transparent 60%), radial-gradient(80% 70% at 100% 100%, ${project.accent}26, transparent 70%)`,
            }}
          >
            <span aria-hidden="true" className="dot-grid absolute inset-0 opacity-60" />
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 size-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
              style={{ background: `${project.accent}40` }}
            />

            <span className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-2">
              <BrowserFrame project={project} eager={index === 0} className={cn('absolute', layout.browser)} />
            </span>
            <span className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-5 group-hover:translate-x-1">
              <PhoneFrame project={project} className={cn('absolute', layout.phone)} />
            </span>

            {/* Floating info that appears on hover */}
            <span className="absolute left-4 top-4 flex flex-col items-start gap-1.5">
              <span className="glass glass-strong rounded-full px-3 py-1 text-xs font-medium text-ink">
                {project.kind === 'client' ? 'Client project' : 'Own project'}
              </span>
              {project.highlights?.map((highlight, i) => (
                <span
                  key={highlight}
                  className="glass glass-strong translate-y-2 rounded-full px-3 py-1 text-xs text-ink-2 opacity-0 transition-[opacity,transform] duration-500 group-hover:translate-y-0 group-hover:opacity-100 max-sm:hidden"
                  style={{ transitionDelay: `${80 * (i + 1)}ms` }}
                >
                  {highlight}
                </span>
              ))}
            </span>
            <span className="glass glass-strong absolute right-4 top-4 grid size-10 place-items-center rounded-full text-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <Expand size={16} />
            </span>
          </button>

          {/* Info */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line p-5 sm:p-6">
            <div className="min-w-0">
              <p className="font-mono text-xs text-muted">
                {String(index + 1).padStart(2, '0')} / {project.summary}
              </p>
              <h3 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink">{project.title}</h3>
            </div>
            <div className="flex items-center gap-2">
              {isRealUrl(project.github) && (
                <Button href={project.github} variant="outline" size="sm" magnetic={false} aria-label={`${project.title} source code`}>
                  <GithubIcon size={15} />
                  Code
                </Button>
              )}
              <Button href={project.demo} size="sm" magnetic={false}>
                Visit
                <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Button>
            </div>
          </div>
        </article>
      </TiltCard>
    </Reveal>
  )
}

/** Full-screen closer look at one project, with desktop and mobile views and next/previous. */
function ProjectModal({ index, onClose, onStep }) {
  const project = projects[index]
  const [view, setView] = useState('desktop')
  const closeRef = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    lockScroll(true)
    const previous = document.activeElement
    closeRef.current?.focus()
    return () => {
      lockScroll(false)
      previous?.focus?.()
    }
  }, [])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') onStep(1)
      if (event.key === 'ArrowLeft') onStep(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onStep])

  return (
    <motion.div
      className="fixed inset-0 z-[120] flex items-end justify-center p-0 sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-title"
    >
      <div className="absolute inset-0 bg-bg/70 backdrop-blur-xl" onClick={onClose} />

      <motion.div
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 60, scale: 0.96, rotateX: 8 }}
        animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.97 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="glass glass-strong relative grid max-h-[92svh] w-full max-w-6xl overflow-y-auto rounded-t-[2rem] sm:rounded-[2rem] lg:grid-cols-[1.5fr_1fr]"
        data-lenis-prevent=""
      >
        {/* Preview */}
        <div
          className="relative grid min-h-[300px] place-items-center overflow-hidden p-6 sm:p-10"
          style={{ background: `radial-gradient(100% 80% at 50% 0%, ${project.accent}40, transparent 70%)` }}
        >
          <span aria-hidden="true" className="dot-grid absolute inset-0 opacity-60" />
          <AnimatePresence mode="wait">
            <motion.div
              key={`${project.slug}-${view}`}
              initial={{ opacity: 0, y: 20, rotateY: view === 'mobile' ? -15 : 0 }}
              animate={{ opacity: 1, y: 0, rotateY: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className={cn('relative w-full', view === 'mobile' && 'max-w-[260px]')}
              style={{ perspective: 1000 }}
            >
              {view === 'desktop' ? (
                <BrowserFrame project={project} eager className="w-full" />
              ) : (
                <PhoneFrame project={project} className="w-full" />
              )}
            </motion.div>
          </AnimatePresence>

          <div className="glass relative mt-6 inline-flex rounded-full p-1" role="group" aria-label="Preview size">
            {[
              { id: 'desktop', label: 'Desktop', icon: Monitor },
              { id: 'mobile', label: 'Mobile', icon: Smartphone },
            ].map(({ id, label, icon: ViewIcon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                aria-pressed={view === id}
                className={cn(
                  'relative z-10 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors',
                  view === id ? 'text-bg' : 'text-muted hover:text-ink',
                )}
              >
                {view === id && (
                  <motion.span layoutId="view-pill" className="absolute inset-0 -z-10 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                )}
                <ViewIcon size={15} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col border-t border-line p-6 sm:p-8 lg:border-l lg:border-t-0">
          <div className="flex items-start justify-between gap-4">
            <p className="font-mono text-xs text-muted">
              {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')} ·{' '}
              {project.kind === 'client' ? 'Client project' : 'Own project'}
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-2 -mt-2 grid size-10 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-ink/[.07]"
            >
              <X size={20} />
            </button>
          </div>

          <h3 id="project-title" className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {project.title}
          </h3>
          <p className="mt-1 text-muted">{project.summary}</p>
          <p className="mt-6 text-pretty leading-relaxed text-ink-2">{project.description}</p>

          {project.highlights?.length > 0 && (
            <ul className="mt-6 space-y-2.5">
              {project.highlights.map((highlight) => (
                <li key={highlight} className="flex items-center gap-3 text-sm text-ink">
                  <span className="size-1.5 rounded-full" style={{ background: project.accent }} />
                  {highlight}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6">
            <p className="eyebrow">Built with</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {project.tech.length ? (
                project.tech.map((tech) => (
                  <span key={tech} className="rounded-full border border-line-strong px-3 py-1 text-xs font-medium text-ink-2">
                    {tech}
                  </span>
                ))
              ) : (
                <Placeholder>Add the technologies</Placeholder>
              )}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-2 lg:mt-auto lg:pt-8">
            <Button href={project.demo} magnetic={false}>
              Visit live site
              <ArrowUpRight size={17} />
            </Button>
            {isRealUrl(project.github) && (
              <Button href={project.github} variant="outline" magnetic={false}>
                <GithubIcon size={16} />
                Source code
              </Button>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
            <button type="button" onClick={() => onStep(-1)} className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-ink">
              <ArrowLeft size={16} /> Previous
            </button>
            <button type="button" onClick={() => onStep(1)} className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-ink">
              Next <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Projects() {
  const [open, setOpen] = useState(null)
  const close = useCallback(() => setOpen(null), [])
  const step = useCallback((dir) => setOpen((i) => (i === null ? i : (i + dir + projects.length) % projects.length)), [])

  return (
    <Section id="projects">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading index={4} eyebrow="Projects" title={site.portfolio.title} description={site.portfolio.description} />
        <Reveal delay={0.15} className="font-mono text-sm text-muted">
          {String(projects.length).padStart(2, '0')} live websites
        </Reveal>
      </div>

      <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-6 lg:grid-rows-[auto]">
        {projects.map((project, i) => (
          <ProjectCard key={project.slug} project={project} index={i} onOpen={setOpen} />
        ))}
      </div>

      <AnimatePresence>{open !== null && <ProjectModal key="modal" index={open} onClose={close} onStep={step} />}</AnimatePresence>
    </Section>
  )
}
