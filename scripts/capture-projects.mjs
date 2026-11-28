/**
 * Takes a screenshot of every project's live site and saves it as
 * public/projects/<slug>.webp for the project cards.
 *
 *   npm run shots              all projects
 *   npm run shots -- klean     only projects whose slug contains "klean"
 *
 * Needs Google Chrome or Microsoft Edge installed. Set CHROME_PATH to use another browser.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'
import { site, slugify } from '../src/data/site.js'

const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean)
const browser = candidates.find((path) => existsSync(path))
if (!browser) throw new Error('No Chrome or Edge found. Set CHROME_PATH to your browser.')

const outDir = new URL('../public/projects/', import.meta.url)
mkdirSync(outDir, { recursive: true })
const filter = process.argv[2]?.toLowerCase()

// Desktop: 1440×900 at 1x. Mobile: 390×844 at 2x, for a crisp phone mock-up.
const VIEWS = [
  { suffix: '', width: 1440, height: 900, scale: 1, quality: 78 },
  { suffix: '-mobile', width: 390, height: 844, scale: 2, quality: 74 },
]

const toPath = (url) => decodeURIComponent(url.pathname).replace(/^\/([A-Za-z]:)/, '$1')

for (const project of site.portfolio.projects) {
  const slug = slugify(project.title)
  if (filter && !slug.includes(filter)) continue
  for (const view of VIEWS) {
    const raw = join(tmpdir(), `shot-${slug}${view.suffix}.png`)
    process.stdout.write(`${(project.title + view.suffix).padEnd(32)} `)
    try {
      execFileSync(
        browser,
        [
          '--headless=new',
          '--hide-scrollbars',
          '--disable-gpu',
          `--force-device-scale-factor=${view.scale}`,
          `--window-size=${view.width},${view.height}`,
          '--virtual-time-budget=9000',
          `--screenshot=${raw}`,
          project.demo,
        ],
        { stdio: 'ignore', timeout: 60000 },
      )
      await sharp(raw)
        .resize(view.width * view.scale, view.height * view.scale, { fit: 'cover', position: 'top' })
        .webp({ quality: view.quality })
        .toFile(toPath(new URL(`${slug}${view.suffix}.webp`, outDir)))
      rmSync(raw, { force: true })
      console.log(`saved public/projects/${slug}${view.suffix}.webp`)
    } catch (error) {
      console.log(`failed: ${error.message.split('\n')[0]}`)
    }
  }
}
