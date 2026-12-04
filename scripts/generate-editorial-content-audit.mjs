import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { articles, articlePath } from '../src/data/articles.js'
import { localizedArticle, marathiArticles } from '../src/data/marathiArticles.js'
import { currentAffairs, currentAffairsPath } from '../src/data/currentAffairs.js'
import { localizedCurrentAffairs } from '../src/data/marathiCurrentAffairs.js'
import { amendments, amendmentPath } from '../src/data/amendments.js'
import { amendmentLearning } from '../src/data/amendmentLearning.js'

const root = process.cwd()
const wordCount = (value) => (String(value || '').match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*/gu) || []).length
const officialSource = (value = '') => {
  try {
    const host = new URL(value).hostname.toLowerCase()
    return host.endsWith('.gov.in') || host.endsWith('.nic.in') || host === 'sci.gov.in' || host.endsWith('.gov')
  } catch { return false }
}
const score = (points, total = 6) => `${points}/${total}`
const escapeCell = (value) => String(value || '').replaceAll('|', '\\|').replaceAll('\n', ' ')
const articleRows = []

for (const source of articles) {
  const english = localizedArticle(source, 'en')
  const marathi = localizedArticle(source, 'mr')
  const hasMrText = Boolean(source.migrated?.simpleExplanation?.mr || marathiArticles[source.number]?.content)
  const hasMrExample = Boolean(source.migrated?.example?.mr || marathiArticles[source.number]?.example)
  const contentWordsEn = wordCount(english.content || english.summary)
  const contentWordsMr = hasMrText ? wordCount(marathi.content || marathi.summary) : 0
  const textPresent = Boolean(source.constitutionalText || source.migrated?.officialText?.en)
  const sourcePresent = source.sources?.some((item) => officialSource(item.url)) || officialSource(source.migrated?.source?.url)
  const relatedPresent = Boolean(source.related?.length || source.migrated?.relatedIds?.length)
  const exampleEn = Boolean(english.example)
  const exampleMr = hasMrExample
  const scoreFor = (words, example, translation = true) => Math.min(6,
    (words >= 450 ? 2 : words >= 220 ? 1 : 0) +
    (textPresent ? 1 : 0) + (example ? 1 : 0) + (sourcePresent ? 1 : 0) + (relatedPresent ? 1 : 0) + (translation ? 1 : 0),
  )
  const issues = []
  if (!textPresent) issues.push('Official constitutional wording is not displayed in the current Article record; add it or clearly explain the scope of this explainer.')
  if (!source.migrated?.lastVerified) issues.push('No last-verified date is recorded in the source data.')
  if (!hasMrText) issues.push('A dedicated Marathi explanation was not found in the translation data; inspect rendered Marathi before publication.')
  if (!hasMrExample) issues.push('A dedicated Marathi practical example was not found; confirm the example is translated or add one.')
  issues.push('Verify wording, interpretation, and any judicial references against primary sources in both languages.')
  const action = !textPresent || contentWordsEn < 220 || contentWordsMr < 220 ? 'Improve' : 'Review'
  const priority = !textPresent || !source.migrated?.lastVerified ? 'P1' : 'P2'
  articleRows.push({
    route: articlePath(source.number),
    titleEn: english.title,
    titleMr: marathi.title,
    categoryEn: source.category,
    categoryMr: marathi.category,
    scoreEn: score(scoreFor(contentWordsEn, exampleEn)),
    scoreMr: score(scoreFor(contentWordsMr, exampleMr, hasMrText)),
    wordsEn: contentWordsEn,
    wordsMr: contentWordsMr,
    sources: sourcePresent ? 'Official Constitution source linked' : 'Primary source missing',
    issues: issues.join(' '),
    recommendation: 'Check the constitutional text and plain-language explanation, verify Marathi independently, add/update a verification date, and strengthen related links where relevant. Keep the current URL.',
    priority,
    action,
  })
}

