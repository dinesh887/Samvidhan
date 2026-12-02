import { writeFile } from 'node:fs/promises'
import { SITE_ORIGIN } from '../src/utils/siteUrls.js'
import { getIndexableSiteRoutes } from '../src/utils/siteRouteInventory.js'

const routes = getIndexableSiteRoutes()
const paths = routes.map(({ path }) => path)
if (new Set(paths).size !== paths.length) throw new Error('Duplicate canonical paths found in sitemap inventory')
for (const { path, canonical } of routes) {
  if (canonical !== `${SITE_ORIGIN}${path}` || !canonical.startsWith(`${SITE_ORIGIN}/`)) {
    throw new Error(`Invalid canonical sitemap entry: ${canonical}`)
  }
}

const xmlEscape = (value) => value.replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
})[character])
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(({ canonical }) => `  <url><loc>${xmlEscape(canonical)}</loc></url>`).join('\n')}\n</urlset>\n`

await writeFile(new URL('../public/sitemap.xml', import.meta.url), xml, 'utf8')
await writeFile(new URL('../public/robots.txt', import.meta.url), `User-agent: *\nAllow: /\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`, 'utf8')
console.log(`Wrote ${routes.length} indexable canonical routes to public/sitemap.xml`)
