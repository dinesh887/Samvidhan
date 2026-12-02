import { SITE_ORIGIN } from '../src/utils/siteUrls.js'

export default function handler(_request, response) {
  response.setHeader('Content-Type', 'text/plain; charset=utf-8')
  response.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400')
  response.status(200).send(`User-agent: *\nAllow: /\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`)
}