const affairsEn = currentAffairs
const affairsMr = localizedCurrentAffairs(currentAffairs, 'mr')
const affairRows = currentAffairs.map((source, index) => {
  const mr = affairsMr[index]
  const sourceRecord = source.sourceTranslations || source.migration
  const verified = sourceRecord?.verified === true
  const official = source.sources?.some((item) => officialSource(item.url)) || officialSource(sourceRecord?.source?.url)
  const enWords = wordCount(source.summary) + (source.contentEn || []).reduce((sum, section) => sum + (section.paragraphs || []).reduce((n, paragraph) => n + wordCount(paragraph), 0), 0)
  const mrWords = wordCount(mr.summary) + (mr.content || []).reduce((sum, section) => sum + (section.paragraphs || []).reduce((n, paragraph) => n + wordCount(paragraph), 0), 0)
  const enSections = source.contentEn?.length || source.content?.length || 0
  const mrSections = mr.content?.length || 0
  const related = Boolean(source.relatedArticles?.length || source.relatedCurrentAffairs?.length || sourceRecord?.relatedSlugs?.length)
  const scoreFor = (words, sections, translation = true) => Math.min(6,
    (words >= 550 ? 2 : words >= 260 ? 1 : 0) + (sections >= 4 ? 1 : 0) +
    (source.sources?.length ? 1 : 0) + (source.publishedAt ? 1 : 0) +
    (verified ? 1 : 0) + (related ? 1 : 0) + (translation ? 1 : 0),
  )
  const issues = []
  if (!verified) issues.push('Source record is not marked verified; confirm each date, claim and procedural status.')
  if (!official) issues.push('No official primary source was detected in the source links; add the order, notification, government record or official data where available.')
  if (!source.updatedAt) issues.push('No explicit updated date is present in the story record.')
  if (mr.title === source.title) issues.push('Marathi title appears to fall back to English; review language parity.')
  issues.push('Check citizen impact, constitutional/legal relevance, original explanation and current links before treating as publication-ready.')
  const action = !verified || !official ? 'Review' : enWords < 260 || mrWords < 260 || enSections < 3 || mrSections < 3 ? 'Improve' : 'Review'
  return {
    route: currentAffairsPath(source.slug), titleEn: source.title, titleMr: mr.title,
    categoryEn: source.category, categoryMr: mr.category,
    scoreEn: score(scoreFor(enWords, enSections)), scoreMr: score(scoreFor(mrWords, mrSections, mr.title !== source.title)),
    wordsEn: enWords, wordsMr: mrWords, sources: `${source.sources?.length || 0} source link(s); ${official ? 'official primary source detected' : 'official primary source not detected'}`,
    issues: issues.join(' '),
    recommendation: 'Verify against primary records, state what is known versus alleged/proposed/decided, add publication/update dates and related links, and review the Marathi adaptation. Keep the current URL.',
    priority: !verified || !official ? 'P1' : 'P2', action,
  }
})

const amendmentRows = amendments.map((source) => {
  const learning = amendmentLearning[source.slug]
  const official = officialSource(learning?.source || '')
  const related = Boolean(source.affectedArticles?.length)
  const scoreValue = (source.summary?.length >= 180 ? 1 : 0) + (learning?.sections?.length >= 3 ? 1 : learning?.sections?.length ? 1 : 0) + (official ? 1 : 0) + (related ? 1 : 0)
  return {
    route: amendmentPath(source.slug), titleEn: `The ${source.number} Constitutional Amendment Act, ${source.year}: ${source.title}`,
    titleMr: `घटनादुरुस्ती अधिनियम (${source.year}): ${source.title}`,
    categoryEn: 'Constitutional Amendment', categoryMr: 'संविधान दुरुस्ती',
    scoreEn: score(scoreValue, 4), scoreMr: score(scoreValue, 4),
    wordsEn: wordCount(source.summary), wordsMr: 'See bilingual route audit',
    sources: official ? 'Official Amendment Act linked from detail page' : 'Official source not detected',
    issues: 'The amendment collection is explicitly selective. The data record has no source field; verify its number, year, legal effect and Marathi terminology against the linked official Act.',
    recommendation: 'Keep selection disclosure; add a direct source reference to the data/editorial record, compare summary with the official Act, and verify both language versions. Keep the current URL.',
    priority: 'P1', action: 'Review',
  }
})

