# OurWay: SEO and performance audit

**Date:** 2026-12-18 · **Branch:** `style/alpine-glow-map` (12 commits ahead of `main`, clean at start) · **Next.js** 16.4.6, React 19.3, `cacheComponents: true`

Labels used throughout:
- **Measured**: a number taken in this audit, with the method stated.
- **Lab**: measured on a local production build (`next start`) in the desktop app's browser pane. Not field data.
- **Estimate / hypothesis**: reasoning, not yet measured.

Nothing was deployed, no DNS or hosting setting was changed, no migration was applied, and no customer data was read. The database was queried read-only, for row counts and Supabase's advisors only.

---

## 1. Executive summary

1. **P0 (fixed): the Vercel test copy could be indexed by Google.** `https://our-way-activities-website.vercel.app` served the full site with no `noindex` and a canonical pointing to itself, so it was a complete duplicate of the production site. Netlify deploy previews and the `*.netlify.app` host had the same problem once Coming Soon mode was off. Now every host except `ourway-activities.gr` gets `X-Robots-Tag: noindex, nofollow` from `src/proxy.ts`. robots.txt advertises the sitemap only from a launched production build.
2. **The admin is slow because of distance, not database size.** The largest table has **9 rows**, so indexes and query tuning cannot be the cause. The functions run in the US: Vercel reports `iad1` (Washington DC), and Netlify uses a US region by default. The database is in **eu-west-1 (Ireland)**. Each admin page waits on several Supabase round trips across the Atlantic, one after another. Two of those waits were removed in code (§6). The remaining cure is co-locating functions with the database (§7).
3. **Pre-launch indexing control works.** Live Netlify sends `noindex` on every public URL while Coming Soon is on. Admin is `noindex` and behind login. www and http redirect with 301 to `https://ourway-activities.gr`.
4. **Bilingual SEO is sound.** `<html lang>` is per locale. Canonicals point to the page itself. hreflang `el` / `en` / `x-default` is reciprocal. Detail pages only list language versions that exist, and the sitemap lists URLs only in the languages they are complete in. The language switcher is a real `<a href hreflang>` link, so crawlers can follow it.
5. **The homepage is already careful about performance.** The hero loads only the first photo with high priority and fetches the others one at a time after `load`. The film loads only when visible and after `load`, and is skipped for reduced motion and Save-Data. The map backdrop's ScrollTriggers are active only in their section, and every animation has a reduced-motion path. Lab CLS is **0** on desktop and mobile.
6. **Hosting recommendation: C, optimise first, then benchmark again.** Neither host is faster as configured: both run functions in the US. Changing region is free on Vercel Hobby, but Hobby is non-commercial only. On Netlify, region choice needs a paid plan (§7).
7. **SEO launch readiness:** technically ready once Coming Soon is switched off. Content is the weaker part: page titles are single words ("Εκδρομές — OurWay") and there are no keyword-bearing descriptions. That needs copy approval (§3.4).

---

## 2. Repository findings

