import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { site } from '../../data/site'
import { Icon, TechLogo, techIcon } from '../../lib/icons'
import { cn } from '../../lib/utils'
import Reveal from '../ui/Reveal'
import Section from '../ui/Section'
import SectionHeading from '../ui/SectionHeading'
import TiltCard from '../ui/TiltCard'

// Every technology once, for the 3D ring.
const UNIQUE = [...new Map(site.skills.groups.flatMap((g) => g.items).map((item) => [item.name, item])).values()]

/** Logos arranged on a ring that turns slowly in 3D. Hovering pauses it. */
function LogoRing() {
  const reduce = useReducedMotion()
  const [radius, setRadius] = useState(210)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const update = () => setRadius(window.innerWidth < 640 ? 140 : window.innerWidth < 1024 ? 190 : 210)
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const step = 360 / UNIQUE.length
  return (
    <div
      className="relative grid h-[260px] place-items-center sm:h-[320px]"
      style={{ perspective: 1100 }}
      aria-hidden="true"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      {/* Soft floor glow under the ring. */}
      <div className="absolute bottom-6 left-1/2 h-10 w-3/4 -translate-x-1/2 rounded-[50%] bg-ink/10 blur-2xl" />
      <div
        className="preserve-3d relative size-16"
        style={{
          transform: 'rotateX(-12deg)',
          animation: reduce ? undefined : 'spin-y 34s linear infinite',
          animationPlayState: paused ? 'paused' : 'running',
        }}
      >
        {UNIQUE.map((item, i) => {
          const { color, dark } = techIcon(item)
          return (
            <div
              key={item.name}
              className="glass glass-strong absolute inset-0 grid place-items-center rounded-2xl text-ink"
              style={{
                transform: `rotateY(${i * step}deg) translateZ(${radius}px)`,
                boxShadow: `0 10px 30px -12px ${dark ? 'rgb(0 0 0 / .3)' : `${color}66`}`,
              }}
            >
              <TechLogo item={item} size={28} />
            </div>
          )
        })}
      </div>
    </div>
  )
}

/**
 * One skill group as a small spec sheet: a numbered header, one row per tool
 * with what it's for, and a strip of the tools' brand colours along the bottom.
 * Every card starts light; the one you hover turns black and gold, like the ID badge.
 */
function SkillGroup({ group, index, total }) {
  // Near-black brand colours (GitHub, Express) follow the text colour so they show on both backgrounds.
  const swatches = group.items.map((item) => {
    const { color, dark } = techIcon(item)
    return dark || color === 'currentColor' ? 'currentColor' : color
  })
  const ease = 'duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]'
  return (
    <div
      tabIndex={0}
      data-cursor-on="dark"
      className={cn(
        'group/card glass relative flex h-full flex-col overflow-hidden rounded-[28px] p-6 text-ink outline-none transition-[color,box-shadow]',
        'hover:text-white hover:shadow-soft-lg focus-visible:text-white',
        ease,
      )}
    >
      {/* Black fill that rises from the bottom on hover */}
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-0 origin-bottom scale-y-0 rounded-[inherit] bg-[#0f0f12] transition-transform group-hover/card:scale-y-100 group-focus-visible/card:scale-y-100',
          ease,
        )}
      />

      <div className="relative flex h-full flex-col">
        <div className={cn('flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-muted transition-colors group-hover/card:text-[#e7b54a]', ease)}>
          <span>
            {String(index + 1).padStart(2, '0')}
            <span className="opacity-50"> / {String(total).padStart(2, '0')}</span>
          </span>
          <span className={cn('grid size-8 place-items-center rounded-full border border-line-strong transition-[border-color,transform] group-hover/card:rotate-[-20deg] group-hover/card:border-[#e7b54a]/40', ease)}>
            <Icon name={group.icon} size={14} />
          </span>
        </div>

        <h3 className="mt-7 text-[1.75rem] font-semibold leading-none tracking-[-0.03em]">{group.title}</h3>
        <p className={cn('mt-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted transition-colors group-hover/card:text-white/45', ease)}>
          {group.items.length} {group.items.length === 1 ? 'tool' : 'tools'}
        </p>

        <ul className={cn('mt-6 flex-1 divide-y divide-line border-y border-line transition-colors group-hover/card:divide-white/10 group-hover/card:border-white/10', ease)}>
          {group.items.map((item, i) => (
            <li key={item.name} className="group/row relative flex items-center gap-3 py-3">
              <span
                aria-hidden="true"
                className="absolute -left-6 top-1/2 h-6 w-[3px] -translate-y-1/2 scale-y-0 rounded-r-full transition-transform duration-300 group-hover/row:scale-y-100"
                style={{ background: swatches[i] }}
              />
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-[#111114] shadow-soft-sm ring-1 ring-black/5 transition-transform duration-300 group-hover/row:-rotate-6 group-hover/row:scale-110">
                <TechLogo item={item} size={18} />
              </span>
              <span className="text-[15px] font-medium transition-transform duration-300 group-hover/row:translate-x-1">{item.name}</span>
              {item.note && (
                <span className={cn('ml-auto text-right font-mono text-[10.5px] leading-tight text-muted transition-colors group-hover/card:text-white/50', ease)}>{item.note}</span>
              )}
            </li>
          ))}
        </ul>

        <div aria-hidden="true" className="mt-6 flex h-1.5 gap-1">
          {swatches.map((color, i) => (
            <span key={i} className="flex-1 rounded-full" style={{ background: color }} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Skills() {
  const { skills } = site
  return (
    <Section id="skills">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <SectionHeading index={3} eyebrow="Skills" title={skills.title} description={skills.description} />
        <Reveal delay={0.15}>
          <LogoRing />
        </Reveal>
      </div>

      <div className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {skills.groups.map((group, g) => (
          <Reveal key={group.title} delay={0.07 * g} className="h-full">
            <TiltCard max={5} glare={false} className="h-full">
              <SkillGroup group={group} index={g} total={skills.groups.length} />
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
