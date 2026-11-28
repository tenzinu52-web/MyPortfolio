import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { site } from './src/data/site.js'
import { isRealUrl } from './src/lib/utils.js'

const esc = (value = '') =>
  String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/**
 * Copies the text from src/data/site.js into index.html at build time, so the
 * <title>, description, social-preview tags and structured data always match
 * the site's content.
 */
function siteMeta() {
  const title = site.seo.title || `${site.name} | ${site.role}`
  const description = site.seo.description
  const siteUrl = isRealUrl(site.seo.siteUrl) ? site.seo.siteUrl : ''
  const sameAs = Object.values(site.socials).filter(isRealUrl)
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    jobTitle: site.role,
    description,
    ...(siteUrl && { url: siteUrl }),
    ...(sameAs.length && { sameAs }),
  }
  const seoExtra = [
    siteUrl && `<link rel="canonical" href="${esc(siteUrl)}" />`,
    siteUrl && `<meta property="og:url" content="${esc(siteUrl)}" />`,
    siteUrl && site.seo.ogImage && `<meta property="og:image" content="${esc(new URL(site.seo.ogImage, siteUrl).href)}" />`,
  ]
    .filter(Boolean)
    .join('\n    ')

  return {
    name: 'site-meta',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html
          .replaceAll('{{TITLE}}', esc(title))
          .replaceAll('{{DESCRIPTION}}', esc(description))
          .replaceAll('{{NAME}}', esc(site.name))
          .replaceAll('{{SEO_EXTRA}}', seoExtra)
          .replaceAll('{{JSON_LD}}', JSON.stringify(person).replace(/</g, '\\u003c')),
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), siteMeta()],
  build: { target: 'es2022', chunkSizeWarningLimit: 1200 },
})
