import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp, MessageCircle, X } from 'lucide-react'
import { site } from '../../data/site'
import { scrollToId } from '../../lib/scroll'
import { cn, isRealEmail, isRealUrl } from '../../lib/utils'

/*
 * A small assistant that answers common questions instantly, using only the
 * content in src/data/site.js. It is not a live chat and says so.
 */

const first = site.name.split(' ')[0]
const education = site.journey.find((entry) => entry.category === 'Education')
const skillList = [...new Set(site.skills.groups.flatMap((g) => g.items.map((i) => i.name)))]

const TOPICS = [
  {
    id: 'skills',
    chip: 'Skills',
    match: /skill|tech|stack|language|framework|react|javascript|python|java|node|tool|know/,
    answer: () => ({
      text: `${first} works with ${skillList.slice(0, -1).join(', ')} and ${skillList.at(-1)}. The front end, React especially, is where ${first} is strongest.`,
      action: { label: 'See all skills', target: 'skills' },
    }),
  },
  {
    id: 'projects',
    chip: 'Projects',
    match: /project|work|portfolio|site|website|client|built|build|made/,
    answer: () => ({
      text: `${site.portfolio.projects.length} live websites so far: ${site.portfolio.projects.map((p) => `${p.title} (${p.summary.toLowerCase()})`).join(', ')}.`,
      action: { label: 'Browse projects', target: 'projects' },
    }),
  },
  {
    id: 'education',
    chip: 'Education',
    match: /study|studies|education|college|university|degree|gcit|school|student/,
    answer: () => ({
      text: education
        ? `${first} is studying for a ${education.title} at ${education.org.split(',')[0]} (${education.period}).`
        : `See the journey section for ${first}'s education.`,
      action: { label: 'Open the timeline', target: 'journey' },
    }),
  },
  {
    id: 'hire',
    chip: 'Work together',
    match: /hire|freelance|available|availability|work with|collab|price|cost|quote|job|role/,
    answer: () => ({
      text: `${first} builds websites for small businesses: restaurants, retail brands and travel. The best way to start is a short message about your project.`,
      action: { label: 'Send a message', target: 'contact' },
    }),
  },
  {
    id: 'contact',
    chip: 'Contact',
    match: /contact|email|mail|reach|talk|message|github|instagram|insta|social/,
    answer: () => ({
      text: [
        isRealEmail(site.email) && `Email: ${site.email}.`,
        isRealUrl(site.socials.github) && `GitHub: ${site.socials.github.replace(/^https?:\/\//, '')}.`,
        isRealUrl(site.socials.instagram) && 'Instagram: @ten_zin_ut.',
        'Or use the contact form.',
      ]
        .filter(Boolean)
        .join(' '),
      action: { label: 'Go to contact', target: 'contact' },
    }),
  },
  {
    id: 'location',
    chip: 'Location',
    match: /where|location|based|live|country|bhutan|from/,
    answer: () => ({ text: `${first} is based in ${site.location}.` }),
  },
  {
    id: 'about',
    chip: 'About',
    match: /who|about|yourself|background|intro|interest/,
    answer: () => ({ text: site.about.lead, action: { label: 'Read more', target: 'about' } }),
  },
]

const GREETING = {
  from: 'bot',
  text: `Kuzuzangpo la! I can answer quick questions about ${first}'s skills, projects, education and how to get in touch.`,
}