const summarize = (rows) => ({ total: rows.length, improve: rows.filter((row) => row.action === 'Improve').length, review: rows.filter((row) => row.action === 'Review').length })
const articleSummary = summarize(articleRows)
const affairSummary = summarize(affairRows)
const amendmentSummary = summarize(amendmentRows)
const allRows = [...articleRows, ...affairRows, ...amendmentRows]
const lines = [
  '# Editorial Content Quality Audit', '',
  '**Prepared:** 4 December 2026  ',
  '**Scope:** source-data and rendered-route triage for the current local project. This is not a legal accuracy certification, plagiarism check, AdSense score, or Search Console performance audit.', '',
  '## Scoring method', '',
  'Scores are structural readiness indicators only; they are not Google or AdSense scores. Constitution Articles are scored out of 6 for explanation depth (0–2), constitutional text (0–1), practical example (0–1), primary source link (0–1), and related internal links (0–1). Marathi additionally loses a point where the audit did not find a dedicated Marathi explanation. Current Affairs are scored out of 6 for depth (0–2), structure, source link, publication date, verified status, related links, and language parity (capped at 6); a full score still does not prove factual accuracy. Amendments are scored out of 4 for summary substance, detail sections, official Act link, and related Article link. Low word counts are triage signals, not search-engine thresholds.', '',
  `## Summary`, '',
  `- Constitutional Article records: ${articleSummary.total} routes, ${articleSummary.total * 2} language renditions; ${articleSummary.improve} Improve and ${articleSummary.review} Review.`,
  `- Current Affairs records: ${affairSummary.total} routes, ${affairSummary.total * 2} language renditions; ${affairSummary.improve} Improve and ${affairSummary.review} Review.`,
  `- Amendment records: ${amendmentSummary.total} routes, ${amendmentSummary.total * 2} language renditions; ${amendmentSummary.improve} Improve and ${amendmentSummary.review} Review.`,
  '- No articles, content records, or URLs were deleted, merged, or changed.',
  '- The refreshed route-level audit is in `CONTENT-QUALITY-AUDIT.csv` and covers all 86 indexable local routes in English and Marathi (172 renditions). It flags 3 language renditions on `/contact` and `/exam-preparation` for editorial review; see that report for visible word counts and headings.',
  '', '## Existing Constitution Articles', '',
  '| URL | English title | Marathi title | Category (EN / MR) | Language | Structural score (EN / MR) | Visible explanation words (EN / MR) | Source status | Issues and recommended action | Priority | Action |',
  '|---|---|---|---|---|---|---:|---|---|---|---|',
  ...articleRows.map((row) => `| ${row.route} | ${escapeCell(row.titleEn)} | ${escapeCell(row.titleMr)} | ${escapeCell(row.categoryEn)} / ${escapeCell(row.categoryMr)} | English + Marathi | ${row.scoreEn} / ${row.scoreMr} | ${row.wordsEn} / ${row.wordsMr} | ${escapeCell(row.sources)} | ${escapeCell(`${row.issues} ${row.recommendation}`)} | ${row.priority} | ${row.action} |`),
  '', '## Current Affairs', '',
  '| URL | English title | Marathi title | Category (EN / MR) | Language | Structural score (EN / MR) | Visible words (EN / MR) | Source status | Issues and recommended action | Priority | Action |',
  '|---|---|---|---|---|---:|---:|---|---|---|---|',
  ...affairRows.map((row) => `| ${row.route} | ${escapeCell(row.titleEn)} | ${escapeCell(row.titleMr)} | ${escapeCell(row.categoryEn)} / ${escapeCell(row.categoryMr)} | English + Marathi | ${row.scoreEn} / ${row.scoreMr} | ${row.wordsEn} / ${row.wordsMr} | ${escapeCell(row.sources)} | ${escapeCell(`${row.issues} ${row.recommendation}`)} | ${row.priority} | ${row.action} |`),
  '', '## Constitutional Amendment entries', '',
  '| URL | English title | Marathi title | Language | Structural score (EN / MR) | Summary words (EN) | Source status | Issues and recommended action | Priority | Action |',
  '|---|---|---|---|---:|---:|---|---|---|---|',
  ...amendmentRows.map((row) => `| ${row.route} | ${escapeCell(row.titleEn)} | ${escapeCell(row.titleMr)} | English + Marathi | ${row.scoreEn} / ${row.scoreMr} | ${row.wordsEn} | ${escapeCell(row.sources)} | ${escapeCell(`${row.issues} ${row.recommendation}`)} | ${row.priority} | ${row.action} |`),
  '', '## Other page groups', '',
  '- **Fundamental Rights:** six bilingual detail routes exist. Their page-level route audit is in `CONTENT-QUALITY-AUDIT.csv`; review the official-text links, Article links, and translated headings. The Rights data itself states that some Article explainers are not yet available, which should remain clear to readers.',
  '- **Listings and policy/static pages:** all 86 indexable local routes are represented in the route-level audit. Three renditions received a low-content review flag: `/contact` (EN 36, MR 30) and `/exam-preparation` (MR 116). Contact may stay concise if it clearly enables a useful response; these counts do not imply a word-count penalty.',
  '- **Utility and product pages:** route inventory excludes non-indexable utilities from the sitemap. Prior project notes describe demo/static behavior on some learning or product pages; inspect the current implementation before promoting those features as substantive content.',
  '', '## Editorial queue', '',
  '1. Review unverified Current Affairs items and any story without an official primary record. Separate a reported allegation, proposal, order, interim direction and final outcome precisely.',
  '2. Cross-check all Article text and legal interpretations against the current official Constitution and authoritative judgments. Review English and Marathi separately; a `lastVerified` value is an editorial date field, not proof that this audit checked the law.',
  '3. Check each amendment number, year and effect against its official Amendment Act; keep the “selected examples” disclosure.',
  '4. Expand or clarify only the pages where the route audit reveals a real missing user task. Do not add generic padding to raise a word count.',
  '5. Re-run route audit after approved content edits and compare in Search Console once access is available. Do not merge or redirect overlapping records without a separately reviewed URL map.',
  '', '## Limitations', '',
  'This audit reads local source data, content section coverage and existing links. It does not verify every claim against the linked document, test whether every external source URL is live, compare every paragraph with other publishers, inspect the AdSense account, or measure Search Console performance. The specific source links and verification fields must be checked by an editor before publication.',
]

await mkdir(join(root, 'reports'), { recursive: true })
await writeFile(join(root, 'reports/EDITORIAL-CONTENT-QUALITY-AUDIT.md'), lines.join('\n') + '\n', 'utf8')
console.log(`Wrote editorial triage for ${articleRows.length} Articles, ${affairRows.length} Current Affairs items and ${amendmentRows.length} amendments.`)
