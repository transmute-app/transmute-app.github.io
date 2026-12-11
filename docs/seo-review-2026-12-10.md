# Search growth review — December 10, 2026

## Evidence and scope

Read-only reports from Home Lab MCPs for Search Console property `sc-domain:transmute.sh` and GA4 property `527588204`. The matched 28-day comparison is November 10–December 7 versus October 13–November 9, 2026. Query opportunities use September 9–December 7 (90 days); Search Console requests use final data. These windows intentionally exclude the newest potentially incomplete days.

| Metric | Previous 28 days | Latest 28 days | Change |
| --- | ---: | ---: | ---: |
| Google search clicks | 1,336 | 1,345 | +0.7% |
| Google search impressions | 41,538 | 45,817 | +10.3% |
| Search CTR | 3.22% | 2.94% | -0.28 percentage points |
| Average search position | 6.9 | 8.2 | 1.3 positions worse |
| GA4 organic sessions | 1,366 | 1,324 | -3.1% |
| GA4 organic engagement rate | 63.18% | 60.50% | -2.68 percentage points |

Google clicks and Analytics sessions are different measurements. Neither is an installation count. Search Console omits some queries; the query samples are not complete totals. Aggregate position and CTR can change with the mix of queries, so these figures do not establish a sitewide ranking penalty or a single cause.

The TGS URL inspection passed: submitted and indexed, allowed to crawl, fetched successfully, with Google's canonical matching the declared URL. Its last crawl was December 6. This rules out a blanket indexing failure on that page, not every potential indexing issue on the site.

## Prioritized opportunities

| Priority | Evidence | Implementation / next step |
| --- | --- | --- |
| 1. Improve established landing pages | TGS, SAV, DTA and KEPUB received 541, 114, 84 and 47 Google clicks in the latest 28 days. GA4 records 459, 105, 78 and 41 organic landing sessions respectively. | Add substantive workflows, decision guidance, limitations and install CTAs to these existing URLs. Also improve CBZ and BLP. |
| 2. Match high-impression queries | Over 90 days: `epub to kepub` 2,253 impressions / 12 clicks / position 8.4; `tgs to gif` 1,268 / 23 / 7.6; `open source file converter` 867 / 20 / 6.2; `zip to cbz` 490 / 16 / 8.2; `blp to png` 436 / 0 / 8.4. | Use specific titles, useful instructions and contextual links between related format pages. Preserve existing format URLs rather than split their intent across many near-duplicate pages. |
| 3. Deliver actual content in initial HTML | Previous build generated route metadata, but each page body was an empty React root plus the same homepage noscript content. Format content additionally depended on fetching GitHub data at runtime. | Prerender the actual React pages and hydrate them. Bundle a reviewed compatibility snapshot; exclude hidden formats and retain a real 404 response on GitHub Pages. |
| 4. Measure qualified demand | Only the default `purchase` key event is configured; it recorded zero. Generic outbound clicks include 343 GitHub and 24 PikaPods events, without proving installation. | Emit `install_click` for Docker-guide and PikaPods links, with method and source path. After deployment, verify receipt and mark it as an intent key event in GA4. |
| 5. Capture comparison intent | `convertx vs transmute` and `transmute vs convertx` together have 61 impressions and 2 clicks over 90 days. Evidence for CloudConvert comparison demand is much weaker. | Publish two product-led comparison pages with internally verified claims; treat these as growth experiments, below improvements to the proven landing pages. Replace the old unsupported binary competitor scorecard with links to these guides. |

The homepage has 286 Google clicks from 20,494 impressions in the latest period, but the broad word “transmute” has ambiguous intent. Its low aggregate CTR should not be treated as entirely recoverable demand. Favor qualified open-source/self-hosted searches.

Mobile accounts for 409 organic sessions (about 31%) versus 898 desktop sessions. Their engagement rates are similar (61.4% mobile, 60.0% desktop); the data does not demonstrate a mobile-specific engagement problem. Keep navigation readable and layouts responsive, but do not attribute the plateau to mobile without more evidence.

## Product limitations revealed by search

