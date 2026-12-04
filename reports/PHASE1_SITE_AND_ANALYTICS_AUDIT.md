# MySamvidhan Phase 1 Audit

**Prepared:** 4 December 2026  
**Scope:** local project inspection, existing audit artifacts, and a read-only check of the live homepage. This is the initial pre-implementation baseline; completed implementation and refreshed local checks are recorded in [Technical SEO and UX Audit](TECHNICAL_SEO_AND_UX_AUDIT.md).

## Executive summary

The project has a substantial content base and existing SEO work: English and Marathi pages, article and current-affairs data, prerendering, canonical metadata utilities, a sitemap generator, robots rules, breadcrumbs, structured data, and several useful earlier audits. The most actionable current technical issue is GA4 loading from the shared HTML shell without an environment or hostname guard. As a result, the production Measurement ID is also loaded on `localhost:5173` and any other development host.

There is also an architecture mismatch that makes it easy to audit or change the wrong code: `src/main.jsx` loads `src/App.jsx`, while `src/AppRoutes.jsx` and the page-level React Router implementation are used by `src/AppServer.jsx`, not the browser entry. Prerendering separately renders `src/App.jsx`. Any technical work needs to target the browser entry and verify the generated HTML, rather than assuming `AppRoutes` is the live client router.

The project has no Search Console, GA4, Google Ads, or AdSense account connection available in this workspace. Code can establish what is implemented, but it cannot identify the source of historical `google / cpc` or `(not set)` sessions, inspect Ads linking or campaign records, report Search Console opportunity pages, or verify account-level key-event configuration.

## Scope and evidence

- Inspected the project files, application entry points, route/data utilities, package scripts, SEO/metadata code, sitemap and robots files, analytics/ad script declarations, and prior audit reports.
- The local route inventory is generated from source data. Existing reports record 85 indexable local routes, 21 constitutional Article records, 12 Current Affairs records, six Fundamental Rights detail records, and six amendment records. The build/prerender output and the committed public sitemap should be regenerated and compared during implementation verification.
- Reviewed the live homepage on 4 December 2026. It displays bilingual navigation and a useful constitutional topic hub, and its recent update cards include one national delimitation issue alongside Maharashtra-specific items. That sample is not enough to assess the balance of all live content.
- Prior local audit reports are useful evidence but have different dates and scopes. In particular, `reports/MYSAMVIDHAN_ADSENSE_AUDIT.md` is dated 24 November 2026 and includes a live crawl; its route/status observations must be refreshed before treating them as current. `SEO-AUDIT.md`, `CONTENT-AUDIT.md`, and the other reports also describe earlier audit runs, not a new full live crawl.
- No Search Console/GA4 account access, legal/editorial verification, exhaustive production crawl, Lighthouse run, or cross-device browser audit was available for this phase.

## Findings and recommendations

### P0 — Analytics development traffic and SPA tracking

**Finding:** `index.html` loads a single hard-coded GA4 property on every host, including localhost. It uses `gtag('config', ...)` with the default automatic initial `page_view`. No event or hostname guard is configured. A shared ID on local/dev and production will mix development and public data.

**Recommendation:** load production GA4 only when the hostname is the production domain and the app is in production mode. If local analytics is later needed, use a separate development property through an environment variable. Keep one initial page view per document load. The current browser app uses ordinary document links for most route changes, so it reloads the document; do not also send route-change page views unless navigation is deliberately changed to SPA routing. If future client-side route navigation is introduced, disable automatic page views and send exactly one page view on each successful route change.

**Verification after implementation:** inspect local development network requests and confirm no request is sent to the production GA4 endpoint; inspect a production build for a single GA loader/config path; then confirm a live production visit in GA4 DebugView or Realtime. A local build cannot prove production data collection.

### P0 — Current analytics events and account-only questions

**Finding:** the only analytics implementation found is the global GA4 tag in `index.html`. No custom event dispatch for article views, article engagement, search, language switching, navigation, outbound clicks, or scroll depth was found in the inspected client source. The automatic page-view behavior is the only event implementation visible in code. The source code does not expose linked Google Ads accounts, auto-tagging state, gclid history, GA4 attribution reports, or Admin key-event settings.

