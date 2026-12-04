# Instagram UTM and Campaign Reporting Guide

Use lowercase values, snake case, and the same source/medium for every Instagram Boost. Keep campaign names descriptive and stable.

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

## URL handling

- If the destination already contains a query string, add UTM fields with `&`; otherwise use `?`.
- Preserve existing query parameters and tracking fields. Do not overwrite an existing UTM value without checking what it represents.
- The canonical URL remains the clean page URL. The site's canonical generator removes query strings, so campaign parameters do not create canonical variants.
- Prefer a direct final destination. If using a redirect/short link, confirm the redirect preserves UTMs and that the final host is `www.mysamvidhan.in`.
- Use only campaign-level values in UTMs. Do not put a person's name, email, phone number, or other personal detail in a parameter.

## Naming examples

| Purpose | Example campaign |
|---|---|
| National constitutional explainer | `constitution_basics_all_india_202612` |
| Rights awareness | `fundamental_rights_all_india_202701` |
| State issue explainer | `state_governance_kerala_202701` |
| Marathi article promotion | `rti_marathi_all_india_202702` |

Use `utm_content` to distinguish creatives, such as `article_card_a`, `reel_caption_b`, or `story_link_1`. Keep it short and avoid dates there if the campaign name already contains the month.

## Comparing Meta and GA4

For the same campaign and date window, compare:

1. Meta Link Clicks.
2. Meta Landing Page Views.
3. GA4 Sessions and Session campaign.
4. GA4 Engaged Sessions and Engagement Rate.
5. GA4 Landing page + query string and engaged results by page.

Link clicks may include repeat or accidental clicks. Landing-page views require the destination to load. GA4 sessions depend on analytics loading, consent/settings and session rules. Those counts will not necessarily match. Use the landing page and campaign dimensions to see which promoted pages held attention; do not judge a campaign on clicks alone.

When UTMs are missing, Facebook/Instagram traffic can appear under a referral source. Referral attribution does not tell you whether the click was organic or paid. Do not reclassify every Facebook referral as paid social.
