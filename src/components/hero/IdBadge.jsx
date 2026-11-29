import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useAnimationFrame, useMotionTemplate, useMotionValue, useSpring, useTransform, useVelocity } from 'framer-motion'
import { site } from '../../data/site'
import { pointer } from '../../lib/pointer'

/*
 * The hero's ID badge: your photo and details on a card that hangs from a
 * lanyard. Click it and it turns over; drag it and it follows the cursor, then
 * swings back on a spring. It also tilts towards the mouse, with a soft sheen
 * that follows the cursor.
 */

const CLICK_SLOP = 6 // px a press can move and still count as a click

const STRAP = 900 // px of lanyard above the card; most of it runs off the top of the section

/** Deterministic barcode bars made from the name, so it never changes between renders. */
function Barcode() {
  const bars = useMemo(() => {
    const seed = [...`${site.name}${site.email}`].map((c) => c.charCodeAt(0))
    return seed.slice(0, 28).map((n, i) => ({ w: (n % 3) + 1, gap: ((n >> 2) % 2) + 1, key: i }))
  }, [])
  return (
    <div aria-hidden="true" className="flex h-9 items-stretch">
      {bars.map((b) => (
        <span key={b.key} className="bg-[#e7b54a]" style={{ width: b.w, marginRight: b.gap }} />
      ))}
    </div>
  )
}