**Recommended event plan (after auditing the current production stream):**

| Event | Trigger | Suggested parameters | Key event? |
|---|---|---|---|
| `page_view` | One document load; add route change only if client-side routing is used | `page_location`, `page_title`, `page_referrer` handled by GA4 | No |
| `view_article` | A valid Article or Current Affairs detail page is rendered | `content_type`, `content_slug`, `language`, `page_path` | No by default |
| `article_engagement` | Optional once-only threshold, such as 60 seconds active or 75% scroll; define one clear rule | `content_type`, `content_slug`, `language`, `engagement_threshold` | Consider only if it measures a meaningful engaged read |
| `site_search` | Search submitted; distinguish results from no results | `search_term` only if it cannot contain personal data; otherwise omit, plus `results_count`, `language` | Usually no; consider successful search only if useful to the business goal |
| `language_switch` | User actively changes English/Marathi | `from_language`, `to_language` | No |
| `navigation_click` | Optional for high-value internal navigation only | `link_text`, `link_url`, `language` | No |
| `outbound_click` | Click to an external source or affiliate destination | `link_domain`, `link_url`, `link_type` | No |
| `scroll_depth` | 25/50/75/90% thresholds, once each per page | `percent_scrolled`, `page_path`, `content_type` | No |

Do not send names, email addresses, free-text form contents, or other PII. Avoid enabling both GA4 Enhanced Measurement and custom implementations for the same search/outbound/scroll action without checking for duplicates. Newsletter/contact key events should be configured only if the real feature exists and success is confirmed. The current site exposes a contact channel; no successful-submit conversion can be claimed until its actual behavior is verified.

### P0 — `google / cpc` and `(not set)` investigation

**Finding:** these are historical GA4 report values. The website code cannot prove which campaign or user session produced them. Instagram Boost does not itself establish that traffic should be attributed to Google Ads.

**Exact account investigation for `google / cpc`:**

1. In GA4, compare Traffic acquisition by **Session source / medium**, **Session campaign**, and **Landing page + query string** over the date range where the value appeared. Add `gclid`, `gbraid`, and `wbraid` as dimensions or inspect the landing-page query strings where available.
2. Open Admin → Product links → Google Ads links; record each linked account and link date. Check Google Ads Change history, campaign status, spend, and auto-tagging setting for the same dates. Confirm whether anyone with account access or an agency ran a campaign.
3. Review redirects/short links, affiliate links, QR links, and UTM builders for `utm_source=google`, `utm_medium=cpc`, or retained click IDs. Compare landing URLs in GA4 with the final URLs in any known campaign records.
4. Check that consent or cross-domain setup is not resetting sessions or dropping campaign parameters. Do not label the issue fixed until the account evidence explains the observed sessions.

**Exact account investigation for `(not set)`:**

1. In the relevant GA4 report or Explore, split by event name, Session source / medium, landing page, device, country, and date. Determine whether `(not set)` is a session dimension or an event-scoped dimension; they have different causes.
2. In DebugView and Realtime, inspect a controlled tagged visit. Confirm the first `session_start` and `page_view` carry expected session campaign/source values, and that consent initialization does not suppress or delay required events.
3. Compare landing page and session attribution with the site's redirects and query-string handling; check duplicate tags, multiple streams, missing `session_start`, and any events sent before configuration.
4. For event-scoped `(not set)`, check whether the selected dimension is actually populated for that event. Do not infer the traffic source from `(not set)` alone.

Without GA4/Ads account access these steps remain manual, and the unidentified source must remain unidentified in the report.

### P1 — Search intent, metadata, indexing and URL inventory

