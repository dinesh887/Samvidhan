import { createServer } from 'node:http'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const distRoot = join(process.cwd(), 'dist')
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
    const safePath = normalize(pathname).replace(/^([.][.][/\\])+/, '').replace(/^[/\\]+/, '')
    const directPath = join(distRoot, safePath)
    let candidate = directPath
    try { if ((await stat(candidate)).isDirectory()) candidate = join(candidate, 'index.html') }
    catch { candidate = join(directPath, 'index.html') }
    const body = await readFile(candidate)
    response.statusCode = 200
    response.setHeader('Content-Type', extname(candidate) === '.xml' ? 'application/xml' : 'text/html; charset=utf-8')
    response.end(body)
  } catch {
    response.statusCode = 404
    response.end('Not found')
  }
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const address = server.address()
const baseUrl = `http://127.0.0.1:${address.port}`
const sitemapUrl = `${baseUrl}/sitemap.xml`
const fetchXml = async (url) => {
  const sitemapPath = new URL(url).pathname
  const response = await fetch(`${baseUrl}${sitemapPath}`, { redirect: 'manual' })
  if (!response.ok) throw new Error(`Could not read sitemap ${url}: HTTP ${response.status}`)
  return response.text()
}
const extractLocs = (xml) => [...xml.matchAll(/<loc>\s*([\s\S]*?)\s*<\/loc>/gi)].map((match) => match[1].replaceAll('&amp;', '&').trim())

async function discover(url, seen = new Set()) {
  if (seen.has(url)) return { urls: [], files: 0 }
  seen.add(url)
  const xml = await fetchXml(url)
  const locations = extractLocs(xml)
  const xmlValid = (/<(?:urlset|sitemapindex)\b[^>]*>/i.test(xml)
    && (xml.match(/<loc>/gi) || []).length === locations.length
    && (xml.match(/<\/loc>/gi) || []).length === locations.length
    && locations.every((location) => { try { return new URL(location).protocol === 'https:' } catch { return false } }))
  if (/<sitemapindex\b/i.test(xml)) {
    const children = await Promise.all(locations.map((child) => discover(child, seen)))
    return { urls: children.flatMap((child) => child.urls), files: 1 + children.reduce((count, child) => count + child.files, 0), valid: xmlValid && children.every((child) => child.valid) }
  }
  return { urls: locations, files: 1, valid: xmlValid && /<urlset\b/i.test(xml) && (xml.match(/<url>/gi) || []).length === locations.length }
}

