import { buildStructuredData } from '../utils/structuredData'

export default function SchemaJsonLd({ pathname, search = '', language = 'en' }) {
  const graph = buildStructuredData(pathname, search, language)

  if (!graph.length) return null

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  }).replace(/</g, '\\u003c')

  return <script id="samvidhan-jsonld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
}