- SEO metadata and canonical helpers exist, as do prerendering and schema generation. The build-generated HTML should be checked against current source for every route after any change.
- The indexable route inventory includes a set of content detail routes beyond the public site's static pages. Search/filtered states and utility pages need an explicit index/noindex policy; route coverage should be compared between `src/utils/siteRouteInventory.js`, the route renderer, generated sitemap, `public/sitemap.xml`, and deployed routes.
- The application currently serves an explicit `/search` view from `src/App.jsx`, but `/search` is absent from the indexable sitemap inventory. This is reasonable if it is a utility route; it should have deliberate noindex metadata and the header search link/query behavior should be verified on production.
- The browser app's metadata is largely written by the prerender script, while `src/components/PageMeta.jsx` belongs to the unused React Router client path. Ensure metadata updates when the browser language changes and ensure each generated route has one title, description, canonical, robots value, and valid JSON-LD.
- Existing reports show canonical and sitemap audits passed locally at the time they were run. Re-run current build-generated checks and a live Search Console URL Inspection after deployment; no live indexing state can be established from local code.
- Image alt text is present on several sampled homepage images. A sitewide asset-to-template audit is still needed for decorative vs informative images and broken references.
- Existing schema helpers reportedly avoid invented author identities and dates. Keep this constraint; validate rendered JSON-LD on representative page types after any metadata changes.
- Search Console opportunities (high impressions/low CTR, positions 5–30, query gaps) require Search Console export/access. No ranking, impression, CTR, or volume claims are made here.

### P1 — Content and AdSense readiness

- Existing content audit reports find broad explanatory depth and no exact duplicate rendered page fingerprints in its sampled local route set. Those checks do not verify legal accuracy, originality against the wider web, or source quality.
- Prior audits flag editorial verification of constitutional claims and Marathi translations; Current Affairs claims/dates/source links; and the six amendment summaries. Several current-affairs/amendment items have previously been identified as unverified. Do not bulk-rewrite or publish these before source review.
- An earlier live audit (24 November 2026) specifically flagged placeholder/repeated copy on Article 14 and a production/workspace privacy mismatch. This needs a fresh live-page check before deciding whether it is still present; the local Article 14 record now has a coherent explanation. The live homepage alone cannot settle the detail-page state.
- Prior local content audit flagged the English and Marathi Contact pages for very short visible copy and the Marathi Exam Preparation page for review. Shortness is a triage signal, not a Google word-count rule. Improve only when a concrete missing user need is identified.
- Existing records should be audited row by row in the prior content-quality CSV and page-content inventory. Add quality scores as editorial triage, not as a claim of objective Google/AdSense scoring. Keep URLs and choose Keep / Improve / Review / Merge recommendations without deleting or merging any source record.
- Do not guarantee AdSense approval. Account state, consent settings, ad behavior, publisher notices, and reviewer decision are outside this code audit.

### P1 — Privacy, trust and policy pages

- Production source currently loads GA4 and AdSense. Privacy disclosures must match the actual tags, advertising/consent settings, data practices, and audience jurisdictions.
- The workspace contains About, Contact, Privacy, Terms, and Disclaimer content. Editorial Policy, Fact Checking Policy, Corrections Policy, and author information need to be checked for actual routes/content before adding any. Do not invent an editor, credentials, or a formal review process.
- A contact form or conversion should only be represented as functional after successful delivery is verified. Avoid claims about response times or editorial review promises unless operated.
- The prior audit found `/privacy` and `/privacy-policy` duplication in production; the local route config has an alias policy. Recheck deployed status and canonical behavior. Preserve both URLs unless an approved redirect is planned.

### P1 — Internal links, all-India coverage and user experience

- The live homepage has a clear path into constitutional topics. The visible update sample on 4 December mixes a national delimitation story with Maharashtra stories, so the broader strategy should deliberately add verified state issues from multiple regions while retaining the Marathi audience and English national reach.
- Current article clusters can connect existing content around: equality and freedoms (Articles 14–19), life/liberty and remedies (21, 21A, 22, 32), duties and environmental governance (51A and relevant civic pages), Parliament and federal/state government (79, 105, 153, 194), amendments, and current-affairs explainers. Related links should only be shown where the relationship is useful.
- The existing site has responsive CSS, focus styles, a skip link, and reduced-motion rules. This is positive source evidence, not a completed mobile/accessibility performance audit. Verify at common mobile widths, keyboard-only navigation, color contrast, visible focus, menu operation, and long Marathi labels during the implementation QA phase.
- A prior build report noted a minified JavaScript bundle around 1.49 MB (about 346 KB gzip), above Vite's 500 KB warning threshold. Re-measure the present build before deciding whether code splitting is worth the maintenance cost. Do not add a performance library without evidence.
- No current Core Web Vitals field data or Lighthouse measurements were available. Check Search Console CWV/PageSpeed Insights on deployed pages; do not infer speed from bundle size alone.