export default function IdBadge({ ready, reduce }) {
  const img = useRef(null)
  const drag = useRef(null)

  // Swing: a lightly damped spring, so a release sways a few times before settling.
  const swing = useSpring(0, { stiffness: 60, damping: 5.5, mass: 1.1 })

  // Drag: the card follows the cursor, and swings back home when let go.
  const dragX = useSpring(0, { stiffness: 260, damping: 20 })
  const dragY = useSpring(0, { stiffness: 260, damping: 20 })
  const moved = useRef(false)
  // The card trails behind the motion like something hanging from a clip.
  const lean = useSpring(
    useTransform(useVelocity(dragX), (v) => Math.max(-22, Math.min(22, v / 70))),
    { stiffness: 140, damping: 12 },
  )

  // Flip: click to turn the card over.
  const [flipped, setFlipped] = useState(false)
  const flip = useSpring(0, { stiffness: 110, damping: 15 })
  useEffect(() => {
    if (reduce) flip.jump(flipped ? 180 : 0)
    else flip.set(flipped ? 180 : 0)
  }, [flipped, reduce, flip])

  // Idle hanging motion: a slow pendulum from the lanyard, the card swinging a
  // little on its clip a beat behind, and a gentle twist on the strap.
  // It fades out while the card is being dragged and back in afterwards.
  const sway = useMotionValue(0)
  const hang = useMotionValue(0)
  const twist = useMotionValue(0)
  const amp = useRef(0)
  useAnimationFrame((time) => {
    if (reduce) return
    const target = drag.current || !ready ? 0 : 1
    amp.current += (target - amp.current) * 0.03
    const t = time / 1000
    sway.set(amp.current * Math.sin(t * 1.15) * 1.1)
    hang.set(amp.current * Math.sin(t * 1.15 - 0.9) * 2.2)
    twist.set(amp.current * Math.sin(t * 0.6 + 0.5) * 7)
  })
  const rotate = useTransform([swing, sway], ([a, b]) => a + b)
  const cardSwing = useTransform([hang, lean], ([a, b]) => a + b)

  // Tilt and sheen follow the mouse.
  const tiltYBase = useSpring(useTransform(pointer.x, (v) => (reduce ? 0 : v * 9)), { stiffness: 80, damping: 18 })
  const tiltY = useTransform([tiltYBase, twist, flip], ([a, b, c]) => a + b + c)
  const tiltX = useSpring(useTransform(pointer.y, (v) => (reduce ? 0 : v * -6)), { stiffness: 80, damping: 18 })
  const shineX = useTransform(pointer.x, (v) => `${50 + v * 45}%`)
  const shineY = useTransform(pointer.y, (v) => `${40 + v * 40}%`)
  const sheen = useMotionTemplate`radial-gradient(420px circle at ${shineX} ${shineY}, rgb(255 255 255 / 0.14), transparent 45%)`

  // Tell the loading screen the hero is ready once the photo has loaded.
  useEffect(() => {
    const done = () => window.dispatchEvent(new Event('scene-ready'))
    const el = img.current
    if (!el) return undefined
    if (el.complete) {
      const id = requestAnimationFrame(done)
      return () => cancelAnimationFrame(id)
    }
    el.addEventListener('load', done, { once: true })
    el.addEventListener('error', done, { once: true })
    return () => {
      el.removeEventListener('load', done)
      el.removeEventListener('error', done)
    }
  }, [])

  // Give the badge a small push when it drops in.
  useEffect(() => {
    if (ready && !reduce) {
      const t = setTimeout(() => swing.set(7), 250)
      const back = setTimeout(() => swing.set(0), 420)
      return () => {
        clearTimeout(t)
        clearTimeout(back)
      }
    }
    return undefined
  }, [ready, reduce, swing])

  const onPointerDown = (event) => {
    if (event.button !== 0) return
    moved.current = false
    if (reduce) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY }
  }
  const onPointerMove = (event) => {
    if (!drag.current) return
    const dx = event.clientX - drag.current.x
    const dy = event.clientY - drag.current.y
    if (!moved.current && Math.hypot(dx, dy) < CLICK_SLOP) return
    moved.current = true
    dragX.set(dx)
    dragY.set(dy)
  }
  const onPointerUp = () => {
    drag.current = null
    dragX.set(0)
    dragY.set(0)
  }
  const onClick = () => {
    if (moved.current) return
    setFlipped((f) => !f)
  }
  const onKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setFlipped((f) => !f)
    }
  }

  const strapText = `${site.name.toUpperCase()} · PORTFOLIO · `.repeat(14)

  return (
    <div className="relative mx-auto w-[min(340px,80vw)] select-none [perspective:1400px]">
      <motion.div
        initial={reduce ? false : { y: -260, opacity: 0 }}
        animate={ready || reduce ? { y: 0, opacity: 1 } : undefined}
        transition={{ type: 'spring', stiffness: 70, damping: 13, delay: 0.25 }}
      >
        <motion.div style={{ rotate, x: dragX, y: dragY, transformOrigin: `50% -${STRAP}px` }}>
          {/* Lanyard */}
          <div
            aria-hidden="true"
            className="absolute bottom-[calc(100%-14px)] left-1/2 w-9 -translate-x-1/2 overflow-hidden bg-[#d9a12b] shadow-[inset_-6px_0_10px_-6px_rgb(0_0_0/0.35),inset_6px_0_10px_-6px_rgb(255_255_255/0.4)]"
            style={{ height: STRAP }}
          >
            <span className="absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] font-bold tracking-[0.25em] text-[#141416] [writing-mode:vertical-rl] rotate-180">
              {strapText}
            </span>
          </div>

          {/* Clip and card swing a little on the clip, a beat behind the lanyard */}
          <motion.div style={{ rotate: cardSwing, transformOrigin: '50% 0%' }}>
          {/* Clip */}
          <div aria-hidden="true" className="relative z-10 mx-auto -mb-3 flex h-11 w-[4.5rem] items-end justify-center rounded-xl bg-gradient-to-b from-[#3a3a42] to-[#0e0e11] pb-1.5 shadow-[0_6px_14px_-4px_rgb(0_0_0/0.5),inset_0_1px_0_rgb(255_255_255/0.18)]">
            <span className="h-3 w-3 rounded-full bg-gradient-to-br from-[#d8d8de] to-[#7c7c86] shadow-inner" />
          </div>

          {/* Card */}
          <motion.div
            role="button"
            tabIndex={0}
            data-cursor-on="dark"
            aria-pressed={flipped}
            aria-label={flipped ? 'Turn the ID badge back to the front' : 'Turn the ID badge over'}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onClick={onClick}
            onKeyDown={onKeyDown}
            style={{ rotateX: tiltX, rotateY: tiltY, transformPerspective: 1200 }}
            className="preserve-3d relative cursor-grab touch-none rounded-[30px] outline-none focus-visible:ring-2 focus-visible:ring-[#e7b54a] active:cursor-grabbing"
          >
          {/* Front */}
          <div className="backface-hidden relative overflow-hidden rounded-[30px] bg-[#0f0f12] p-4 text-white shadow-[0_40px_80px_-30px_rgb(0_0_0/0.55),0_12px_30px_-12px_rgb(0_0_0/0.35)] ring-1 ring-white/10 sm:p-5">
            {/* Slot punched for the clip */}
            <div aria-hidden="true" className="mx-auto mb-3 h-2.5 w-20 rounded-full bg-bg shadow-[inset_0_1px_3px_rgb(0_0_0/0.35)]" />

            <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#e7b54a]">
              <span>{site.initials} · Developer ID</span>
              <span>{site.location}</span>
            </div>

            <div className="relative mt-3 aspect-[4/3.5] overflow-hidden rounded-[20px] bg-[#1b1b20]">
              <img
                ref={img}
                src={site.hero.portrait}
                alt={site.hero.portraitAlt}
                draggable={false}
                className="absolute inset-0 size-full origin-[50%_24%] scale-[1.55] object-cover object-[50%_28%]"
              />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#e7b54a] backdrop-blur">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                Developer
              </span>
            </div>

            <h2 className="mt-4 text-[clamp(1.7rem,7vw,2.15rem)] font-bold uppercase leading-none tracking-[-0.03em]">{site.name}</h2>
            <p className="mt-1.5 text-sm font-medium text-white/60">{site.role}</p>


            <div className="mt-4 flex items-end justify-between gap-3 border-t border-dashed border-white/15 pt-4">
              <span className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.2em] text-white/45">
                Valid
                <span className="block text-[#e7b54a]">{new Date().getFullYear()} →</span>
              </span>
              <Barcode />
            </div>

            {/* Sheen that follows the mouse */}
            <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[30px]" style={{ background: reduce ? undefined : sheen }} />
          </div>

          {/* Back */}
          <div
            aria-hidden={!flipped}
            className="backface-hidden absolute inset-0 flex flex-col overflow-hidden rounded-[30px] bg-[#0f0f12] p-4 text-white shadow-[0_40px_80px_-30px_rgb(0_0_0/0.55),0_12px_30px_-12px_rgb(0_0_0/0.35)] ring-1 ring-white/10 [transform:rotateY(180deg)] sm:p-5"
          >
            <div aria-hidden="true" className="mx-auto mb-3 h-2.5 w-20 rounded-full bg-bg shadow-[inset_0_1px_3px_rgb(0_0_0/0.35)]" />

            <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#e7b54a]">
              <span>Contact</span>
              <span>{site.initials}</span>
            </div>

            <div className="grid flex-1 place-items-center">
              <span className="grid size-28 place-items-center rounded-full border border-[#e7b54a]/40 font-mono text-4xl font-bold tracking-[-0.04em] text-[#e7b54a]">
                {site.initials}
              </span>
            </div>

            <dl className="space-y-3 border-t border-dashed border-white/15 pt-4 text-sm">
              {[
                ['Email', site.email],
                ['Based in', site.location],
                ['Studying', site.college?.short],
              ]
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-3">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">{label}</dt>
                    <dd className="truncate font-medium">{value}</dd>
                  </div>
                ))}
            </dl>

            <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">Click to turn back</p>
          </div>
          </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>

      <p aria-hidden="true" className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-muted max-lg:hidden">
        Click to flip · drag to move
      </p>
    </div>
  )
}
