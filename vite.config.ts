import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { sections, site } from './src/content.ts'

/**
 * The site's address, which Google and link previews need. Vercel and Netlify
 * say what it is when they build the site; anywhere else, set SITE_URL.
 */
const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL, URL: NETLIFY_URL } = process.env
const address = (
  SITE_URL ?? (VERCEL_PROJECT_PRODUCTION_URL ? `https://${VERCEL_PROJECT_PRODUCTION_URL}` : (NETLIFY_URL ?? ''))
).replace(/\/$/, '')

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

const { name, title, description, school } = site.search
const profiles = site.links.flatMap(({ url }) => (url?.startsWith('https://') ? [url] : []))

/**
 * Tells Google what to call the site, which picture to show next to it, who it
 * is about, and which other pages are the same person.
 */
const aboutSite = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${address}/#website`,
      name,
      // What Google can fall back on if it doesn't use the name.
      ...(address ? { alternateName: new URL(address).hostname } : {}),
      url: `${address}/`,
    },
    {
      '@type': 'WebPage',
      '@id': `${address}/#webpage`,
      url: `${address}/`,
      name: title,
      description,
      isPartOf: { '@id': `${address}/#website` },
      about: { '@id': `${address}/#person` },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: `${address}/camera-square.jpg`,
        width: 1200,
        height: 1200,
      },
    },
    {
      '@type': 'Person',
      '@id': `${address}/#person`,
      name,
      url: `${address}/`,
      affiliation: { '@type': 'CollegeOrUniversity', name: school },
      sameAs: profiles,
    },
  ],
}

/** Everything written on the site as a plain page, for anything that can't run JavaScript. */
const plainPage = [
  `<h1>${escape(name)}</h1><p>${escape(description)}</p>`,
  `<p>${site.links.flatMap(({ label, url }) => (url ? [`<a href="${escape(url)}">${escape(label)}</a>`] : [])).join(' ')}</p>`,
  ...sections.map(
    (section) =>
      `<h2>${escape(section.title)}</h2>` +
      section.photos
        .map(
          (photo) =>
            `<h3>${escape(photo.title)}</h3>` +
            [photo, ...(photo.more ?? []).filter((page) => page.story?.length)]
              .map((page) =>
                [
                  page === photo ? page.caption : [page.title, page.caption].filter(Boolean).join(': '),
                  ...(page.story ?? []),
                  ...(page.tech ? [page.tech.join(', ')] : []),
                ]
                  .map((text) => `<p>${escape(text)}</p>`)
                  .join(''),
              )
              .join(''),
        )
        .join(''),
  ),
].join('')

/** What Google reads, and what shows when the site's link is pasted somewhere. The words come from content.ts. */
const aboutPage: Plugin = {
  name: 'about-page',
  transformIndexHtml: (html) => ({
    html: html.replace(/<title>.*<\/title>/, () => `<title>${escape(title)}</title>`),
    tags: [
      ...[
        { name: 'description', content: description },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: name },
        { property: 'og:url', content: `${address}/` },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:image', content: `${address}/preview.jpg` },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: `a silver canon camera floating on water, next to the words "${site.title}"` },
        { name: 'twitter:card', content: 'summary_large_image' },
      ].map((attrs) => ({ tag: 'meta', attrs, injectTo: 'head' as const })),
      ...(address ? [{ tag: 'link', attrs: { rel: 'canonical', href: `${address}/` }, injectTo: 'head' as const }] : []),
      {
        tag: 'script',
        attrs: { type: 'application/ld+json' },
        children: JSON.stringify(aboutSite).replace(/</g, '\\u003c'),
        injectTo: 'head',
      },
      { tag: 'noscript', children: plainPage, injectTo: 'body' },
    ],
  }),
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), aboutPage],
})
