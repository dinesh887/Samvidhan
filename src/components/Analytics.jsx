import { useEffect } from 'react'
import { useLanguage } from '../LanguageContext.jsx'
import { getArticleById } from '../data/articles.js'
import { getCurrentAffairBySlug } from '../data/currentAffairs.js'
import { initializeAnalytics, trackEvent, trackEventOnce } from '../utils/analytics.js'

const articleDetails = () => {
  const path = window.location.pathname
  const articleMatch = path.match(/^\/article\/([^/]+)$/)
  if (articleMatch) {
    const slug = decodeURIComponent(articleMatch[1])
    const article = getArticleById(slug)
    return article ? { type: 'constitutional_article', slug: String(article.number) } : null
  }
  const currentAffairsMatch = path.match(/^\/current-affairs\/([^/]+)$/)
  if (currentAffairsMatch) {
    const slug = decodeURIComponent(currentAffairsMatch[1])
    return getCurrentAffairBySlug(slug) ? { type: 'current_affairs', slug } : null
  }
  return null
}

export default function Analytics() {
  const { language } = useLanguage()

  useEffect(() => {
    initializeAnalytics(language)

    const detail = articleDetails()
    const pagePath = window.location.pathname
    if (detail) {
      trackEventOnce('view_article', `view_article:${pagePath}`, {
        content_type: detail.type,
        content_slug: detail.slug,
        page_path: pagePath,
        language,
      })
    }

    let scrollFrame = 0
    const thresholds = [25, 50, 75, 90]
    const reached = new Set()
    const onScroll = () => {
      if (scrollFrame) return
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0
        const root = document.documentElement
        const scrollable = Math.max(1, root.scrollHeight - window.innerHeight)
        const percent = Math.min(100, Math.round((window.scrollY / scrollable) * 100))
        for (const threshold of thresholds) {
          if (percent >= threshold && !reached.has(threshold)) {
            reached.add(threshold)
            trackEventOnce('scroll_depth', `scroll_depth:${pagePath}:${threshold}`, {
              percent_scrolled: threshold,
              page_path: pagePath,
              ...(detail ? { content_type: detail.type, content_slug: detail.slug } : {}),
            })
          }
        }
      })
    }

    const onClick = (event) => {
      const anchor = event.target.closest?.('a[href]')
      if (!anchor) return

      let target
      try { target = new URL(anchor.href, window.location.href) } catch { return }
      if (target.origin !== window.location.origin && /^https?:$/.test(target.protocol)) {
        trackEvent('outbound_click', {
          link_domain: target.hostname,
          link_type: anchor.relList.contains('sponsored') ? 'sponsored' : 'external',
          page_path: pagePath,
        })
        return
      }

      if (anchor.closest('header, nav, footer')) {
        trackEvent('navigation_click', {
          link_text: (anchor.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80),
          link_path: target.pathname,
          placement: anchor.closest('header') ? 'header' : anchor.closest('footer') ? 'footer' : 'navigation',
          language,
        })
      }
    }

    const onSearchSubmit = (event) => {
      const form = event.target
      if (!(form instanceof HTMLFormElement) || !form.matches('[role="search"], #search')) return
      const input = form.querySelector('input[type="search"], input[name="q"], #site-search, #global-search-input')
      const searchTerm = input?.value?.trim() || ''
      if (!searchTerm) return
      const resultCount = form.parentElement?.querySelectorAll('.global-search-results li').length
      trackEvent('site_search', {
        results_count: Number.isFinite(resultCount) ? resultCount : 0,
        search_length: Math.min(searchTerm.length, 100),
        language,
      })
    }

    let activeMilliseconds = 0
    let activeSince = document.visibilityState === 'visible' ? Date.now() : 0
    let engagementTimer
    const remaining = () => Math.max(0, 60_000 - activeMilliseconds)
    const markEngaged = () => {
      if (!detail) return
      trackEventOnce('article_engagement', `article_engagement:${pagePath}`, {
        content_type: detail.type,
        content_slug: detail.slug,
        engagement_seconds: 60,
        language,
      })
    }
    const startEngagementTimer = () => {
      if (!detail || document.visibilityState !== 'visible' || engagementTimer) return
      activeSince = Date.now()
      engagementTimer = window.setTimeout(markEngaged, remaining())
    }
    const pauseEngagementTimer = () => {
      if (!engagementTimer) return
      window.clearTimeout(engagementTimer)
      engagementTimer = undefined
      activeMilliseconds += Date.now() - activeSince
      activeSince = 0
    }
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') startEngagementTimer()
      else pauseEngagementTimer()
    }

    startEngagementTimer()
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('click', onClick, true)
    document.addEventListener('submit', onSearchSubmit, true)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame)
      pauseEngagementTimer()
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('submit', onSearchSubmit, true)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [language])

  return null
}
