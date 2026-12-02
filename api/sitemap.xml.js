import { SITE_ORIGIN } from '../src/utils/siteUrls.js'
import { getIndexableSiteRoutes } from '../src/utils/siteRouteInventory.js'

const escapeXml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
})[character])

export default function handler(_request, response) {
  const routes = getIndexableSiteRoutes()
  const entries = routes.map(({ canonical }) => `  <url><loc>${escapeXml(canonical)}</loc></url>`).join('\n')
  response.setHeader('Content-Type', 'application/xml; charset=utf-8')
  response.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, must-revalidate')
  response.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`)
}
