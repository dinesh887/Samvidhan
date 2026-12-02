import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer as createViteServer } from 'vite'
import { getIndexableSiteRoutes } from '../src/utils/siteRouteInventory.js'

const root = process.cwd()
const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { default: App } = await vite.ssrLoadModule('/src/App.jsx')
const routes = getIndexableSiteRoutes()
const stripTags = (value) => value
  .replace(/<(script|style|svg|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<(nav|aside|footer)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]*>/g, ' ')
  .replace(/<!--.*?-->/gs, ' ')
const decode = (value) => value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (match, code) => {
  if (code.startsWith('#x')) return String.fromCodePoint(parseInt(code.slice(2), 16))
  if (code.startsWith('#')) return String.fromCodePoint(parseInt(code.slice(1), 10))
  return ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" })[code.toLowerCase()] || match
})
const wordCount = (text) => [...text.matchAll(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’.-][\p{L}\p{M}\p{N}]+)*/gu)].length
const pageType = (path) => path === '/' ? 'homepage'
  : path.startsWith('/article/') ? 'constitution-article'
    : path.startsWith('/current-affairs/') ? 'current-affairs-detail'
      : path.startsWith('/fundamental-rights/') ? 'fundamental-rights-detail'
        : path.startsWith('/amendments/') ? 'amendment-detail'
          : ({ '/articles': 'article-listing', '/current-affairs': 'current-affairs-listing', '/fundamental-rights': 'fundamental-rights-listing', '/amendments': 'amendment-listing' })[path] || 'static-page'
const rows = []

try {
  for (const { path } of routes) {
    for (const language of ['en', 'mr']) {
      globalThis.window = {
        location: { pathname: path, search: '', href: `https://www.mysamvidhan.in${path}` },
        innerWidth: 1440,
        matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
        addEventListener: () => {}, removeEventListener: () => {},
      }
      globalThis.localStorage = { getItem: () => language === 'mr' ? 'mr' : null, setItem: () => {}, removeItem: () => {} }
      const html = renderToStaticMarkup(React.createElement(App))
      const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || ''
      const text = decode(stripTags(main)).replace(/\s+/g, ' ').trim()
      const headings = [...main.matchAll(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/gi)].map((match) => decode(stripTags(match[1])).replace(/\s+/g, ' ').trim()).filter(Boolean)
      const paragraphs = [...main.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map((match) => decode(stripTags(match[1])).replace(/\s+/g, ' ').trim()).filter((paragraph) => wordCount(paragraph) >= 12)
      rows.push({ path, language, type: pageType(path), words: wordCount(text), headings, paragraphs, text })
    }
  }
} finally {
  await vite.close()
}

const reviewFlags = rows.map((row) => ({
  ...row,
  review: (row.type.includes('detail') && row.words < 120) || (row.type.includes('listing') && row.words < 120) || (row.type === 'static-page' && row.words < 120),
}))
const fingerprints = new Map()
for (const row of reviewFlags) {
  const normalized = row.text.toLocaleLowerCase(row.language === 'mr' ? 'mr-IN' : 'en-IN').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
  if (!normalized) continue
  const key = `${row.language}:${normalized}`
  fingerprints.set(key, [...(fingerprints.get(key) || []), row.path])
}
const duplicates = [...fingerprints.entries()].filter(([, paths]) => paths.length > 1)
const paragraphUses = new Map()
for (const row of reviewFlags) for (const paragraph of new Set(row.paragraphs)) {
  const key = `${row.language}:${paragraph.toLocaleLowerCase(row.language === 'mr' ? 'mr-IN' : 'en-IN').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()}`
  paragraphUses.set(key, [...(paragraphUses.get(key) || []), row.path])
}
const repeatedParagraphs = [...paragraphUses.entries()].filter(([, paths]) => new Set(paths).size > 1)
const low = reviewFlags.filter((row) => row.review)
const means = Object.fromEntries(['en', 'mr'].map((language) => {
  const subset = reviewFlags.filter((row) => row.language === language)
  return [language, Math.round(subset.reduce((sum, row) => sum + row.words, 0) / Math.max(1, subset.length))]
}))
const csvEscape = (value) => `"${String(value).replaceAll('"', '""')}"`
const csv = [
  ['Route', 'Language', 'Page type', 'Main-content words', 'Content review flag', 'H1', 'H2/H3 headings'].map(csvEscape).join(','),
  ...reviewFlags.map((row) => [row.path, row.language, row.type, row.words, row.review ? 'Review' : '', row.headings[0] || '', row.headings.slice(1).join(' | ')].map(csvEscape).join(',')),
].join('\n') + '\n'
const report = [
  '# Content Quality Audit', '',
  `- Current indexable routes audited: ${routes.length}`,
  `- Route-language renditions audited: ${reviewFlags.length} (${routes.length} English and ${routes.length} Marathi)`,
  '- Word counts use visible text within the rendered main element, excluding navigation, sidebars, footers, scripts, and image alt text.',
  '- Review flags are triage signals only, not Google word-count thresholds: detail, listing, and static pages under 120 words. Contact pages may be brief when they provide direct and useful contact instructions.',
  `- Mean main-content words: English ${means.en}; Marathi ${means.mr}.`,
  `- Pages flagged for editorial review: ${low.length} route-language renditions across ${new Set(low.map((row) => row.path)).size} routes.`,
  `- Exact duplicate main-content fingerprints: ${duplicates.length}.`,
  `- Repeated substantive paragraphs across distinct pages: ${repeatedParagraphs.length}.`,
  '', '## Flagged pages', '',
  '| Route | Language | Type | Main-content words | H1 |', '|---|---|---|---:|---|',
  ...(low.length ? low.map((row) => `| ${row.path} | ${row.language} | ${row.type} | ${row.words} | ${row.headings[0] || ''} |`) : ['| None | | | | |']),
  '', '## Exact duplicate content', '',
  ...(duplicates.length ? duplicates.map(([, paths]) => `- ${paths.join(', ')}`) : ['- None detected.']),
  '', '## Repeated substantive paragraphs', '',
  ...(repeatedParagraphs.length ? [`- ${repeatedParagraphs.length} distinct paragraphs of at least 12 words recur across multiple routes. Many are shared through site-wide and related-content templates; this count does not mean the pages themselves are duplicates.`] : ['- None detected.']),
  '', '## Notes', '',
  '- Low word count is treated as a review signal, not a target. Existing source completeness, usefulness, originality, and evidence determine whether a page needs expansion.',
  '- The audit covers routes in the local generated sitemap. Search Console reported 86 URLs, while this sitemap currently contains 85 unique indexable routes; the extra URL is not present in the local route inventory.',
].join('\n') + '\n'

await mkdir(join(root, 'reports'), { recursive: true })
await writeFile(join(root, 'reports/CONTENT-QUALITY-AUDIT.md'), report, 'utf8')
await writeFile(join(root, 'reports/CONTENT-QUALITY-AUDIT.csv'), csv, 'utf8')
console.log(report)
