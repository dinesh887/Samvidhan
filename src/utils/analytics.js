const GA4_MEASUREMENT_ID = 'G-6B60XXVX8E'
const PRODUCTION_HOSTNAME = 'www.mysamvidhan.in'
const initializedKey = '__mysamvidhanGa4Initialized'
const trackedKey = '__mysamvidhanGa4TrackedEvents'
const campaignParameters = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_id', 'gclid', 'gbraid', 'wbraid']

function analyticsPageLocation() {
  const url = new URL(window.location.href)
  const safeParams = new URLSearchParams()
  for (const name of campaignParameters) {
    const value = url.searchParams.get(name)
    if (value && /^[\w.-]{1,120}$/.test(value)) safeParams.set(name, value)
  }
  url.search = safeParams.toString()
  url.hash = ''
  return url.toString()
}

export function isProductionAnalyticsEnabled() {
  return Boolean(
    import.meta.env.PROD &&
    typeof window !== 'undefined' &&
    window.location.hostname.toLowerCase() === PRODUCTION_HOSTNAME,
  )
}

export function initializeAnalytics(language = 'en') {
  if (!isProductionAnalyticsEnabled() || window[initializedKey]) return false

  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() { window.dataLayer.push(arguments) }
  window.gtag('js', new Date())
  window.gtag('config', GA4_MEASUREMENT_ID, { send_page_view: false })

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`
  script.dataset.mysamvidhanGa4 = 'true'
  document.head.appendChild(script)

  window[initializedKey] = true
  window[trackedKey] = new Set()
  trackEvent('page_view', {
    page_location: analyticsPageLocation(),
    page_path: window.location.pathname,
    page_title: document.title,
    language,
  })
  return true
}

export function trackEvent(eventName, parameters = {}) {
  if (!isProductionAnalyticsEnabled() || typeof window.gtag !== 'function') return false
  window.gtag('event', eventName, parameters)
  return true
}

export function trackEventOnce(eventName, key, parameters = {}) {
  if (!isProductionAnalyticsEnabled() || typeof window.gtag !== 'function') return false
  const tracked = window[trackedKey] || (window[trackedKey] = new Set())
  if (tracked.has(key)) return false
  tracked.add(key)
  return trackEvent(eventName, parameters)
}
