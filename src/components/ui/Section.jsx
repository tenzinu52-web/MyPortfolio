import { cn } from '../../lib/utils'

/** A page section with consistent spacing and a centred content column. */
export default function Section({ id, className, containerClassName, children, ...props }) {
  return (
    <section id={id} className={cn('relative py-24 sm:py-32', className)} {...props}>
      <div className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10', containerClassName)}>{children}</div>
    </section>
  )
}
