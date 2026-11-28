import { site } from '../../data/site'
import { cn } from '../../lib/utils'

/** Small dashed label on sample content that still needs replacing. */
export default function Placeholder({ children = 'Placeholder', className }) {
  if (!site.showPlaceholderLabels) return null
  return (
    <span
      title="Sample content. Replace it in src/data/site.js"
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-dashed border-accent/60 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted',
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-accent" />
      {children}
    </span>
  )
}
