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
| 2. Match high-impression queries | Over 90 days: `epub to kepub` 2,253 impressions / 12 clicks / position 8.4; `tgs to gif` 1,268 / 23 / 7.6; `open source file converter` 867 / 20 / 6.2; `zip to cbz` 490 / 16 / 8.2; `blp to png` 436 / 0 / 8.4. | Use specific titles, useful instructions and prominent home-page links. Preserve existing format URLs rather than split their intent across many near-duplicate pages. |
| 3. Deliver actual content in initial HTML | Previous build generated route metadata, but each page body was an empty React root plus the same homepage noscript content. Format content additionally depended on fetching GitHub data at runtime. | Prerender the actual React pages and hydrate them. Bundle a reviewed compatibility snapshot; exclude hidden formats and retain a real 404 response on GitHub Pages. |
| 4. Measure qualified demand | Only the default `purchase` key event is configured; it recorded zero. Generic outbound clicks include 343 GitHub and 24 PikaPods events, without proving installation. | Emit `install_click` for Docker-guide and PikaPods links, with method and source path. After deployment, verify receipt and mark it as an intent key event in GA4. |
| 5. Capture comparison intent | `convertx vs transmute` and `transmute vs convertx` together have 61 impressions and 2 clicks over 90 days. Evidence for CloudConvert comparison demand is much weaker. | Publish two sourced, useful comparison pages; treat these as growth experiments, below improvements to the proven landing pages. Replace the old unsupported binary competitor scorecard with links to these guides. |

The homepage has 286 Google clicks from 20,494 impressions in the latest period, but the broad word “transmute” has ambiguous intent. Its low aggregate CTR should not be treated as entirely recoverable demand. Favor qualified open-source/self-hosted searches.

Mobile accounts for 409 organic sessions (about 31%) versus 898 desktop sessions. Their engagement rates are similar (61.4% mobile, 60.0% desktop); the data does not demonstrate a mobile-specific engagement problem. Keep navigation readable and layouts responsive, but do not attribute the plateau to mobile without more evidence.

## Product limitations revealed by search

A large share of TGS queries ask for MP4/WebM/GIF/PNG **to** TGS. The published compatibility registry has no TGS output paths, and the current application converter reads TGS only. The revised page answers that limitation explicitly. Adding TGS authoring/export is a separate product decision and could address unmet demand; a website change cannot honestly promise it.

SAV/DTA searches include PDF output and writing SAV files. Neither is a direct output in the current data conversion registry. The guides explain a spreadsheet-to-PDF workflow and avoid advertising unsupported direct conversions. SAV here means SPSS data, not arbitrary game saves.

## After merge and deployment

1. Verify `install_click` arrives in GA4, then configure it as a key event if install intent is the desired goal. Register `method` and `source_path` as event-scoped custom dimensions if needed for reports. The connected property is read-only, so this PR does not change GA4 administration. An intent click is not a completed installation.
2. Inspect the rendered production URLs and sitemap in Search Console. Compare the six enhanced format pages and two comparison pages separately after 28 full days, and again after 56 days. No ranking or traffic lift is guaranteed.
3. Track query-level impressions, clicks, CTR and position alongside organic landing sessions and install intent. Expect that clarifying unsupported TGS directions can reduce unqualified clicks while improving usefulness.
4. Revisit additional format guides (CBR, IPYNB, TAR.ZST, SQLite) based on qualified traffic and intent signals. Prioritize useful original workflows over generating every theoretical input/output pair.
5. Distribution still matters: publish genuinely useful demos and contribute relevant installation/integration guides where communities welcome them. No community posts, outreach, advertising or link purchases are part of this PR.

## Maintenance and sources

- Compatibility snapshot: [published registry](https://github.com/transmute-app/conversion-compatibility/blob/main/supported_conversions.json), retrieved December 10, 2026. Run `npm run refresh-conversions`, review the diff and validate before deploying updated support claims. Duplicate engine entries are collapsed into unique input/output pairs.
- [TGS implementation](https://github.com/transmute-app/transmute/blob/main/backend/converters/tgs_convert.py), [Calibre implementation](https://github.com/transmute-app/transmute/blob/main/backend/converters/calibre_convert.py), and [Pandas implementation](https://github.com/transmute-app/transmute/blob/main/backend/converters/pandas_convert.py) informed the format guidance. Installed versions can differ from the registry.
- [Google's JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) explains crawling, rendering and indexing. Prerendering improves content availability; it is not proof that Google previously could not index the site.
- Comparison pages cite official vendor sources and have a review date. They avoid unsupported negative feature claims and hardcoded plan prices.

## Validation

`npm run lint`, `npm run build`, and `npm run check-seo` validate the code, render every sitemap route, and check unique titles, canonical URLs, crawlable body content, internal route destinations, hidden-format exclusion and the 404 behavior. The PR workflow runs the same checks using Node 20, matching deployment.

Browser review covers desktop and mobile format/comparison pages, client-side conversion search, and the install-guide path. A local preview with `script-src 'none'` confirms that format content is visible with scripts blocked. The HTML checks also reject hidden React streaming segments and pending Suspense boundaries. Recheck these flows when changing server-rendered data: the initial client render must match the build-time HTML.
