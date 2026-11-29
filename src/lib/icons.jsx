import {
  BookOpen,
  BrainCircuit,
  Briefcase,
  Code,
  Database,
  FolderGit2,
  GraduationCap,
  Layers,
  MapPin,
  Monitor,
  Palette,
  Rocket,
  Server,
  Sparkles,
  Sprout,
  SquareCode,
  Wrench,
} from 'lucide-react'
import {
  siCss,
  siExpress,
  siFigma,
  siGit,
  siGithub,
  siHtml5,
  siJavascript,
  siMysql,
  siNodedotjs,
  siOpenjdk,
  siPython,
  siReact,
} from 'simple-icons'

/** Lucide icons that src/data/site.js can name. Add an import here to use another one. */
const LUCIDE = {
  BookOpen,
  BrainCircuit,
  Briefcase,
  Code,
  Database,
  FolderGit2,
  GraduationCap,
  Layers,
  MapPin,
  Monitor,
  Palette,
  Rocket,
  Server,
  Sparkles,
  Sprout,
  SquareCode,
  Wrench,
}

/** Brand logos from Simple Icons that src/data/site.js can name. */
const BRANDS = { siCss, siExpress, siFigma, siGit, siGithub, siHtml5, siJavascript, siMysql, siNodedotjs, siOpenjdk, siPython, siReact }

/** A Lucide icon by name, e.g. <Icon name="MapPin" />. Unknown names fall back to a sparkle. */
export function Icon({ name, ...props }) {
  const Component = LUCIDE[name] ?? Sparkles
  return <Component aria-hidden="true" {...props} />
}

/** Logo and brand colour for a technology. Very dark brand colours follow the text colour instead. */
export function techIcon(item) {
  const brand = BRANDS[item.icon]
  if (brand) {
    const hex = `#${brand.hex}`
    return { path: brand.path, color: item.color ?? hex, dark: isVeryDark(hex) && !item.color }
  }
  return { lucide: LUCIDE[item.icon] ?? Code, color: item.color ?? 'currentColor', dark: false }
}

function isVeryDark(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 60
}

/** Renders a technology logo at a given size, coloured by its brand. */
export function TechLogo({ item, size = 22, className, mono = false }) {
  const icon = techIcon(item)
  const color = mono || icon.dark ? 'currentColor' : icon.color
  if (icon.path) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill={color} className={className} aria-hidden="true">
        <path d={icon.path} />
      </svg>
    )
  }
  const Lucide = icon.lucide
  return <Lucide size={size} color={color} className={className} aria-hidden="true" />
}

// Brand marks for the social links, drawn in Lucide's line style (Lucide no longer ships logos).
function makeLineIcon(paths) {
  return function LineIcon({ size = 20, strokeWidth = 1.8, className, ...props }) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
        {...props}
      >
        {paths}
      </svg>
    )
  }
}

export const GithubIcon = makeLineIcon(
  <>
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </>,
)

export const InstagramIcon = makeLineIcon(
  <>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </>,
)