function reply(input) {
  const text = input.toLowerCase()
  if (/^(hi|hello|hey|kuzu)/.test(text)) return { text: `Hello! What would you like to know about ${first}?` }
  if (/thank|kadrin/.test(text)) return { text: `You're welcome. Kadrinchey la!` }
  const topic = TOPICS.find((t) => t.match.test(text))
  if (topic) return topic.answer()
  return {
    text: `I can only answer from what's on this site. Try one of the topics below${isRealEmail(site.email) ? `, or email ${site.email}` : ''}.`,
  }
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([GREETING])
  const [typing, setTyping] = useState(false)
  const [input, setInput] = useState('')
  const list = useRef(null)
  const field = useRef(null)

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  useEffect(() => {
    if (!open) return undefined
    const t = window.setTimeout(() => field.current?.focus(), 250)
    const onKey = (event) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const ask = (question, answer) => {
    if (!question.trim() || typing) return
    setMessages((m) => [...m, { from: 'you', text: question.trim() }])
    setInput('')
    setTyping(true)
    window.setTimeout(() => {
      setTyping(false)
      setMessages((m) => [...m, { from: 'bot', ...(answer ?? reply(question)) }])
    }, 650)
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 sm:right-7">
      <AnimatePresence>
        {open && (
          <motion.div
            id="chat-panel"
            role="dialog"
            aria-label={`Ask about ${first}`}
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.92 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="glass bg-solid absolute bottom-[calc(100%+12px)] right-0 flex h-[min(540px,calc(100svh-120px))] w-[min(380px,calc(100vw-40px))] origin-bottom-right flex-col overflow-hidden rounded-[1.75rem]"
            data-lenis-prevent=""
          >
            <div className="flex items-center gap-3 border-b border-line p-4">
              <span className="relative grid size-10 place-items-center rounded-full bg-ink text-sm font-semibold text-bg">
                {site.initials}
                <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[color:var(--solid)] bg-emerald-500" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">Ask about {first}</p>
                <p className="text-xs text-muted">Instant answers from this site. Not a live chat.</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="grid size-9 place-items-center rounded-full text-ink transition-colors hover:bg-ink/[.07]"
              >
                <X size={18} />
              </button>
            </div>

            <div ref={list} className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
              {messages.map((message, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn('flex flex-col', message.from === 'you' ? 'items-end' : 'items-start')}
                >
                  <p
                    className={cn(
                      'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                      message.from === 'you' ? 'rounded-br-md bg-ink text-bg' : 'rounded-bl-md border border-line bg-solid text-ink',
                    )}
                  >
                    {message.text}
                  </p>
                  {message.action && (
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false)
                        scrollToId(message.action.target)
                      }}
                      className="mt-1.5 rounded-full border border-line-strong px-3 py-1 text-xs font-medium text-ink transition-colors hover:bg-ink hover:text-bg"
                    >
                      {message.action.label} →
                    </button>
                  )}
                </motion.div>
              ))}
              {typing && (
                <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md border border-line bg-solid px-4 py-3" aria-label="Typing">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="size-1.5 rounded-full bg-muted"
                      animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-line p-3">
              <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
                {TOPICS.map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => ask(topic.chip, topic.answer())}
                    className="shrink-0 rounded-full border border-line-strong px-3 py-1.5 text-xs font-medium text-ink-2 transition-colors hover:border-ink hover:bg-ink hover:text-bg"
                  >
                    {topic.chip}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  ask(input)
                }}
                className="flex items-center gap-2 rounded-full border border-line-strong bg-solid p-1 pl-4 focus-within:border-ink"
              >
                <label htmlFor="chat-input" className="sr-only">
                  Your question
                </label>
                <input
                  id="chat-input"
                  ref={field}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Ask a question…"
                  autoComplete="off"
                  className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted focus-visible:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Send"
                  disabled={!input.trim()}
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-bg transition-opacity disabled:opacity-30"
                >
                  <ArrowUp size={16} />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="chat-panel"
        aria-label={open ? 'Close chat' : `Ask about ${first}`}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        className="relative grid size-14 place-items-center rounded-full bg-ink text-bg shadow-soft-lg"
      >
        {!open && <span className="absolute right-0.5 top-0.5 size-3 rounded-full border-2 border-bg bg-emerald-500" />}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={open ? 'x' : 'chat'}
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {open ? <X size={22} /> : <MessageCircle size={22} />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  )
}
