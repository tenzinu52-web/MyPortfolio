import { useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, AtSign, CircleAlert, CircleCheck, LoaderCircle, MapPin, Send } from 'lucide-react'
import { site } from '../../data/site'
import { GithubIcon, InstagramIcon } from '../../lib/icons'
import { cn, isRealEmail, isRealUrl, prettyUrl } from '../../lib/utils'
import Placeholder from '../ui/Placeholder'
import Reveal from '../ui/Reveal'
import Section from '../ui/Section'
import SectionHeading from '../ui/SectionHeading'

const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT?.trim()
const ACCESS_KEY = import.meta.env.VITE_FORM_ACCESS_KEY?.trim()

const MAX_MESSAGE = 2000
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const FIELDS = ['name', 'email', 'message']

/** Returns { field: "what to fix" } for every invalid field. */
function validate({ name, email, message }) {
  const errors = {}
  if (!name.trim()) errors.name = 'Enter your name.'
  else if (name.trim().length < 2) errors.name = 'Your name needs at least 2 characters.'

  if (!email.trim()) errors.email = 'Enter your email address.'
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter a valid email address, like name@domain.com.'

  if (!message.trim()) errors.message = 'Write a message.'
  else if (message.trim().length < 10) errors.message = 'Your message needs at least 10 characters.'
  else if (message.length > MAX_MESSAGE) errors.message = `Shorten your message to ${MAX_MESSAGE} characters or fewer.`

  return errors
}

const STATUS = {
  sent: { tone: 'ok', text: (v) => `Message sent. Thanks, ${v.name.split(' ')[0]}. I'll reply to ${v.email}.` },
  mailto: {
    tone: 'ok',
    text: () => `Your email app should open with the message filled in. If it doesn't, email ${site.email} directly.`,
  },
  unconfigured: {
    tone: 'warn',
    text: () => 'This form is not connected yet. Add your email in src/data/site.js, or set VITE_FORM_ENDPOINT (see the README).',
  },
  error: {
    tone: 'warn',
    text: () =>
      `The message was not sent. Check your connection and try again${isRealEmail(site.email) ? `, or email ${site.email} directly` : ''}.`,
  },
}

/* ── Contact links ──────────────────────────────────────────────────────── */

