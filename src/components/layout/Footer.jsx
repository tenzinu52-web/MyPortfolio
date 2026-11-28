import { Mail } from 'lucide-react'
import { site } from '../../data/site'
import { GithubIcon, LinkedinIcon } from '../../lib/icons'
import { scrollToId } from '../../lib/scroll'
import { isRealUrl } from '../../lib/utils'
import Reveal from '../ui/Reveal'

export default function Footer() {
  const socials = [
    { label: 'GitHub', href: site.socials.github, icon: GithubIcon },
    { label: 'LinkedIn', href: site.socials.linkedin, icon: LinkedinIcon },
    { label: 'Email', href: `mailto:${site.email}`, icon: Mail },
  ].filter((s) => s.href.startsWith('mailto:') || isRealUrl(s.href))

  return (
    <footer className="relative overflow-hidden border-t border-line pb-10 pt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal as="p" className="mx-auto max-w-xl text-center text-lg text-muted">
          {site.contact.closing}
        </Reveal>

        <Reveal
          as="p"
          delay={0.05}
          aria-hidden="true"
          className="mt-10 select-none text-center text-[clamp(3.5rem,15vw,13rem)] font-semibold leading-[0.85] tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_var(--line-strong)] [background:linear-gradient(180deg,var(--ink),transparent_95%)] [-webkit-background-clip:text] [background-clip:text]"
        >
          {site.name}
        </Reveal>

        <div className="mt-14 flex flex-col items-center justify-between gap-6 border-t border-line pt-8 md:flex-row">
          <nav aria-label="Footer">
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
              {site.nav.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(event) => {
                      event.preventDefault()
                      scrollToId(item.id)
                    }}
                    className="text-muted transition-colors hover:text-ink"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <ul className="flex items-center gap-2">
            {socials.map(({ label, href, icon: SocialIcon }) => (
              <li key={label}>
                <a
                  href={href}
                  aria-label={label}
                  {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="grid size-10 place-items-center rounded-full border border-line text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bg"
                >
                  <SocialIcon size={17} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-8 text-center text-sm text-muted md:text-left">
          © {new Date().getFullYear()} {site.name}. Designed and built in {site.location}.
        </p>
      </div>
    </footer>
  )
}
