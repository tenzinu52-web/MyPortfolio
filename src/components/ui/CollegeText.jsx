import { site } from '../../data/site'

const PATTERN = /(Gyalpozhing College of Information Technology|GCIT)/

/** Renders text with every mention of the college linked to its website. */
export default function CollegeText({ children }) {
  if (typeof children !== 'string' || !site.college?.url) return children
  return children.split(PATTERN).map((part, i) =>
    PATTERN.test(part) ? (
      <a
        key={i}
        href={site.college.url}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-ink underline decoration-accent/60 decoration-2 underline-offset-4 transition-colors hover:decoration-accent"
      >
        {part}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    ) : (
      part
    ),
  )
}
