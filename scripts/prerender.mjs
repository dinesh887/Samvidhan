import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import React from 'react'
import { renderToString } from 'react-dom/server'
import { createServer as createViteServer } from 'vite'
import { getIndexableSiteRoutes } from '../src/utils/siteRouteInventory.js'
import { getSeoMetadata } from '../src/utils/seoMetadata.js'

const root = process.cwd()
const template = await readFile(join(root, 'dist/index.html'), 'utf8')
const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { default: App } = await vite.ssrLoadModule('/src/App.jsx')
const escapeHtml = (value = '') => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const setTag = (html, regex, replacement) => regex.test(html) ? html.replace(regex, replacement) : `${html}\n    ${replacement}`

function renderHead(path) {
  const metadata = getSeoMetadata(path, 'en')
  let html = template.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(metadata.title)}</title>`)
  html = setTag(html, /<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${escapeHtml(metadata.description)}" />`)
  html = setTag(html, /<meta\s+name="robots"[^>]*>/i, `<meta name="robots" content="${escapeHtml(metadata.robots)}" />`)
  html = setTag(html, /<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${escapeHtml(metadata.canonicalUrl)}" />`)
  html = setTag(html, /<meta\s+property="og:title"[^>]*>/i, `<meta property="og:title" content="${escapeHtml(metadata.title)}" />`)
  html = setTag(html, /<meta\s+property="og:description"[^>]*>/i, `<meta property="og:description" content="${escapeHtml(metadata.description)}" />`)
  html = setTag(html, /<meta\s+property="og:url"[^>]*>/i, `<meta property="og:url" content="${escapeHtml(metadata.canonicalUrl)}" />`)
  html = setTag(html, /<meta\s+property="og:type"[^>]*>/i, `<meta property="og:type" content="${escapeHtml(metadata.ogType)}" />`)
  html = setTag(html, /<meta\s+name="twitter:title"[^>]*>/i, `<meta name="twitter:title" content="${escapeHtml(metadata.title)}" />`)
  html = setTag(html, /<meta\s+name="twitter:description"[^>]*>/i, `<meta name="twitter:description" content="${escapeHtml(metadata.description)}" />`)
  return html
}

function renderPage(path, canonical) {
  globalThis.window = {
    location: { pathname: path, search: '', href: canonical },
    innerWidth: 1440,
    matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
    addEventListener: () => {}, removeEventListener: () => {},
  }
  globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} }
  const body = renderToString(React.createElement(App))
  return renderHead(path).replace('<div id="root"></div>', `<div id="root">${body}</div>`)
}

try {
  const routes = getIndexableSiteRoutes()
  for (const { path, canonical } of routes) {
    const output = path === '/' ? join(root, 'dist/index.html') : join(root, `dist${path}/index.html`)
    await mkdir(dirname(output), { recursive: true })
    await writeFile(output, renderPage(path, canonical), 'utf8')
  }
  console.log(`Server rendered visible page content and canonical metadata for ${routes.length} indexable routes.`)
} finally {
  await vite.close()
}
