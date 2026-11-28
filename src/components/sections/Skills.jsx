import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { site } from '../../data/site'
import { Icon, TechLogo, techIcon } from '../../lib/icons'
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

function SkillTile({ item, index }) {
  const reduce = useReducedMotion()
  const { color, dark } = techIcon(item)
  const glow = dark ? 'var(--line-strong)' : `${color}55`
  return (
    <motion.li
      className="group/tile relative flex flex-col items-center gap-3 rounded-2xl border border-line bg-solid/60 px-3 py-5 text-center transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-line-strong"
      style={{ perspective: 400 }}
      whileHover={{ boxShadow: `0 18px 40px -18px ${glow}` }}
    >
      <motion.span
        animate={reduce ? undefined : { y: [0, -4, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: index * 0.3 }}
        className="block"
      >
        <span className="grid size-12 place-items-center rounded-xl bg-bg text-ink shadow-soft-sm transition-transform duration-500 [transform-style:preserve-3d] group-hover/tile:[transform:rotateY(180deg)]">
          <span className="absolute grid place-items-center backface-hidden">
            <TechLogo item={item} size={26} />
          </span>
          <span className="absolute grid place-items-center backface-hidden [transform:rotateY(180deg)]">
            <TechLogo item={item} size={26} mono />
          </span>
        </span>
      </motion.span>
      <span className="text-sm font-medium text-ink">{item.name}</span>
      {typeof item.level === 'number' && (
        <span className="h-1 w-full overflow-hidden rounded-full bg-line">
          <motion.span
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: item.level / 100 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="block h-full origin-left rounded-full bg-ink"
          />
        </span>
      )}
    </motion.li>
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
            <TiltCard max={6} className="h-full">
              <div className="glass flex h-full flex-col rounded-3xl p-5">
                <div className="flex items-center gap-3 px-1">
                  <span className="grid size-10 place-items-center rounded-xl bg-ink text-bg">
                    <Icon name={group.icon} size={18} />
                  </span>
                  <h3 className="text-lg font-semibold tracking-tight text-ink">{group.title}</h3>
                  <span className="ml-auto font-mono text-xs text-muted">{String(group.items.length).padStart(2, '0')}</span>
                </div>
                <ul className="mt-5 grid flex-1 grid-cols-2 gap-2.5">
                  {group.items.map((item, i) => (
                    <SkillTile key={item.name} item={item} index={i + g} />
                  ))}
                </ul>
              </div>
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}
