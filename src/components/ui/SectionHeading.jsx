import Reveal from './Reveal'
import { cn } from '../../lib/utils'

/** Numbered eyebrow, big title and an optional description. */
export default function SectionHeading({ index, eyebrow, title, description, align = 'left', className }) {
  return (
    <div className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center', className)}>
      <Reveal className={cn('flex items-center gap-3', align === 'center' && 'justify-center')}>
        <span className="font-mono text-xs text-muted">{String(index).padStart(2, '0')}</span>
        <span className="h-px w-10 bg-line-strong" />
        <span className="eyebrow">{eyebrow}</span>
      </Reveal>
      <Reveal
        as="h2"
        delay={0.05}
        className="mt-5 text-balance text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl lg:text-6xl"
      >
        {title}
      </Reveal>
      {description && (
        <Reveal as="p" delay={0.1} className="mt-5 text-pretty text-lg leading-relaxed text-muted">
          {description}
        </Reveal>
      )}
    </div>
  )
}
