/** Joins class names, skipping anything falsy. */
export const cn = (...parts) => parts.filter(Boolean).join(' ')

// Values that mean "the owner hasn't filled this in yet".
const PLACEHOLDER = /(your-?user|your-?name|yourname|username|example\.(com|org|net)|your_)/i

/** True for a usable http(s) address that isn't one of the sample links. */
export function isRealUrl(url) {
  return typeof url === 'string' && /^https?:\/\/\S+$/i.test(url.trim()) && !PLACEHOLDER.test(url)
}

/** Like isRealUrl, but also accepts a path on this site, such as "/cv.pdf". */
export function isUsableHref(href) {
  if (typeof href !== 'string') return false
  const value = href.trim()
  if (/^\.{0,2}\/[^\s/]/.test(value)) return !PLACEHOLDER.test(value)
  return isRealUrl(value)
}

/** True for a usable email address that isn't the sample one. */
export function isRealEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && !PLACEHOLDER.test(email)
}

/** Replaces {name}, {firstName} and {role} in a string from the site data. */
export function fill(text = '', site) {
  return text
    .replaceAll('{name}', site.name)
    .replaceAll('{firstName}', site.name.split(' ')[0])
    .replaceAll('{role}', site.role.toLowerCase())
}

/** "https://github.com/foo/" -> "github.com/foo" */
export const prettyUrl = (url = '') => url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')

/** Hostname for a URL, for the fake browser bar on project cards. */
export const hostname = (url = '') => prettyUrl(url).split('/')[0]

/** True when the visitor asked their system for less motion. */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** True on devices with a mouse or trackpad (not touch screens). */
export const hasFinePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

/** Turns a placeholder label off everywhere when site.showPlaceholderLabels is false. */
export const showPlaceholder = (entry, site) => Boolean(entry?.placeholder && site.showPlaceholderLabels)
