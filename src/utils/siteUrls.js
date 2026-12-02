export const SITE_ORIGIN = 'https://www.mysamvidhan.in'

export function normalizeRoutePath(value = '/') {
  const pathname = new URL(value, `${SITE_ORIGIN}/`).pathname
  const normalized = pathname.replace(/\/+$/, '')
  return normalized || '/'
}

export function getCanonicalUrl(value = '/') {
  return `${SITE_ORIGIN}${normalizeRoutePath(value)}`
}