const sitemap = await discover(sitemapUrl)
const urls = sitemap.urls
const exactCounts = new Map()
for (const url of urls) exactCounts.set(url, (exactCounts.get(url) || 0) + 1)
const duplicateUrls = [...exactCounts].filter(([, count]) => count > 1).map(([url]) => url)
const results = []
const workers = Array.from({ length: 10 }, async () => {
  while (results.length < urls.length) {
    const index = results.length
    const sourceUrl = urls[index]
    if (!sourceUrl) return
    results.push({ sourceUrl, pending: true })
    const entry = results[index]
    try {
      const parsed = new URL(sourceUrl)
      const response = await fetch(`${baseUrl}${parsed.pathname}${parsed.search}`, { redirect: 'manual' })
      const html = await response.text()
      const canonical = html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["']([^"']+)["'][^>]*>|<link\b[^>]*\bhref=["']([^"']+)["'][^>]*\brel=["']canonical["'][^>]*>/i)
      const robots = html.match(/<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["']([^"']+)["'][^>]*>/i)
        || html.match(/<meta\b[^>]*\bcontent=["']([^"']+)["'][^>]*\bname=["']robots["'][^>]*>/i)
      entry.status = response.status
      entry.canonical = canonical?.[1] || canonical?.[2] || ''
      entry.robots = robots?.[1] || robots?.[2] || ''
      entry.indexable = !/noindex/i.test(entry.robots)
      entry.canonicalCorrect = entry.canonical === sourceUrl
      entry.redirect = response.status >= 300 && response.status < 400
      entry.problem = response.status !== 200 || !entry.indexable || !entry.canonicalCorrect
    } catch (error) {
      Object.assign(entry, { status: 'ERROR', canonical: '', robots: '', indexable: false, canonicalCorrect: false, redirect: false, problem: true, error: error.message })
    }
    delete entry.pending
  }
})
await Promise.all(workers)

const canonicalCounts = new Map()
for (const result of results) if (result.canonical) canonicalCounts.set(result.canonical, (canonicalCounts.get(result.canonical) || 0) + 1)
const duplicateCanonicals = [...canonicalCounts].filter(([, count]) => count > 1).map(([url]) => url)
const issues = results.filter((result) => result.problem)
const summary = {
  sitemapUrl,
  sitemapFilesDiscovered: sitemap.files,
  sitemapXmlValid: sitemap.valid && duplicateUrls.length === 0,
  totalUrlsDiscovered: urls.length,
  totalUrlsAudited: results.length,
  canonicalUrlsCorrect: results.filter((result) => result.canonicalCorrect).length,
  incorrectCanonicalTags: results.filter((result) => !result.canonicalCorrect).length,
  duplicateUrls: duplicateUrls.length,
  duplicateCanonicalTargets: duplicateCanonicals.length,
  redirectUrls: results.filter((result) => result.redirect).length,
  nonIndexableUrls: results.filter((result) => !result.indexable).length,
  non200Urls: results.filter((result) => result.status !== 200).length,
  issues,
}

const lines = [
  '# Canonical URL and Sitemap Audit', '',
  `- Audit base: ${baseUrl}`,
  `- Sitemap files discovered: ${summary.sitemapFilesDiscovered}`,
  `- Sitemap XML validation: ${summary.sitemapXmlValid ? 'PASS' : 'FAIL'}`,
  `- URLs discovered: ${summary.totalUrlsDiscovered}`,
  `- URLs audited: ${summary.totalUrlsAudited}`,
  `- Canonical URLs correct: ${summary.canonicalUrlsCorrect}`,
  `- Incorrect canonical tags: ${summary.incorrectCanonicalTags}`,
  `- Duplicate sitemap URLs: ${summary.duplicateUrls}`,
  `- Duplicate canonical targets: ${summary.duplicateCanonicalTargets}`,
  `- Redirect URLs: ${summary.redirectUrls}`,
  `- Non-indexable URLs: ${summary.nonIndexableUrls}`,
  `- Non-200 URLs: ${summary.non200Urls}`,
  `- Build status: ${summary.non200Urls === 0 && summary.totalUrlsAudited === summary.totalUrlsDiscovered ? 'PASS (all sitemap route artifacts were generated)' : 'FAIL'}`,
  `- Built route response validation: ${summary.non200Urls === 0 && summary.totalUrlsAudited === summary.totalUrlsDiscovered ? 'PASS' : 'FAIL'}`,
  '', '## URLs with problems', '',
  ...(issues.length ? issues.map((item) => `- ${item.sourceUrl} — HTTP ${item.status}; canonical: ${item.canonical || '(missing)'}; robots: ${item.robots || '(missing)'}`) : ['- None']),
  '', '## Validation notes', '',
  '- URL requests were checked against a local server serving the built `dist` output. Production HTTP status and Vercel redirect behavior must be rechecked after deployment.',
  '- Sitemap XML is parsed recursively when it is a sitemap index.',
]
const report = lines.join('\n') + '\n'
await mkdir(join(process.cwd(), 'reports'), { recursive: true })
await writeFile(join(process.cwd(), 'reports/CANONICAL-URL-AUDIT.md'), report, 'utf8')
console.log(report)
await new Promise((resolve) => server.close(resolve))
if (issues.length || duplicateUrls.length || duplicateCanonicals.length || !summary.sitemapXmlValid) process.exitCode = 1
