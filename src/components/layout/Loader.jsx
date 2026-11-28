import { useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { site } from '../../data/site'
import { prefersReducedMotion } from '../../lib/utils'

/**
 * Full-screen loading screen. Counts up while fonts and the 3D scene get ready,
 * then lifts away like a curtain and calls onDone.
 */
export default function Loader({ onDone }) {
  const root = useRef(null)
  const [count, setCount] = useState(0)
  const [visible, setVisible] = useState(true)

  useGSAP(
    () => {
      const reduce = prefersReducedMotion()
      const counter = { value: 0 }
      let ready = false
      let finished = false

      const exit = () => {
        if (finished) return
        finished = true
        gsap
          .timeline({
            onComplete: () => {
              document.documentElement.classList.remove('is-loading')
              setVisible(false)
            },
          })
          .to(counter, { value: 100, duration: reduce ? 0.1 : 0.45, ease: 'power2.out', onUpdate: () => setCount(Math.round(counter.value)) })
          .to('[data-loader-content]', { y: -30, autoAlpha: 0, duration: reduce ? 0.1 : 0.5, ease: 'power3.in' })
          .add(() => onDone(), reduce ? '<' : '-=0.1')
          .to(root.current, { yPercent: -100, duration: reduce ? 0.2 : 1.05, ease: 'expo.inOut' }, '<')
      }

      // Climb to 90% on its own; the last 10% waits for the page to be ready.
      const climb = gsap.to(counter, {
        value: 90,
        duration: reduce ? 0.3 : 1.7,
        ease: 'power2.inOut',
        onUpdate: () => setCount(Math.round(counter.value)),
        onComplete: () => ready && exit(),
      })

      const markReady = () => {
        ready = true
        if (!climb.isActive()) exit()
      }
      const onScene = () => markReady()
      window.addEventListener('scene-ready', onScene, { once: true })
      // Never keep anyone waiting: give up on the 3D scene after 4 seconds.
      const fallback = window.setTimeout(markReady, 4000)
      document.fonts?.ready.then(() => {
        // Phones and reduced-motion visitors don't need to wait for the scene.
        if (reduce) markReady()
      })

      return () => {
        window.removeEventListener('scene-ready', onScene)
        window.clearTimeout(fallback)
      }
    },
    { scope: root },
  )

  useEffect(() => {
    document.documentElement.classList.add('is-loading')
    return () => document.documentElement.classList.remove('is-loading')
  }, [])

  if (!visible) return null

  return (
    <div ref={root} className="fixed inset-0 z-[300] grid place-items-center bg-bg" role="status" aria-live="polite">
      <div data-loader-content="" className="flex w-[min(320px,80vw)] flex-col items-center">
        <div className="relative grid size-24 place-items-center">
          <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="46" fill="none" stroke="var(--line-strong)" strokeWidth="2" />
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={289}
              strokeDashoffset={289 - (289 * count) / 100}
            />
          </svg>
          <span className="text-2xl font-semibold tracking-tight text-ink">{site.initials}</span>
        </div>

        <p className="mt-8 text-lg font-medium tracking-tight text-ink">{site.name}</p>
        <p className="mt-1 font-mono text-xs uppercase tracking-[0.2em] text-muted">{site.role}</p>

        <div className="mt-8 flex w-full items-center gap-4">
          <div className="h-px flex-1 overflow-hidden bg-line-strong">
            <div className="h-full origin-left bg-ink" style={{ transform: `scaleX(${count / 100})` }} />
          </div>
          <span className="w-10 text-right font-mono text-xs tabular-nums text-muted">{count}%</span>
        </div>
        <span className="sr-only">Loading {site.name}'s portfolio</span>
      </div>
    </div>
  )
}