| Area | Finding |
|---|---|
| Routes | `src/app/[locale]/…` (el, en): home, activities (+[slug]), journeys (+[slug]), news (+[slug]), tailor-made, destinations, gallery, contact, privacy, terms, preview/* (admin drafts), catch-all → localised 404. `src/app/admin/(panel)/…` has 22 routes. `src/app/api/*` has 6 route handlers. `src/app/coming-soon/[locale]` is served by rewrite. |
| Rendering (build output) | Public pages are **Static or Partial Prerender** with `revalidate` (1 m–15 m, expiring after 1 h–1 d). Admin and API are dynamic. Admin is forced dynamic by `connection()` inside `getAdmin()`, which does not affect public routes. |
| Proxy | `src/proxy.ts` handles the Supabase session refresh and optimistic login redirect on `/admin` and previews, plus the Coming Soon gate on public pages. |
| Client components | 62 files use `"use client"`. Animation libraries: GSAP (+ScrollTrigger, SplitText) for scroll and intro work; Framer Motion in 6 files (Navbar menu, ExperienceChoice dialog, forms, gallery lightbox, showcase); Lenis for smooth scrolling. |
| Hosting config | No `netlify.toml` / `vercel.json` in the repo; both hosts use dashboard settings. |
| Tests / CI | No unit tests or CI workflow. `npm run smoke` is a live end-to-end test that **writes to the production DB** (it cleans up after itself). A new read-only `npm run seo:check` was added (§9). |
| Baseline checks | **Measured:** `tsc --noEmit` passes, `eslint` passes, `next build` passes, both before and after the changes. |

---

## 3. SEO findings

### 3.1 Crawlability and launch controls

| # | Sev | Where | Evidence | Root cause | Fix | Status | Verify |
|---|---|---|---|---|---|---|---|
| S1 | **P0** | Vercel test copy; Netlify previews | **Measured:** `curl` of `our-way-activities-website.vercel.app/el` returned 200 with no `X-Robots-Tag` and `<link rel="canonical" href="https://our-way-activities-website.vercel.app/el">` | `siteConfig.indexable` is a single hard-coded `true`, and the canonical follows `VERCEL_PROJECT_PRODUCTION_URL` | `PRODUCTION_HOSTS` in `src/lib/site.ts`. The proxy adds `noindex, nofollow` on any other host. | **Implemented** | Lab: localhost → `x-robots-tag: noindex`; same request with `Host: ourway-activities.gr` → no header. After the next Vercel deploy: `npm run seo:check -- https://our-way-activities-website.vercel.app test` |
| S2 | P2 | `robots.txt` | **Measured (live):** while Coming Soon is on, robots.txt still advertises `Sitemap:`, which lists URLs that all answer `noindex` | robots ignored Coming Soon mode and the build context | Sitemap line only when `indexable && isProductionBuild() && !COMING_SOON_MODE`. The non-standard `Host:` line was dropped. | **Implemented** | `curl /robots.txt` after the next deploy: no `Sitemap:` line while Coming Soon is on |
| S3 | Info | Coming Soon | **Measured (live):** every public URL, including unknown ones, returns 200 with the Coming Soon page and `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store` | By design: a rewrite cannot change the status code | None needed. `noindex` keeps the pages out of search. After launch, unknown URLs return a real **404** (lab-verified). | n/a | Launch checklist |
| S4 | Info | www / http | **Measured:** `www.` → 301 → apex; `http://` → 301 → `https://` | Netlify domain settings | Correct | n/a | — |
| S5 | Info | Launch flag stuck? | `siteConfig.indexable` is `true`; Coming Soon is purely the env var `COMING_SOON_MODE`. Removing the key and redeploying makes production indexable. No second switch can stay stuck. | — | The new host guard is a third condition: it must never fire on `ourway-activities.gr` | n/a | `npm run seo:check` after launch (fails if production carries `noindex`) |
| S6 | P2 | `/[locale]/destinations` | Not linked from any page and not in the sitemap, but indexable with a canonical. Built from published excursions' `destination` field plus placeholder photography. | Orphan page | Either link it from the navigation or mark it `noIndex` until it has real content | **Proposal**: your decision | — |

### 3.2 Structured data

| # | Sev | Finding | Status |
|---|---|---|---|
| S7 | P2 | Homepage had a bare `Organization` (name, url). It now carries an `Organization` plus `WebSite` pair: logo, public email and phone, and the Instagram, Facebook and LinkedIn profiles, all taken from `src/lib/site.ts`, which records them as copied from OurWay's public Facebook page. No address, ratings, reviews or prices. | **Implemented** (`src/lib/jsonld.tsx`) |
| S8 | P2 | Activity, journey and news detail pages now emit a `BreadcrumbList` (Home → section → page). | **Implemented**. Not verified on real content: there is no published excursion, journey or announcement yet (the one excursion is a draft). |
| S9 | P1 (safety) | JSON-LD was written with plain `JSON.stringify`. With CMS titles in breadcrumbs, a `</script>` in a title could break out of the tag. `serializeJsonLd()` escapes `<`, U+2028 and U+2029. | **Implemented** |
| S10 | Info | `TouristTrip` gives no rich result in Google. `Event` requires genuine scheduled public dates, location and offers, and the site has no public price data. Not added, to avoid half-true markup. Revisit once excursions with departures are published. | Not implemented by choice |

Breadcrumbs and Organization can produce rich results or knowledge-panel data. None are guaranteed.

### 3.3 Images and media

**Implemented earlier and confirmed by reading the code and lab checks:** `next/image` everywhere, AVIF/WebP, qualities 75/90, the hero's first slide with `priority` and `fetchPriority="high"`, and the other slides mounted one at a time after `load` (lab, mobile: slide 3 requested at about 7.2 s). The film is 15 MB at 1280 px and 30 MB at 1920 px. It is fetched only when its section is near the viewport and after `load`, the phone encode is used under 768 px, it is skipped for reduced motion and Save-Data, and it has a 141 KB poster.

| # | Sev | Finding | Status |
|---|---|---|---|
| M1 | P3 | The 1920 px film is 30 MB, about 2× what this visual content needs for a muted background loop. Re-encoding (for example H.264 CRF 26–28 or AV1) would roughly halve bandwidth and Netlify bandwidth credits (20 credits/GB). | Proposal (needs your eyes on quality) |
| M2 | P3 | Hero Unsplash URLs carry duplicate parameters (`…&w=3840&q=80&w=828&q=75`). Unsplash honours the last value (lab: 13 KB for the 828 px variant), so this is harmless today. | Note only |

### 3.4 On-page and bilingual

| # | Sev | Finding | Status |
|---|---|---|---|
| B1 | OK | `<html lang="el|en">` per locale, server-rendered in the right language. Canonical points to the page itself. hreflang `el`, `en`, `x-default` (→ `/el`) in both page `<head>` and sitemap. `el` without `-GR` is valid and matches the Greek-language audience. | — |
| B2 | OK | Detail pages filter hreflang to the languages that exist. A missing translation redirects to the list rather than showing half a page. The sitemap lists each item only in its complete languages. | — |
| B3 | OK | The language switcher is a real link with `hrefLang`. The fade and scroll restore are progressive enhancement on top (modifier-clicks stay plain links). | — |
| B4 | **P1 (content)** | Titles are generic: "Εκδρομές — OurWay", "Γκαλερί — OurWay", "Excursions — OurWay". Descriptions are pleasant but do not name what people search for (hiking, Kissavos, Zagori). The home title "OurWay — Ζήσε τον τόπο, όχι μόνο τη θέα" has no activity word. | **Proposal, needs copy approval** (draft below) |
| B5 | P2 | One H1 per page: Hero on home, PageHero on inner pages, AnnouncementView on news. The H1 text is split into masked lines by SplitText, but the full text stays in the HTML. | OK |
| B6 | P2 | Tailor-made descriptions are 174 (el) and 168 (en) characters. Google truncates at about 155–160. | Proposal (copy) |

**Draft titles (hypotheses, not search-volume data; please edit freely):**

| Page | Ελληνικά | English |
|---|---|---|
| Home | OurWay: Πεζοπορικές εκδρομές και εμπειρίες φύσης στην Ελλάδα | OurWay: Guided hiking trips and nature experiences in Greece |
| Activities | Πεζοπορικές και ορειβατικές εκδρομές | Guided hiking and mountain excursions |
| Journeys | Οι διαδρομές μας: εκδρομές που πραγματοποιήσαμε | Our journeys: trips we've led |
| Tailor-made | Εκδρομές για ομάδες, στα μέτρα σας | Custom group trips in Greece |

Write «η OurWay» in any new copy.

### 3.5 Internal linking

The homepage links to Excursions, Tailor-Made, Gallery, Journeys and News (Explore chapter, teasers, CTA). Journey pages link to their excursion. **Proposal (P3):** excursion detail pages could link to past journeys of the same excursion (data already exists: `journeys.excursion_id`). Also, Destinations is unlinked (S6).

---

## 4. Public performance findings

**Lab (local `next start`, browser pane visible, warm local server, no network latency). Not field data:**

| Metric | Desktop 1024×768 | Mobile 375×812 @2x |
|---|---|---|
| FCP | 116 ms | ~124 ms |
| LCP candidate | consent-banner text, 144 ms | consent-banner text, 200 ms |
| CLS | **0** | **0** |
| Route client JS, `/[locale]` (from build manifests, gzipped) | 178 KB | same |

| # | Sev | Finding | Status |
|---|---|---|---|
| P1 | Info (important for reading field data) | The hero photo is **never reported as an LCP candidate**. It sits under the intro's ink shade (`[data-hero-shade]`) and SplitText title, so Chrome records the cookie-consent paragraph as LCP instead. Real-user LCP will therefore mostly measure the consent banner. That is not wrong, but it does not reflect the hero. | Note only. Changing the cinematic intro to improve a metric is not justified. |
| P2 | P2 | Framer Motion (full `motion` import) ships on every page through Navbar and ExperienceChoice, next to GSAP. `LazyMotion` + `m` + `domAnimation` would cut its initial cost by roughly two thirds (**estimate**, typically ~30 KB → ~5 KB gzipped initial, rest lazy). It touches 6 components' animations, so it needs a visual check. | **Proposal** |
| P3 | OK | Lenis is driven by GSAP's ticker (one rAF loop) and disabled under reduced motion. The scroll-position saver is debounced (200 ms) and passive. | — |
| P4 | OK | MapBackdrop re-plans only when the layout key changes (ResizeObserver plus rAF dedupe). Its route ScrollTrigger is bounded to the section, and pop-ins use `ScrollTrigger.batch` with `once: true`. Cleanup is via `gsap.matchMedia().revert()`. | — |
| P5 | OK | Fonts: `next/font` (self-hosted, `display: swap`, Greek + Latin subsets). | — |
| P6 | Info | TTFB of prerendered pages from Netlify's edge: **measured** median 323 ms (`/el/gallery`, 8 runs, live with Coming Soon on, `no-store`). The same page on Vercel: 219 ms. | See §7 |

---

## 5. Admin performance findings (high priority)

**Evidence:**
- **Measured (read-only SQL):** the largest table is `media` with 9 rows. bookings 2, excursions 1, analytics 0. Every list is already paginated server-side (`range()`), most selects name their columns, and dashboard counts use `head: true` count queries.
- **Measured:** Supabase performance advisor shows 11 "unindexed foreign key" notices (INFO) and 8 unused indexes (INFO). At this data size **no index will change anything measurable**, so none was added. Revisit at thousands of rows.
- **Measured:** Vercel answers with `X-Vercel-Id: fra1::iad1::…`: edge in Frankfurt, function in Washington DC. Supabase is in **eu-west-1 (Ireland)**. Netlify's default function region is also in the US (region selection needs a paid plan; see §7).
- **Measured TTFB (12 runs each, median, from the developer's PC):**

| Request | DB round trips | Netlify | Vercel |
|---|---|---|---|
| `GET /api/availability/:id` | 1 RPC | **841 ms** (first 1397) | **662 ms** (first 1577) |
| `GET /admin/login` (no DB) | 0 | 470 ms (first 1129) | 223 ms (first 392) |
| Supabase `/auth/v1/health`, direct from the PC | — | 52 ms | — |

A single database call adds roughly 300–450 ms over a function with none (availability vs login). That is consistent with a transatlantic connection set-up plus query. An admin page did up to **4 sequential waits**: proxy `getClaims` → `getUser` → `admin_users` lookup → nav counts, then the page's own queries.

| # | Sev | Where | Root cause | Fix | Status | Verify |
|---|---|---|---|---|---|---|
| A1 | **P1** | `src/lib/auth.ts` `getAdmin()` (every admin page, route and Server Action) | `getUser()` then `admin_users` select, run one after the other | Run `getUser()` and `rpc('is_admin')` **in parallel**. `is_admin()` reads `admin_users` for `auth.uid()` of the same token, verified by the database. Admin still requires **both** a valid user and `true`. | **Implemented** | Sign in, open the dashboard, check access. A non-admin account still gets `?error=forbidden`. |
| A2 | **P1** | `admin/(panel)/layout.tsx` | Nav counts waited for the auth check | `Promise.all([requireAdmin(), getNavCounts()])`. The counts go through RLS (zero for non-admins) and are discarded if auth redirects. | **Implemented** | Badges still show the right numbers |
| A3 | P2 | `AdminShell` badge refresh | Every client navigation called `/admin/nav-counts` (auth plus 4 counts, one function invocation each) | At most once per 15 s. Own changes still update at once through `router.refresh()`. | **Implemented** | Click quickly through 5 menu items: one `nav-counts` request in DevTools |
| A4 | P2 | Excursion and journey editors | Tiptap (**measured** 426 KB raw / 133 KB gzipped chunk) loaded with the form | `LazyRichTextEditor` (`next/dynamic`, `ssr: false`, same-size placeholder) | **Implemented.** **Measured:** `/admin/excursions/[id]` initial route JS **281 KB → 153 KB gzipped**. Tiptap was already absent from every other admin page. | Open an excursion: fields usable immediately, editor appears in place without a jump |
| A5 | OK | Ctrl+K search | Static navigation list, no database work | — | — | — |
| A6 | P3 | Dashboard / bookings | Sums of participants and balances are computed in JS over up to 5000 rows; the bookings view loads up to 5000 `booking_overview` rows | Fine at today's sizes. At scale, replace with an aggregate RPC (needs a migration). | Proposal | — |
| A7 | **P1 (infra)** | All dynamic requests | Function region ≠ database region | Put functions in **Dublin** (or Frankfurt) | **Proposal, needs your decision** (§7) | Re-run the benchmark |

Expected effect of A1 and A2 (**estimate**): two fewer serial round trips per admin page load, roughly 150–250 ms each from a US region. Not yet measured: it needs an authenticated deploy.

---

## 6. Next.js architecture

- Public pages are prerendered (Static / PPR) with time-based revalidation, so request-specific APIs are not forcing them dynamic. Admin dynamism is contained in `getAdmin()` (`connection()`).
- Admin Server Actions call `revalidatePath`/`revalidateTag` after edits (`src/app/admin/_actions/*`). The sitemap revalidates every 1 m (build output).
- `loading.tsx` exists only for analytics. Adding one to the admin `(panel)` group would show the frosted shell instantly while data loads. This is a perceived-speed win (P3, proposal).
- `generateStaticParams` on detail pages uses a `"_"` placeholder when nothing is published, so the route stays statically known. That placeholder 404s.

---

## 7. Hosting comparison: Netlify vs Vercel

| | Netlify (production) | Vercel (test) |
|---|---|---|
| Next 16 features used (PPR, proxy, Server Actions, image optimiser) | Working (live) | Working (test site) |
| Function region today | US default (**not measurable from outside**; region selection is a Pro/Enterprise feature [docs](https://docs.netlify.com/build/functions/configuration/)) | `iad1` (**measured** via `X-Vercel-Id`) |
| Region → Dublin | Pro plan required ([region selection](https://www.netlify.com/blog/netlify-functions-region-selection)); `dub` = Ireland | Hobby: one region of your choice ([docs](https://vercel.com/docs/functions/configuring-functions/region)) |
| Plan constraints | Free: 300 credits/month, hard cap; production deploy = 15 credits; compute 10 credits/GB-h; bandwidth 20 credits/GB ([pricing](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/)) | Hobby is **non-commercial personal use only**; commercial use needs Pro ([fair use](https://vercel.com/docs/plans/hobby)) |
| Measured median TTFB, 1-query API | 841 ms | 662 ms |
| Measured median TTFB, no-DB dynamic page | 470 ms | 223 ms |
| Measured median TTFB, prerendered page | 323 ms | 219 ms |

Vercel is somewhat faster in these samples, but both are slow for the same reason: the functions are in the US and the database is in Ireland. Moving production to Vercel would mean a Pro plan (OurWay is a business) and still leave functions in `iad1` until the region is changed. Check exact current prices on each pricing page before deciding.

### 7.1 Dublin experiment (done 2026-12-18)

The same working tree (`b701b94` plus two uncommitted one-line copy edits from another session, identical in both runs) was deployed twice to the Vercel test project: once with the default region and once with `vercel.json` → `"regions": ["dub1"]`. `X-Vercel-Id` confirmed `fra1::iad1::…` and then `fra1::dub1::…`. 15 runs per URL, median, from the developer's PC. **Measured:**

| URL | DB round trips | Washington `iad1` | Dublin `dub1` | Change |
|---|---|---|---|---|
| `/api/availability/:id` | 1 | **433 ms** (cold 1251) | **308 ms** (cold 500); repeat run **268 ms** (cold 535) | **−125 to −165 ms per DB round trip, cold start −60 %** |
| `/admin/login` | 0 | 218 ms (cold 903) | 205 ms (cold 593) | ≈ same, as expected |
| `/admin` (signed-out redirect) | 0 | 197 ms | 194 ms | ≈ same |
| `/el/gallery` (prerendered) | 0 | 207 ms (cold 759) | 205 ms (cold 359) | ≈ same |

Each Supabase round trip costs about 125–165 ms less when the function sits next to the database. A signed-in admin page makes several serial round trips: auth (now one), then the page's own queries (one to three). The **estimate** is about 0.3–0.6 s saved per admin page. Netlify's US default region should behave like `iad1`.

`vercel.json` stays in the repo, so the test copy keeps running in Dublin. Netlify ignores the file.

`npm run seo:check -- https://our-way-activities-website.vercel.app test` → **21/21 PASS** (every page `noindex`, no sitemap advertised).

**Recommendation: C, optimise first, then benchmark again.** The Dublin result confirms that co-location is the fix. Next decision: **Netlify Pro with functions in `dub`** (no migration) or Vercel Pro with `dub1`.
1. Free, fair experiment: set the **Vercel test project's function region to `dub1`** (Settings → Functions), redeploy this branch there, and re-run the TTFB runs (method below). That shows what co-location buys, with no production risk.
2. If the gain is large (expected: hundreds of ms per admin page, **hypothesis**), the cheapest production path is **Netlify Pro with functions in `dub`**: no migration, same deploy flow. Moving to Vercel Pro with `dub1` is the alternative. Decide on cost and comfort, not on the framework's author.
3. Do not migrate hosting in this task.

**Benchmark method (repeatable):** same commit on both hosts. `curl -w "%{time_starttransfer}"` × 12 per URL with `Cache-Control: no-cache`, reporting median, first (cold) and min/max. URLs: `/api/availability/<excursion id>`, `/admin/login`, `/el/gallery`. For authenticated admin pages, record DevTools "Waiting for server response" for `/admin` and `/admin/excursions` over 5 loads each.

---

## 8. Security and launch risks

- **Measured:** `/admin`, `/admin/excursions` and `/admin/nav-counts` return 307 → login when signed out (lab). Admin responses carry `noindex`, `private, no-store` and `Referrer-Policy: no-referrer`.
- A1 does not loosen anything: the database still verifies the token for `is_admin()`, `getUser()` still verifies it with the auth server, and both must agree. A2 starts RLS-protected count queries before the auth result. A non-admin gets zero, and the result is discarded on redirect.
- No secrets were added to client code. `PRODUCTION_HOSTS` is not secret.
- Supabase security advisor (**measured**): the same items as the November check (SECURITY DEFINER functions callable by roles that need them; each checks `is_admin()` itself; leaked-password protection needs Pro). `rls_auto_enable()` is listed as executable by anon. It looks like a platform event-trigger function, not from this repo's migrations. Worth a look, low risk.
- Preview deployments and email: `EMAIL_NOTIFICATIONS_ENABLED` is an env var per host. Make sure it is **unset on Vercel**, so tests there send no real emails (not checked: env values were deliberately not read).
- **Risk introduced:** if `ourway-activities.gr` were ever served under a different host header, production pages would get `noindex`. Guarded by `npm run seo:check` in the launch checklist.

---

## 9. Implemented changes

| File | Change |
|---|---|
| `src/lib/site.ts` | `PRODUCTION_HOSTS`, `isProductionBuild()` (false on Vercel and on Netlify previews) |
| `src/proxy.ts` | `X-Robots-Tag: noindex, nofollow` on every non-production host (public pages) |
| `src/app/robots.ts` | Sitemap line only for a launched production build; `Host:` dropped |
| `src/lib/jsonld.tsx` (new) | Safe JSON-LD serializer; Organization + WebSite; BreadcrumbList |
| `src/app/[locale]/page.tsx`, `activities/[slug]`, `journeys/[slug]`, `news/[slug]` | JSON-LD wired in |
| `src/lib/auth.ts` | `getUser()` ∥ `is_admin()` |
| `src/app/admin/(panel)/layout.tsx` | auth ∥ nav counts |
| `src/app/admin/_components/AdminShell.tsx` | Badge refresh at most every 15 s |
| `src/app/admin/_components/LazyRichTextEditor.tsx` (new), `ExcursionForm.tsx`, `JourneyForm.tsx` | Tiptap loaded on demand |
| `scripts/seo-check.mjs` (new), `package.json` | `npm run seo:check -- <url> [launched|prelaunch|test]`, read-only |

## 10. Remaining work (needs approval or a decision)

1. **Function region** (A7 / §7): try `dub1` on the Vercel test project, then decide on Netlify Pro (`dub`) or Vercel Pro.
2. **SEO copy** (B4, B6): approve or edit the draft titles and descriptions.
3. **Destinations page** (S6): link it or `noIndex` it.
4. Framer Motion → `LazyMotion` (P2), needs a visual pass.
5. Admin `loading.tsx` for the panel (P3).
6. Film re-encode (M1).
7. Aggregate RPC for dashboard sums, when data grows (A6, migration).

## 11. Before / after

| Measure | Before | After | Type |
|---|---|---|---|
| Vercel test copy indexable | yes (self-canonical, no noindex) | noindex on every page | Measured before; lab after (needs a Vercel redeploy to see live) |
| robots.txt during Coming Soon | advertises sitemap | no sitemap line | Lab |
| `/admin/excursions/[id]` initial client JS (gzipped) | 281 KB | 153 KB | Measured (build manifests) |
| Serial Supabase waits per admin page load | 4 + page queries | 2 + page queries | Code-level count; latency effect not measured |
| `nav-counts` calls on 5 quick navigations | 5 | 1 | Code-level |
| Homepage CLS | 0 | 0 | Lab |
| tsc / eslint / build | pass | pass | Measured |

## 12. Manual verification checklist

- [ ] Sign in to `/admin`: dashboard loads, badges correct, sign out works.
- [ ] A signed-in non-admin (if you have one) lands on `?error=forbidden`.
- [ ] Open an excursion and a journey: the description editor appears without layout jump; editing, saving and preview work.
- [ ] Create, then delete a test draft excursion, and confirm its public page and sitemap update.
- [ ] Password recovery email still arrives.
- [ ] Deploy this branch to the **Vercel test** project and run `npm run seo:check -- https://our-way-activities-website.vercel.app test` → all PASS.

## 13. Official launch checklist

1. Merge the batched branch to `main` (one production deploy, 15 credits).
2. Netlify: delete `COMING_SOON_MODE`, then **Trigger deploy** (one more deploy). Keep 15 credits in reserve.
3. Run `npm run seo:check` (launched mode). It must show **all PASS**, especially "indexable" on `/el` and `/en`, canonical on `https://ourway-activities.gr`, sitemap advertised, and unknown URL → 404.
4. Google Search Console: verify the domain property, submit `https://ourway-activities.gr/sitemap.xml`, and use URL inspection on `/el` and `/en`.
5. Check that JSON-LD parses in Google's Rich Results Test for `/el`.
6. After 28 days, read real Core Web Vitals in Search Console or PageSpeed field data. Lab numbers above are not field data.