function ContactLinks() {
  const rows = [
    { label: 'Email', value: site.email, href: `mailto:${site.email}`, icon: AtSign, real: isRealEmail(site.email) },
    { label: 'GitHub', value: prettyUrl(site.socials.github), href: site.socials.github, icon: GithubIcon, real: isRealUrl(site.socials.github) },
    { label: 'Instagram', value: '@' + prettyUrl(site.socials.instagram).replace('instagram.com/', ''), href: site.socials.instagram, icon: InstagramIcon, real: isRealUrl(site.socials.instagram) },
    site.location && { label: 'Location', value: site.location, icon: MapPin, plain: true },
  ].filter(Boolean)

  return (
    <ul className="mt-10 space-y-2.5">
      {rows.map((row, i) => {
        const RowIcon = row.icon
        const inner = (
          <>
            <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-solid text-ink transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-bg">
              <RowIcon size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-muted">{row.label}</span>
              {row.real || row.plain ? (
                <span className="block truncate font-medium text-ink">{row.value}</span>
              ) : (
                <Placeholder className="mt-1">Add yours</Placeholder>
              )}
            </span>
            {row.real && (
              <ArrowUpRight size={18} className="shrink-0 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
            )}
          </>
        )
        const classes = 'group flex items-center gap-4 rounded-2xl border border-line bg-surface p-3 transition-[transform,border-color] duration-300'
        return (
          <Reveal as="li" key={row.label} delay={0.05 * i}>
            {row.real ? (
              <a
                href={row.href}
                {...(row.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className={cn(classes, 'hover:-translate-y-0.5 hover:border-line-strong')}
              >
                {inner}
                {row.href.startsWith('http') && <span className="sr-only"> (opens in a new tab)</span>}
              </a>
            ) : (
              <div className={classes}>{inner}</div>
            )}
          </Reveal>
        )
      })}
    </ul>
  )
}

/* ── Form ───────────────────────────────────────────────────────────────── */

/** A field whose label floats up when focused or filled, with an underline that draws in on focus. */
function Field({ id, label, error, multiline, value, onChange, onBlur, inputRef, ...props }) {
  const Control = multiline ? 'textarea' : 'input'
  return (
    <div>
      <div
        className={cn(
          'group/field relative rounded-2xl border bg-surface transition-[border-color,box-shadow,background-color] duration-300 focus-within:bg-surface-strong focus-within:shadow-soft',
          error ? 'border-rose-500/70' : 'border-line-strong hover:border-ink/40 focus-within:border-ink',
        )}
      >
        <Control
          id={id}
          ref={inputRef}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder=" "
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            'peer block w-full resize-none bg-transparent px-4 pb-2.5 pt-6 text-[15px] text-ink outline-none focus-visible:outline-none',
            multiline && 'min-h-40',
          )}
          {...props}
        />
        <label
          htmlFor={id}
          className="pointer-events-none absolute left-4 top-2 origin-left font-medium text-muted transition-all duration-300 text-[11px] uppercase tracking-wider peer-placeholder-shown:top-4 peer-placeholder-shown:text-[15px] peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:top-2 peer-focus:text-[11px] peer-focus:uppercase peer-focus:tracking-wider peer-focus:text-ink"
        >
          {label}
        </label>
        <span className="pointer-events-none absolute inset-x-4 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-ink to-accent transition-transform duration-500 group-focus-within/field:scale-x-100" />
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            id={`${id}-error`}
            role="alert"
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            className="overflow-hidden pt-2 text-sm text-rose-600 dark:text-rose-300"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

function ContactForm() {
  const reduce = useReducedMotion()
  const [values, setValues] = useState({ name: '', email: '', message: '', company: '' })
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState('idle')
  const [snapshot, setSnapshot] = useState(values)
  const refs = { name: useRef(null), email: useRef(null), message: useRef(null) }

  const errors = validate(values)
  const shown = (field) => (touched[field] || submitted ? errors[field] : undefined)
  const sending = status === 'sending'

  const update = (field) => (event) => {
    setValues((prev) => ({ ...prev, [field]: event.target.value }))
    if (status !== 'idle' && status !== 'sending') setStatus('idle')
  }
  const blur = (field) => () => setTouched((prev) => ({ ...prev, [field]: true }))

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)

    const firstInvalid = FIELDS.find((field) => errors[field])
    if (firstInvalid) {
      refs[firstInvalid].current?.focus()
      return
    }

    // Hidden "company" field: people never see it, bots fill it in.
    if (values.company) {
      setStatus('sent')
      return
    }

    const name = values.name.trim()
    const email = values.email.trim()
    const message = values.message.trim()
    setSnapshot({ ...values, name, email })
    setStatus('sending')

    try {
      if (ENDPOINT) {
        const response = await fetch(ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name,
            email,
            message,
            subject: site.contact.mailSubject,
            ...(ACCESS_KEY && { access_key: ACCESS_KEY }),
          }),
        })
        if (!response.ok) throw new Error(`Form service responded with ${response.status}`)
        setValues({ name: '', email: '', message: '', company: '' })
        setTouched({})
        setSubmitted(false)
        setStatus('sent')
      } else if (isRealEmail(site.email)) {
        const body = `${message}\n\nFrom: ${name} <${email}>`
        window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(site.contact.mailSubject)}&body=${encodeURIComponent(body)}`
        setStatus('mailto')
      } else {
        setStatus('unconfigured')
      }
    } catch {
      setStatus('error')
    }
  }

  const message = STATUS[status]

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="name" label="Your name" autoComplete="name" value={values.name} onChange={update('name')} onBlur={blur('name')} error={shown('name')} inputRef={refs.name} />
        <Field id="email" label="Email address" type="email" autoComplete="email" value={values.email} onChange={update('email')} onBlur={blur('email')} error={shown('email')} inputRef={refs.email} />
      </div>
      <Field id="message" label="Your message" multiline rows={6} value={values.message} onChange={update('message')} onBlur={blur('message')} error={shown('message')} inputRef={refs.message} />

      {/* Spam trap, hidden from people and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="company">Company</label>
        <input id="company" tabIndex={-1} autoComplete="off" value={values.company} onChange={update('company')} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <span className={cn('font-mono text-xs tabular-nums', values.message.length > MAX_MESSAGE ? 'text-rose-600 dark:text-rose-300' : 'text-muted')}>
          {values.message.length} / {MAX_MESSAGE}
        </span>
        <motion.button
          type="submit"
          disabled={sending}
          whileHover={reduce ? undefined : { scale: 1.03 }}
          whileTap={reduce ? undefined : { scale: 0.97 }}
          className="group relative inline-flex h-14 items-center gap-3 overflow-hidden rounded-full bg-ink pl-7 pr-2 font-medium text-bg shadow-soft transition-shadow hover:shadow-soft-lg disabled:opacity-70"
        >
          <span>{sending ? 'Sending…' : 'Send message'}</span>
          <span className="relative grid size-10 place-items-center overflow-hidden rounded-full bg-bg text-ink">
            {sending ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <>
                <Send size={17} className="transition-transform duration-500 group-hover:-translate-y-8 group-hover:translate-x-8" />
                <Send size={17} className="absolute -translate-x-8 translate-y-8 transition-transform duration-500 group-hover:translate-x-0 group-hover:translate-y-0" />
              </>
            )}
          </span>
        </motion.button>
      </div>

      <AnimatePresence>
        {message && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={cn(
              'flex items-start gap-3 rounded-2xl border p-4 text-sm',
              message.tone === 'ok'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-100',
            )}
          >
            {message.tone === 'ok' ? <CircleCheck size={18} className="mt-px shrink-0" /> : <CircleAlert size={18} className="mt-px shrink-0" />}
            {message.text(snapshot)}
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  )
}

export default function Contact() {
  const reduce = useReducedMotion()
  return (
    <Section id="contact">
      <div className="relative">
        {/* Floating shapes behind the card */}
        <motion.span
          aria-hidden="true"
          animate={reduce ? undefined : { y: [0, -18, 0], rotate: [0, 12, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-10 -top-14 size-24 rounded-[1.75rem] border border-line-strong bg-surface shadow-soft backdrop-blur-md max-sm:hidden"
        />
        <motion.span
          aria-hidden="true"
          animate={reduce ? undefined : { y: [0, 16, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-8 -right-4 size-20 rounded-full bg-[radial-gradient(circle_at_30%_30%,#ffe0a3,#f0a31a_55%,#b86f00)] shadow-soft-lg max-sm:hidden"
        />

        <Reveal y={50}>
          <div className="glass relative overflow-hidden rounded-[2.5rem] p-6 sm:p-10 lg:p-14">
            <div aria-hidden="true" className="absolute -right-32 -top-32 size-96 rounded-full bg-[radial-gradient(circle,var(--glow-a),transparent_65%)] blur-2xl" />
            <div className="relative grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
              <div>
                <SectionHeading index={5} eyebrow="Contact" title={site.contact.title} description={site.contact.description} />
                <ContactLinks />
              </div>
              <Reveal delay={0.1} className="lg:pt-24">
                <ContactForm />
              </Reveal>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}
