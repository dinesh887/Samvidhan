import { articles, getArticleById } from '../data/articles.js'
import { currentAffairs, getCurrentAffairBySlug } from '../data/currentAffairs.js'
import { faqs } from '../data/faqs.js'
import { siteConfig, getSeoRoute } from '../data/seoConfig.js'
import { getBreadcrumbItems, translateBreadcrumb } from './breadcrumbItems.js'
import { getCanonicalUrl } from './seoMetadata.js'

const SITE_URL = (import.meta.env?.VITE_SITE_URL || (typeof process !== 'undefined' ? process.env?.VITE_SITE_URL : '') || siteConfig.url).replace(/\/+$/, '')
const ORGANIZATION_ID = `${SITE_URL}#organization`
const WEBSITE_ID = `${SITE_URL}#website`
const LOGO_URL = `${SITE_URL}/images/mysamvidhan-logo.svg`
const localize = (value, language) => typeof value === 'string' ? value : value?.[language] || value?.en || ''
const nonEmpty = (value) => typeof value === 'string' && value.trim() ? value.trim() : undefined

function breadcrumbSchema(pathname, search, language, pageUrl) {
  const items = getBreadcrumbItems(pathname, search, {
    language,
    t: (key) => translateBreadcrumb(key, language),
    pick: (value) => localize(value, language),
  })
  if (!items.length || items.some((item) => !item.label)) return null
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      ...(item.to ? { item: getCanonicalUrl(item.to) } : {}),
    })),
  }
}

function listSchema(pathname, language) {
  const isArticles = pathname === '/articles'
  const items = isArticles ? articles : currentAffairs
  return {
    '@type': 'ItemList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${SITE_URL}${isArticles ? `/article/${item.number}` : `/current-affairs/${item.slug}`}`,
      name: isArticles ? `Article ${item.number}` : localize(item.title, language),
    })),
  }
}

function pageType(pathname, isSearch) {
  if (isSearch) return 'SearchResultsPage'
  if (pathname === '/faq') return 'FAQPage'
  if (pathname === '/about') return 'AboutPage'
  if (pathname === '/contact') return 'ContactPage'
  if (pathname === '/articles' || pathname === '/current-affairs' || pathname === '/fundamental-rights' || pathname === '/amendments') return 'CollectionPage'
  return 'WebPage'
}

export function buildStructuredData(pathname, search = '', language = 'en') {
  const path = pathname.replace(/\/+$/, '') || '/'
  const route = getSeoRoute(path)
  const isSearch = path === '/search' || (path === '/articles' && new URLSearchParams(search).has('q'))
  const articleMatch = path.match(/^\/article\/([^/]+)$/)
  const affairMatch = path.match(/^\/current-affairs\/([^/]+)$/)
  const article = articleMatch ? getArticleById(decodeURIComponent(articleMatch[1])) : null
  const affair = affairMatch ? getCurrentAffairBySlug(decodeURIComponent(affairMatch[1])) : null

  if ((route.indexable === false && !isSearch && path !== '/privacy-policy') || (articleMatch && !article) || (affairMatch && !affair)) return []
  if (!article && !affair && path !== '/' && !isSearch && !route.title) return []

  const pageUrl = getCanonicalUrl(path)
  const lang = language === 'mr' ? 'mr-IN' : 'en-IN'
  const articleTitle = article ? localize(article.migrated?.title || article.title, language) : ''
  const title = article
    ? `Article ${article.number} — ${articleTitle}`
    : affair ? localize(affair.seo?.title || affair.title, language) : localize(route.title, language)
  const description = article
    ? localize(article.migrated?.simpleExplanation || article.summary, language)
    : affair ? localize(affair.seo?.description || affair.summary || affair.shortDescription, language) : localize(route.description, language)
  const breadcrumb = breadcrumbSchema(path, search, language, pageUrl)
  const type = pageType(path, isSearch)
  const pageId = `${pageUrl}#webpage`
  const graph = []

  if (path === '/') {
    graph.push({
      '@type': 'Organization', '@id': ORGANIZATION_ID, name: 'MySamvidhan', url: SITE_URL,
      logo: { '@type': 'ImageObject', url: LOGO_URL },
    }, {
      '@type': 'WebSite', '@id': WEBSITE_ID, name: 'MySamvidhan', url: SITE_URL,
      publisher: { '@id': ORGANIZATION_ID }, inLanguage: ['en-IN', 'mr-IN'],
      potentialAction: { '@type': 'SearchAction', target: `${SITE_URL}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
    })
  }

  const page = {
    '@type': type,
    '@id': pageId,
    url: pageUrl,
    name: nonEmpty(title),
    ...(nonEmpty(description) ? { description: description.trim() } : {}),
    isPartOf: { '@id': WEBSITE_ID },
    inLanguage: lang,
    ...(breadcrumb ? { breadcrumb: { '@id': breadcrumb['@id'] } } : {}),
  }
  if (path === '/search' || (path === '/articles' && isSearch)) {
    page.potentialAction = { '@type': 'SearchAction', target: `${SITE_URL}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' }
  }
  if (path === '/articles' || path === '/current-affairs') page.mainEntity = listSchema(path, language)

  if (path === '/faq') {
    const questions = faqs.filter((faq) => nonEmpty(localize(faq.q, language)) && nonEmpty(localize(faq.a, language)))
    if (questions.length) page.mainEntity = questions.map((faq) => ({
      '@type': 'Question', name: localize(faq.q, language),
      acceptedAnswer: { '@type': 'Answer', text: localize(faq.a, language) },
    }))
  }
  graph.push(page)
  if (breadcrumb) graph.push(breadcrumb)

  if (article || affair) {
    const entityId = `${pageUrl}#article`
    page.mainEntity = { '@id': entityId }
    const entity = {
      '@type': affair ? 'NewsArticle' : 'Article',
      '@id': entityId,
      headline: nonEmpty(article ? articleTitle : localize(affair?.title, language)),
      ...(nonEmpty(description) ? { description: description.trim() } : {}),
      mainEntityOfPage: { '@id': pageId },
      url: pageUrl,
      inLanguage: lang,
      publisher: { '@id': ORGANIZATION_ID },
    }
    const image = article ? article.image : localize(affair?.image, language)
    const datePublished = affair?.publishedAt || article?.datePublished
    const dateModified = affair?.updatedAt || article?.dateModified
    const author = article?.author || affair?.author
    const keywords = article?.migrated?.keywords || article?.keywords || affair?.keywords
    const section = article?.number || article?.category || affair?.category
    if (nonEmpty(image)) entity.image = image.startsWith('http') ? image : `${SITE_URL}${image.startsWith('/') ? '' : '/'}${image}`
    if (nonEmpty(datePublished)) entity.datePublished = datePublished
    if (nonEmpty(dateModified)) entity.dateModified = dateModified
    if (author) entity.author = typeof author === 'string' ? { '@type': 'Person', name: author } : author
    if (nonEmpty(section)) entity.articleSection = section
    if (Array.isArray(keywords) && keywords.length) entity.keywords = keywords.join(', ')
    else if (nonEmpty(keywords)) entity.keywords = keywords
    graph.push(entity)
  }

  return graph
}
