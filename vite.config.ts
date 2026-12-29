import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { site } from './src/content.ts'

/**
 * The site's address, which link previews need for their picture. Vercel and
 * Netlify say what it is when they build the site; anywhere else, set SITE_URL.
 */
const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL, URL: NETLIFY_URL } = process.env
const address =
  SITE_URL ?? (VERCEL_PROJECT_PRODUCTION_URL ? `https://${VERCEL_PROJECT_PRODUCTION_URL}` : (NETLIFY_URL ?? ''))

/** What shows when the site's link is pasted somewhere. The words come from content.ts. */
const linkPreview: Plugin = {
  name: 'link-preview',
  transformIndexHtml: () =>
    [
      { name: 'description', content: site.intro },
      { property: 'og:type', content: 'website' },
      { property: 'og:title', content: 'Nicole Zheng' },
      { property: 'og:description', content: site.intro },
      { property: 'og:image', content: `${address.replace(/\/$/, '')}/preview.jpg` },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: `a silver canon camera floating on water, next to the words "${site.title}"` },
      { name: 'twitter:card', content: 'summary_large_image' },
    ].map((attrs) => ({ tag: 'meta', attrs, injectTo: 'head' })),
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), linkPreview],
})