A large share of TGS queries ask for MP4/WebM/GIF/PNG **to** TGS. The published compatibility registry has no TGS output paths, and the current application converter reads TGS only. Keep the landing page focused on supported TGS conversions; the feature gap is tracked separately in [feature request #370](https://github.com/transmute-app/transmute/issues/370). Adding TGS authoring/export is a separate product decision and could address unmet demand; a website change cannot honestly promise it.

SAV/DTA searches include PDF output and writing SAV files. Neither is a direct output in the current data conversion registry. The guides explain a spreadsheet-to-PDF workflow and avoid advertising unsupported direct conversions. SAV here means SPSS data, not arbitrary game saves.

## After merge and deployment

1. Verify `install_click` arrives in GA4, then configure it as a key event if install intent is the desired goal. Register `method` and `source_path` as event-scoped custom dimensions if needed for reports. The connected property is read-only, so this PR does not change GA4 administration. An intent click is not a completed installation.
2. Inspect the rendered production URLs and sitemap in Search Console. Compare the six enhanced format pages and two comparison pages separately after 28 full days, and again after 56 days. No ranking or traffic lift is guaranteed.
3. Track query-level impressions, clicks, CTR and position alongside organic landing sessions and install intent. Distinguish supported TGS conversion demand from searches for image/video-to-TGS export.
4. Revisit additional format guides (CBR, IPYNB, TAR.ZST, SQLite) based on qualified traffic and intent signals. Prioritize useful original workflows over generating every theoretical input/output pair.
5. Distribution still matters: publish genuinely useful demos and contribute relevant installation/integration guides where communities welcome them. No community posts, outreach, advertising or link purchases are part of this PR.

## Maintenance and sources

- Compatibility snapshot: [published registry](https://github.com/transmute-app/conversion-compatibility/blob/main/supported_conversions.json), retrieved December 10, 2026. Run `npm run refresh-conversions`, review the diff and validate before deploying updated support claims. Duplicate engine entries are collapsed into unique input/output pairs.
- [TGS implementation](https://github.com/transmute-app/transmute/blob/main/backend/converters/tgs_convert.py), [Calibre implementation](https://github.com/transmute-app/transmute/blob/main/backend/converters/calibre_convert.py), and [Pandas implementation](https://github.com/transmute-app/transmute/blob/main/backend/converters/pandas_convert.py) informed the format guidance. Installed versions can differ from the registry.
- [Google's JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) explains crawling, rendering and indexing. Prerendering improves content availability; it is not proof that Google previously could not index the site.
- Comparison facts were checked against the [ConvertX README and license](https://github.com/C4illin/ConvertX), [CloudConvert pricing](https://cloudconvert.com/pricing) and [CloudConvert security documentation](https://cloudconvert.com/security). Keep research citations in this internal audit; public comparison pages focus on product benefits without editorial dates or source footers. Avoid unsupported negative feature claims and hardcoded plan prices.
- Homepage merchandising focuses on the product workspace and broadly useful features. Niche search workflows stay on their relevant format landing pages. The homepage screenshot opens on the workspace rather than the login screen.

## Validation

`npm run lint`, `npm run build`, and `npm run check-seo` validate the code, render every sitemap route, and check unique titles, canonical URLs, crawlable body content, internal route destinations, hidden-format exclusion and the 404 behavior. The PR workflow runs the same checks using Node 20, matching deployment.

Browser review covers desktop and mobile format/comparison pages, client-side conversion search, and the install-guide path. A local preview with `script-src 'none'` confirms that format content is visible with scripts blocked. The HTML checks also reject hidden React streaming segments and pending Suspense boundaries. Recheck these flows when changing server-rendered data: the initial client render must match the build-time HTML.


## Design and SEO follow-up

- Comparison H1s now include the visible comparison name alongside the marketing headline. Removed vague hero copy and retained concise, factual product claims. Source notes remain internal.
- Rebuilt the format directory with category navigation, name/alias search and output-format search. Replaced invalid nested anchors with separate format and options links. Counts come from visible conversion data; output-only formats are included.
- Rebuilt format pages with specific H1s, conversion directions, numbered steps, native expandable guidance, samples and contextual links. All directions remain in the generated HTML even when the longer lists are collapsed. Existing URLs and canonical paths are preserved.
- Loaded conversion styles in the initial client entry so prerendered pages retain their layout before JavaScript runs. Fixed OIDC documentation's multiple H1s and the footer heading hierarchy. Removed two unavailable sample links (DOC and M4B), verified against the published samples directory.
- SEO validation now also checks one H1 per route, unique descriptions, valid link nesting and comparison/conversion heading hierarchy. This is an implementation audit, not a ranking prediction or an AI-detector score. Google's guidance favors descriptive titles, crawlable links and useful original content: [titles](https://developers.google.com/search/docs/appearance/title-link), [links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable), [helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content).

## Documentation redesign

- Docs now opens Getting Started directly. `/docs/` remains a static redirect with the destination canonical; it is excluded from the sitemap to avoid a duplicate entry. The redirect also works with JavaScript blocked.
- Replaced the flat reference list with grouped chapter navigation, a responsive reading layout, section outlines, previous/next links, scrollable tables, and labeled code blocks with copy feedback. Existing document slugs and heading anchors remain available.
- Reworked installation into explicit steps, added a first-conversion/compression guide, corrected the API upload response example against `backend/api/schemas.py`, and updated theme count and Jobs terminology against the application source.
- Fixed raw MDX handling for section outlines and search indexing of comments inside fenced code. Search links now target actual sections; navigating onward clears search highlighting and query state.
- Validation: production build and lint pass; SEO checks pass for all 187 sitemap routes. All 174 search targets and documentation outlines are checked against prerendered IDs. Browser checks covered 1280px desktop and 390px mobile layouts, navigation, search/keyboard selection, highlights, copy feedback, section jumps, reference-table containment, and the no-JavaScript entry path. No browser errors were observed during these checks.
- Design changes remain local for review; no PR opened.

## Independent-review improvements

- Moved competitor comparison tables directly after the hero. Removed the repetitive benefit strip and three-step switching section, reduced slogan copy, and removed automatic checkmarks from neutral table differences. Kept the established visual design and real screenshots.
- Reworked the ConvertX case around mixed-batch output selection, API-key automation, and OIDC. Verified its current README and source at commit `e5faa6de9d83b87c97c942ae76f6288ae82d251c`: [conversion handler](https://github.com/C4illin/ConvertX/blob/e5faa6de9d83b87c97c942ae76f6288ae82d251c/src/pages/convert.tsx), [typed Eden client](https://github.com/C4illin/ConvertX/blob/e5faa6de9d83b87c97c942ae76f6288ae82d251c/src/eden.ts), and [account routes](https://github.com/C4illin/ConvertX/blob/e5faa6de9d83b87c97c942ae76f6288ae82d251c/src/pages/user.tsx). The comparison explicitly acknowledges ConvertX automation routes and conversion history; it does not claim these are absent. Rechecked [CloudConvert pricing](https://cloudconvert.com/pricing) without introducing volatile prices or free-tier counts.
- Format output/input links retain the selected pair on the current page, including directory output chips and hero previews. The shareable query URL opens a focused workflow with relevant output notes. Canonicals remain on the underlying format page; no duplicate pair pages added to the sitemap. Query state is applied after hydration because the static host serves the base HTML for query variants.
- Invalid or unsupported pairs are rejected against the compatibility graph. Browser testing covered both directions, direct query-page reload, focus/scroll placement, clearing selection, browser back/forward, and unsupported PNG-to-TGS input. These are website navigation checks, not live conversion-engine tests.
- Replaced the generic three-step block with shorter pages when no specialized workflow exists. Added PNG, MP4, FB2, and Parquet output guidance, checked against the application image/video/ebook/data converters and PNG/MP4 compressors. Ranked suggested outputs by format and category instead of using one image-first list everywhere.
- Validation: lint, production build, existing SEO checks, and checks for 7,120 supported pair links across prerendered pages. Desktop (1280px) and mobile (390px) visual/interaction checks showed no horizontal page overflow or browser errors. All changes remain local for user review.

### Homepage redesign

- Replaced the long feature and gallery sequence with a direct self-hosted file-converter heading, Docker/PikaPods installation choices, and a real completed-batch screenshot near the top.
- Added compact screenshot and theme selectors, concrete batch/compression/default-settings copy, six mainstream format groups, API and account details, concise comparison links, and static copyable Compose commands. Niche workflows remain in the conversion directory.
- Corrected the theme count to eight and Aurora's light-theme label. Preserved canonical metadata, installation analytics links, descriptive image alternatives, keyboard focus states, and static rendered content.
- Generate lightweight homepage counts from the same visible format registry and conversion graph. This avoids eagerly bundling the graph: application entry JavaScript fell from 142.10 kB to 64.86 kB (36.71 to 20.17 kB gzip); vendor assets are separate and unchanged.
- Validated desktop and 390px mobile views, no horizontal overflow, screenshot/theme selectors, copy success, console errors, and the no-JavaScript view. Production build, lint, SEO checks for 187 rendered routes (including 7,120 valid conversion links), and diff whitespace checks passed.
- Kept local for visual review; no PR opened.

### Homepage visual refinement

- Replaced the restrained split text header with a larger headline beside a responsive, illustrated sample batch. Its three independently selectable output formats are all supported by the compatibility registry; changing a selection updates only the sample output names, with no upload or conversion claim.
- Moved real product screenshots into a dedicated workspace section. The completed-batch view focuses on results, supports horizontal touch/keyboard scrolling on mobile, and retains a full-image link. Gallery images below the hero load lazily.
- Replaced the dense API/account card pair with a concise API explanation, an upload/convert/download sequence and request example, plus a short account/sign-in strip.
- Reviewed desktop at 1280/1440px and mobile at 390px. Verified independent sample selections, gallery changes, screenshot keyboard scrolling, no page overflow, no browser errors, and static no-JavaScript content and canonical/heading structure. Production build, lint, SEO checks and diff checks passed. Still local; no PR opened.

### Final homepage review fixes

- Changed the mobile account strip to a two-column grid with the sign-in link beneath the copy. Verified at 393px: the copy now has 294px of width and the page has no horizontal overflow.
- Darkened primary install buttons to #d43834, with a darker hover state, improving white-label contrast from 3.92:1 to 4.76:1.
- Added a managed-hosting descriptor to the hero PikaPods button and explained localhost versus remote-server addresses in the homepage quick start.
- Added 24 responsive WebP variants for all homepage gallery/theme screenshots, with explicit sizes/srcset and retained lazy loading. Kept all full-resolution PNG links. `node scripts/generate-screenshot-previews.js` regenerates previews using cwebp after source screenshots change.
- Largest default batch/theme previews total about 90KB instead of 2MB (roughly 95% smaller). Checked visual sharpness, responsive image selection, gallery/theme switching, original-image links, and browser errors. Production build, lint, SEO, asset-width/integrity, and whitespace checks passed.
- No PR opened; changes remain local for review.


### Pre-merge Lighthouse and Vite checks

Ran Lighthouse 13.8.0 against the production build served by Vite preview at localhost:4173, using Chrome for Testing 145.0.7632.77. Mobile runs used Lighthouse's default simulated throttling; the desktop homepage used the desktop preset. Reports are in `/tmp/transmute-lighthouse/` (HTML and JSON), with initial findings retained in `before/`.

| Page / profile | Performance | Accessibility | Best practices | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| home-mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 |
| home-desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 |
| compare-mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 |
| cloudconvert-mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 |
| conversions-mobile | 100 | 100 | 100 | 100 | 1.1 s | 0 |
| fb2-mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 |
| docs-mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 |

Initial comparison-page CLS was 0.143 (directory) and 0.127 (CloudConvert). Loading comparison CSS in the initial entry stylesheet, alongside the other prerendered layouts, brought both to zero. Also fixed active-navigation and conversion/comparison CTA contrast, the homepage copy button's accessible-name mismatch, and directory “more” link labels. All seven final runs score 100 in all four categories. Advisory CSS/JavaScript/image optimization opportunities remain; perfect category scores do not imply every diagnostic passes.

These are local lab results, not field Core Web Vitals or a full accessibility certification. Repeat the key runs on the eventual deployment/preview URL to assess hosting, compression, caching and real network delivery. Manual keyboard and mobile reviews remain complementary.

Fixed the Vite warning by moving the canonical media-type registry to `src/data/media_types.json`, updating the app, route generation and maintenance scripts to read it there, and generating the existing public registry copy during dev/build. The SEO check now verifies the published registry matches the source. An isolated `npm run dev` session successfully transformed the JSON import and served the public URL with no public-import warning; that temporary server was stopped. Production build, lint, all-route SEO/link checks, and whitespace checks passed. No PR opened or merge performed.

References: [Vite public assets](https://vite.dev/guide/assets.html#the-public-directory), [Lighthouse workflows](https://developer.chrome.com/docs/lighthouse/overview).
