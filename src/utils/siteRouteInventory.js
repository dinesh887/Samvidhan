import { articles, articlePath } from '../data/articles.js'
import { amendments, amendmentPath } from '../data/amendments.js'
import { currentAffairs, currentAffairsPath } from '../data/currentAffairs.js'
import { fundamentalRights } from '../data/fundamentalRights.js'
import { getSeoRoute } from '../data/seoConfig.js'
import { getCanonicalUrl, normalizeRoutePath } from './siteUrls.js'

const staticPaths = [
  '/', '/articles', '/current-affairs', '/fundamental-rights',
  '/fundamental-duties', '/directive-principles', '/amendments',
  '/preamble', '/quiz', '/faq', '/learn', '/exam-preparation',
  '/about', '/contact', '/privacy-policy', '/terms-and-conditions', '/disclaimer',
  '/editorial-policy', '/fact-checking-policy', '/corrections-policy',
]

export function getIndexableSiteRoutes() {
  const candidates = [
    ...staticPaths,
    ...articles.map((item) => articlePath(item.number)),
    ...fundamentalRights.map((item) => `/fundamental-rights/${item.slug}`),
    ...currentAffairs.map((item) => currentAffairsPath(item.slug)),
    ...amendments.map((item) => amendmentPath(item.slug)),
  ].map(normalizeRoutePath)

  return [...new Set(candidates)]
    .filter((path) => getSeoRoute(path).indexable !== false)
    .map((path) => ({ path, canonical: getCanonicalUrl(path) }))
}
