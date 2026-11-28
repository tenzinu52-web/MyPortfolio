# 3D portfolio: Ugyen Tenzin

A light/dark, glassmorphism portfolio with a real-time 3D hero.
React 19 · Tailwind CSS 4 · React Three Fiber + drei · Framer Motion · GSAP · Lenis · Lucide.

```bash
npm install
npm run dev       # local preview
npm run build     # production build in dist/
npm run shots     # retake project screenshots from the live sites (needs Chrome or Edge)
```

## Editing content

Everything you see comes from **`src/data/site.js`**: name, links, hero cards, About,
the Journey timeline, skills, projects and contact text. Entries with `placeholder: true`
show a small dashed "Placeholder" label until you fill them in and delete that line.

Still to fill in:

| What | Where in `site.js` |
| --- | --- |
| LinkedIn link | `socials.linkedin` |
| Start years for client work, own projects, first code | `journey[1–3].period` |
| Technologies used on each project | `portfolio.projects[].tech` |
| About text in your own words | `about.lead`, `about.paragraphs` |
| Live address (for SEO tags) | `seo.siteUrl` |
| CV PDF (optional) | `cv` |

## Project images

`npm run shots` opens each project's `demo` URL in headless Chrome and saves
`public/projects/<slug>.webp` (1440×900) and `<slug>-mobile.webp` (390×844 @2x).
To use your own image instead, set `image` / `mobileImage` on the project.

## Contact form

Same as before:

1. **`VITE_FORM_ENDPOINT` set** (in `.env`): the message is POSTed as JSON (Formspree, Getform, Web3Forms with `VITE_FORM_ACCESS_KEY`).
2. **Otherwise**: the visitor's email app opens with the message filled in, addressed to `email`.

## How it's built

| Piece | File |
| --- | --- |
| 3D hero (portrait disc, chrome frame, orbits, floating shapes, particles) | `src/components/hero/HeroScene.jsx`, lazy-loaded |
| Hero text intro, floating cards, mouse parallax | `src/components/hero/Hero.jsx` (GSAP + Framer Motion) |
| Loading screen | `src/components/layout/Loader.jsx` |
| Floating pill nav with animated indicator, theme toggle | `src/components/layout/Navbar.jsx` |
| 3D tilt cards | `src/components/ui/TiltCard.jsx` |
| Chat widget (answers from `site.js`, not a live chat) | `src/components/widgets/ChatWidget.jsx` |
| Custom cursor, back-to-top | `src/components/widgets/` |
| Colour tokens for light and dark | `src/index.css` |

Performance and accessibility: the 3D scene loads in its own chunk after the page, pauses
when scrolled out of view, and uses studio lighting generated in code (no downloads).
With "reduce motion" turned on, smooth scrolling, parallax, floating and the custom cursor
are switched off and all content is shown immediately. Text colours meet WCAG AA in both themes.
