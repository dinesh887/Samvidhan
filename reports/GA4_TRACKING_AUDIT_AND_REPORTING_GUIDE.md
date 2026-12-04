# GA4 Tracking Audit and Reporting Guide

**Prepared:** 4 December 2026  
**Code implementation status:** localhost and non-production tracking blocked; one explicit page view and the listed custom events are implemented in the current browser app.  
**Account verification status:** no GA4 or Google Ads account connection was available. Historical attribution is not identified by this code review.

## Implementation audit

- Removed the global GA4 tag from `index.html`. The app now inserts it only when Vite builds for production **and** the browser host is exactly `www.mysamvidhan.in`.
- The existing production Measurement ID is retained in `src/utils/analytics.js`. No separate development Measurement ID is configured; local, preview, and staging hosts do not send analytics.
- GA4 `config` is called with automatic `page_view` disabled, followed by one explicit `page_view` for the document. The app currently uses full document navigation between pages, so it does not add a second route-change page view.
- Page locations include only approved campaign fields (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_id`) and supported Google click IDs after a conservative character check. Search query text and URL fragments are removed. Custom search events send result count, language and search length, not the entered term.
- `view_article` is sent on a valid Constitution Article or Current Affairs detail page. `article_engagement` is sent once after 60 seconds while the tab is visible. `scroll_depth` is sent once at 25%, 50%, 75% and 90%. `site_search`, `language_switch`, `navigation_click`, and `outbound_click` are also implemented.
- The `outbound_click` event sends only the target host and a sponsored/external label, not the full link query. Internal navigation events send the route path without its query string.
- The events do not include names, email addresses, article-search terms, or form contents. The GA4 property’s Enhanced Measurement settings still require an account check, especially the site-search option, to ensure it does not collect raw `q` values independently.

## Event definitions

| Event | Parameters | Use |
|---|---|---|
| `page_view` | `page_location`, `page_path`, `page_title`, `language` | Basic page reporting; one per document load |
| `view_article` | `content_type`, `content_slug`, `page_path`, `language` | Valid Article or Current Affairs details |
| `article_engagement` | `content_type`, `content_slug`, `engagement_seconds`, `language` | 60 seconds with the tab visible |
| `site_search` | `results_count`, `search_length`, `language` | Submitted search; no raw term is sent by custom code |
| `language_switch` | `from_language`, `to_language` | Actual language change, not a click on the already selected choice |
| `navigation_click` | `link_text`, `link_path`, `placement`, `language` | Header, nav and footer links |
| `outbound_click` | `link_domain`, `link_type`, `page_path` | External and sponsored links |
| `scroll_depth` | `percent_scrolled`, `page_path`, optional content fields | 25%, 50%, 75%, 90%, once each per page |

### Key events

No event was marked as a key event in code. In GA4 Admin, consider marking `article_engagement` only if it represents a meaningful outcome for the publisher. A successful internal search is a possible key event only if the site defines it as valuable; ordinary searches, page views, navigation and scroll are not conversions. Newsletter and contact submission key events are not recommended until a real successful submission mechanism exists and is confirmed. Key-event changes are an account Admin task.

## Local and production verification

The production build completed successfully after the code change. Source and built HTML checks confirm the global shell no longer contains a GA script. The host guard is present in the built app bundle. Runtime network confirmation on localhost and live production DebugView remain deployment/account checks.

After deployment:

1. Open `https://www.mysamvidhan.in/` and confirm a single `page_view` in GA4 DebugView/Realtime.
2. Open a valid Article and a Current Affairs detail; confirm one `view_article` each, with the correct slug/type/language.
3. Submit a search containing a harmless test phrase. Confirm `site_search` has only result count, language and length; confirm no event parameter carries the phrase.
4. Switch to Marathi, click a site navigation link, follow an external source link, and scroll an article. Confirm each event once with its stated parameters.
5. Verify a test visit to localhost or a preview URL produces no request to the production GA4 property.
6. In Admin → Data streams → Web → Enhanced measurement, inspect page views, scrolls, outbound clicks and site search. Disable overlapping custom collection where needed, and disable search measurement if it sends raw terms.

## `google / cpc` investigation

The source code cannot explain historical sessions or prove there were no Google Ads campaigns. Check the GA4 date range and landing-page query strings for `gclid`, `gbraid`, `wbraid`, and campaign UTMs. Then check Admin → Product links → Google Ads links, linked accounts, auto-tagging, campaign status/spend and Ads Change history for the same period. Review redirects, short links and outside UTM builders. Instagram Boost does not, by itself, explain `google / cpc`. Do not call this fixed until account evidence identifies the sessions.

## `(not set)` investigation

First establish which report dimension is `(not set)`: session attribution and event-scoped dimensions differ. In Explore, break the rows down by event name, landing page, device, country and date. Use DebugView on a controlled visit to inspect `session_start`, `page_view`, consent timing and campaign values. Check duplicate streams/tags, missing session initialization, redirects that strip campaign parameters, and dimensions that do not apply to a given event. Keep the source unresolved if account evidence does not identify it.

## Reporting cadence

Review the most recent **28 days** for operational changes and **90 days** for stable direction. Compare equal windows and annotate major publishing or campaign changes. One-day views are too noisy for long-term conclusions.

- **Traffic acquisition:** Session source / medium, Session campaign, sessions, engaged sessions, engagement rate, key events.
- **Landing pages:** Landing page + query string, sessions, engagement rate, key events. Exclude or separately inspect utility/search URLs.
- **Geography:** Country, region and city with the understanding that location can be estimated and sampled in some reports.
- **Organic Search:** GA4 session source/medium and landing pages; use Search Console for query impressions, clicks, CTR and average position.
- **Organic Social / Paid Social:** compare source/medium and campaign. Use Meta link clicks and landing-page views alongside GA4 sessions; the counts measure different steps.
- **Referral:** inspect referring domain and landing page. A Facebook/Instagram referral without UTMs does not prove paid traffic.
- **Engagement and key events:** review `article_engagement` and any manually approved key event. Ordinary `page_view` and `scroll_depth` are not key events.

GA4 does not report AdSense earnings unless the relevant AdSense/GA integration and reporting setup are configured. No revenue measurement is claimed here.