## Content plan direction for the 90-day calendar

Start at two researched articles per week (26 planned pieces across 13 weeks), with an English and Marathi title for each and the same existing URL where bilingual pages share the route. Prioritize evergreen national topics and use state-specific examples only when they are sourced and relevant. Use no search-volume figures until a keyword tool or Search Console dataset is provided.

Recommended clusters and source requirements:

1. **Fundamental Rights and constitutional remedies:** primary Constitution text from the Legislative Department; Supreme Court judgments/orders from official Supreme Court sources where discussed.
2. **Citizen services and accountability:** RTI Act from India Code/DoPT, Central/State Information Commission orders where cited, official application channels.
3. **Consumer and service rights:** Consumer Protection Act and rules from India Code, CCPA/Department notices, and relevant official complaint mechanisms.
4. **Federalism and state governance:** constitutional text plus official state gazettes, departments, legislatures, or court documents for the specific state example.
5. **Constitutional amendments and institutions:** official amendment Acts, Constitution text, Parliament/department sources.
6. **Current-affairs explainers:** original explanation of a primary order, bill, notification, or official dataset; mark publication date and procedural status; add a review/update date.

For every proposed article, the calendar should include: Marathi and English title; primary keyword and intent; secondary query ideas; distinct SEO title and description; unchanged-or-new slug recommendation; outline; official sources to obtain; related existing records; internal links; and editorial priority. Proposed slug changes are suggestions only—existing slugs stay fixed.

## Instagram UTM convention and reporting

Use lowercase snake case and stable source/medium values:

```text
utm_source=instagram
utm_medium=paid_social
utm_campaign=<objective_topic_audience_yyyymm>
utm_content=<creative_or_boost_identifier>
```

Example:

```text
https://www.mysamvidhan.in/current-affairs/example-article?utm_source=instagram&utm_medium=paid_social&utm_campaign=constitutional_rights_all_india_202612&utm_content=article_card_a
```

Append with `&` when the destination already has a query string. Preserve existing query parameters and existing tracking values; if tracking parameters are already present, review them before adding anything rather than overwriting. Canonical URLs remain clean and must exclude all UTMs. In GA4 compare the campaign's sessions, engaged sessions, engagement rate and landing pages against Meta link clicks and landing-page views for the same date range. Meta link clicks are not equivalent to a loaded landing page or GA4 session. Without UTMs, Facebook/Instagram visits may be grouped as referral traffic; referral alone does not establish whether it was paid or organic.

## Phase 2 recommendation

Proceed in this order after review:

1. Guard production GA4 from localhost/development and document how DebugView will verify production deployment.
2. Reconcile the active browser/prerender architecture and route metadata; add a route/metadata audit that reflects the actual `src/main.jsx` entry.
3. Create refreshed route, canonical, internal-link, heading, alt-text, and content-quality reports from current source; compare with deployed pages.
4. Prepare the 90-day bilingual All-India calendar, detailed content quality spreadsheet/report, GA4 account investigation guide, and campaign reporting guide.
5. Make content changes only where claims can be supported by official sources and bilingual editorial review; preserve every existing path and record.
6. Build and verify the changed project, generated route metadata, sitemap, local tracking exclusion, and responsive samples. Production GA4 and account attribution still require post-deploy/account access.

No changes in these phases should claim that `google / cpc` or `(not set)` has been identified without account evidence, that AdSense approval is assured, or that performance/CWV improved without measurements.
