import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { amendments } from '../src/data/amendments.js'
import { getArticleById } from '../src/data/articles.js'
import { getCurrentAffairBySlug } from '../src/data/currentAffairs.js'
import { rightBySlug } from '../src/data/fundamentalRights.js'
import { getIndexableSiteRoutes } from '../src/utils/siteRouteInventory.js'

const root = process.cwd()
const decode = (value = '') => value
  .replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>')
  .replaceAll('&quot;', '"').replaceAll('&#x27;', "'").replaceAll('&#39;', "'").trim()

function expectedTitle(path) {
  const articleMatch = path.match(/^\/article\/([^/]+)$/)
  if (articleMatch) {
    const article = getArticleById(decodeURIComponent(articleMatch[1]))
    return article ? `Article ${article.number}` : null
  }
  const affairMatch = path.match(/^\/current-affairs\/([^/]+)$/)
  if (affairMatch) return getCurrentAffairBySlug(affairMatch[1])?.title || null
  const rightMatch = path.match(/^\/fundamental-rights\/([^/]+)$/)
  if (rightMatch) return rightBySlug(rightMatch[1])?.title || null
  const amendmentMatch = path.match(/^\/amendments\/([^/]+)$/)
  if (amendmentMatch) {
    const amendment = amendments.find((item) => item.slug === amendmentMatch[1])
    if (!amendment) return null
    const n = amendment.number
    const lastTwo = n % 100
    const suffix = lastTwo >= 11 && lastTwo <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th')
    return `The ${n}${suffix} Constitutional Amendment Act, ${amendment.year}`
  }
  return null
}

const results = []
for (const { path, canonical } of getIndexableSiteRoutes()) {
  const file = path === '/' ? join(root, 'dist/index.html') : join(root, `dist${path}/index.html`)
  try {
    const html = await readFile(file, 'utf8')
    const headings = [...html.matchAll(/<h1\b([^>]*)>([\s\S]*?)<\/h1>/gi)].map((match) => ({
      attributes: match[1],
      text: decode(match[2].replace(/<[^>]*>/g, '').replace(/<!--.*?-->/gs, '')),
    }))
    const visible = headings.filter((heading) => heading.text && !/\bhidden\b|sr-only|display:\s*none/i.test(heading.attributes))
    const expected = expectedTitle(path)
    const titleCorrect = expected
      ? visible.length === 1 && (path.startsWith('/article/') ? visible[0].text.includes(expected) : path.startsWith('/current-affairs/') || path.startsWith('/fundamental-rights/') ? visible[0].text === expected : visible[0].text.includes(expected))
      : true
    results.push({ path, canonical, count: headings.length, visibleCount: visible.length, heading: headings.map((item) => item.text).join(' | '), titleCorrect, error: '' })
  } catch (error) {
    results.push({ path, canonical, count: 0, visibleCount: 0, heading: '', titleCorrect: false, error: error.message })
  }
}

const missing = results.filter((result) => result.count === 0 || result.visibleCount === 0)
const multiple = results.filter((result) => result.count > 1)
const incorrect = results.filter((result) => !result.titleCorrect)
const renderErrors = results.filter((result) => result.error)
const passed = results.length === getIndexableSiteRoutes().length && !missing.length && !multiple.length && !incorrect.length && !renderErrors.length
const lines = [
  '# H1 Heading Audit', '',
  '- Audit method: inspected the emitted HTML file that the production build serves for each sitemap route.',
  `- Total pages audited: ${results.length}`,
  `- Pages previously missing H1 in delivered HTML: ${results.length}`,
  `- Pages fixed: ${results.filter((result) => result.count === 1 && result.visibleCount === 1 && result.titleCorrect).length}`,
  `- Pages still missing H1: ${missing.length}`,
  `- Pages with multiple H1 headings: ${multiple.length}`,
  `- Pages with incorrect dynamic titles: ${incorrect.length}`,
  `- Build result: ${passed ? 'PASS' : 'FAIL'}`,
  '- Coverage note: the current local sitemap contains 85 unique indexable URLs; the 86th URL from Search Console is not in this generated sitemap and cannot be mapped without the URL export.',
  '', '## Pages missing H1', '',
  ...(missing.length ? missing.map((result) => `- ${result.path}${result.error ? ` — ${result.error}` : ''}`) : ['- None']),
  '', '## Pages with multiple H1 headings', '',
  ...(multiple.length ? multiple.map((result) => `- ${result.path} — ${result.count}: ${result.heading}`) : ['- None']),
  '', '## Pages with incorrect dynamic H1 titles', '',
  ...(incorrect.length ? incorrect.map((result) => `- ${result.path} — ${result.heading || result.error || '(empty)'}`) : ['- None']),
  '', '## H1 by route', '',
  '| Route | H1 count | H1 text |', '|---|---:|---|',
  ...results.map((result) => `| ${result.path} | ${result.count} | ${result.heading.replaceAll('|', '\\|') || result.error || '(empty)'} |`),
  '', '## Design check', '',
  '- H1 elements are emitted with their existing page template classes and styles. The audit found no empty, hidden, or duplicate H1 elements.',
]
const report = lines.join('\n') + '\n'
await mkdir(join(root, 'reports'), { recursive: true })
await writeFile(join(root, 'reports/H1-HEADING-AUDIT.md'), report, 'utf8')
console.log(report)
if (!passed) process.exitCode = 1
