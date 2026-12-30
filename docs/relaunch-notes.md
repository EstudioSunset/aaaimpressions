# Marketing relaunch: delivery notes

Branch `feat/marketing-repositioning`. Nothing is committed, pushed or deployed.

## Preview it

```
npm run dev
```

Then open http://localhost:8080/en/ or http://localhost:8080/es/. The forms on a local copy post to the real server and send real emails.

## What changed

| Area | Files |
|---|---|
| Homepage | `src/en/index.njk`, `src/es/index.njk`, `src/_includes/layouts/home.njk` and its pieces (`visual-trail`, `method`, `plans-grid`, `plan-terms`, `projects-list`, `founder-story`, `faq-list`, `review-band`) |
| Navigation and footer | `src/_includes/header.njk`, `footer.njk` |
| New pages, EN and ES | Free marketing review, plans and pricing, contractor marketing, manufacturing marketing, Facebook and Instagram ads, conversion optimization, e-commerce marketing |
| Rewritten pages, EN and ES | Google Ads, websites, social media, local marketing and SEO, services index, industries index, about, how we work, service area, work, contact, thank-you pages |
| Prices | `src/_data/plans.json` (plans and projects), `worker/src/offer.json` (chat and auto-reply) |
| Forms | `review-form.njk`, `contact-form.njk`, `form-captcha.njk`, `src/_data/inquiry.json` |
| Case studies | `src/_data/caseStudies.json`, `caseStudyPages.js`, `src/case-study.njk` |
| Founder name and photo | `src/_data/founder.json` (both empty) |
| Styles and scripts | `src/assets/css/main.css`, `src/assets/js/main.js`, `ai-chat.js` |
| Chat and auto-reply | `worker/src/index.js`, `chat.js`, `facts.js`, `offer.json` |
| Sharing images | `assets/img/og-aaa-impressions-en.jpg`, `og-aaa-impressions-es.jpg` |

`src/_includes/hero-shapes.njk` (decorative shapes) was deleted, along with the lines that loaded it.

## What was preserved

- Every existing URL, all industrial, documentation, safety, translation, audio and automation pages, and the blog.
- GA4, GTM, Meta Pixel, Clarity, HubSpot and MailerLite identifiers.
- The form server, spam check, thank-you pages, email address, phone and WhatsApp.
- The Manatee Ridge samples, still labeled as fictional.
- Published prices for documentation, signs, audio, automation, branding, B2B websites and social media.

## SEO

- 14 new URLs (7 per language) with canonical, hreflang, titles, descriptions and sitemap entries.
- The old homepage topic (industrial marketing and documentation) moved to the manufacturing pages, linked from the homepage and menu.
- Four old redirects were removed because their addresses are now real pages. Three landscaping redirects now go to the contractor page.
- Business structured data now describes the marketing services, plans and five Treasure Coast cities.
- No city-by-city pages were created.

## Publish a case study

In `src/_data/caseStudies.json`, fill in the text, metrics, period and source, then set `"status": "published"` and `"verified": true`. The page, the links and the sitemap entry appear on the next build. RapScore MX is there as a draft with no numbers.

## Launch order

1. Done: plan prices, scope and terms approved by the owner on 2026-12-29.
2. In `worker/`, run `npx wrangler deploy`. Do this together with step 3, or the chat and auto-reply will quote the old prices.
3. Merge the branch into `main`. GitHub Pages publishes it.
4. Send one real test through each form.
5. Do the GA4 steps in `docs/medicion-conversiones.md`.
