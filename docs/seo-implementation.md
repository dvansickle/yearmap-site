# YearMap SEO memo implementation

This checklist tracks the December 20, 2026 strategy memo. Phase 1 was pushed to `main` in `6ee8c43`. Phase 2 went live on December 20, 2026 in `4b6b8a4`.

## Phase 1

- [x] Homepage. Put the new-tab clarification under **Add to Chrome** and shorten the Mac preview. The extension icon opens YearMap on demand, and the extension still declares a Chrome new-tab override. The hero and FAQ describe the shipped behavior.
- [x] Vacation planner. Apply the memo’s title and description, expand the color-lane walkthrough, add the observed 2027 U.S. holiday reference, and link the walkthrough to the existing read-only vacation sample. [OPM federal holiday schedules](https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/#url=2027)
- [x] Project planner. Apply the memo’s title and description, add a Q1–Q4 workflow for retainers, launches, buffers, and time off, and link from the sidebar day totals explanation to the existing read-only project sample.
- [x] Mac waitlist CTAs. Keep the homepage’s Tally destination and use that same form from both planners in Phase 1. The new planner links use the existing `mac_waitlist_form_clicked` event with planner-specific locations.
- [x] Structured data. Mark up the five visible FAQs on each planner and refine the homepage’s existing `SoftwareApplication` entry for the free Chrome extension. Google retired FAQ rich results in May 2026, so the FAQ markup serves as structured page content. [Google Search Central update](https://developers.google.com/search/updates#may-2026)

### New internal links

| Source | Destination | Placement |
| --- | --- | --- |
| `/vacation-planner/` | `/vacation-planner/example/` | Color-lane walkthrough |
| `/project-planner/` | `/project-planner/example/` | Sidebar day totals |

### Verification

The site has no configured lint or build command. All 17 tests passed with `node --test`, including sample, store, and waitlist event coverage for PostHog and GA. `git diff --check` passed.

Local HTTP checks in headless Chrome at 1440 × 900 and 390 × 844 covered CTA visibility, horizontal overflow, hero images, FAQ expansion, JSON-LD parsing and FAQ parity, the waitlist destination, and the read-only sample viewer. No local runtime errors were observed. Analytics delivery was blocked in Chrome during the preview and verified with provider stubs in the test suite.

## Phase 2

- [x] Build `/mac/` with the existing menu-bar concept preview, Chrome comparison, local data and privacy notes, and five visible FAQs.
- [x] Show the 7-day free trial and one-time purchase terms. The $4.99 launch price applies for the first 30 days after launch, then the price is $7.99. The app is presented as upcoming. The FAQ leaves compatibility, beta timing, and licensing details open until confirmed.
- [x] Add a self-referencing canonical, matching `og:url`, and a sitemap entry. Publish a dedicated `SoftwareApplication` entity for the Mac app with the planned prices, and match its `FAQPage` markup to the visible questions and answers.
- [x] Route the homepage, vacation planner, and project planner Mac CTAs to `/mac/`. Both waitlist buttons on the Mac page open the existing Tally form.

### Mac CTA analytics

All five links send `mac_waitlist_form_clicked` to PostHog and GA. Incoming links retain their existing `link_location` values and use `is_external=false`. Outbound clicks to Tally have `is_external=true`.

| Source | Destination | `link_location` |
| --- | --- | --- |
| `/` | `/mac/` | `mac` |
| `/vacation-planner/` | `/mac/` | `vacation-mac-waitlist` |
| `/project-planner/` | `/mac/` | `project-mac-waitlist` |
| `/mac/` hero | Tally | `mac-hero` |
| `/mac/` closing CTA | Tally | `mac-footer` |

Filter the existing event to `is_external=true` for waitlist form clicks. Use the two Mac page locations to isolate clicks from the new page. Count submitted signups in Tally.

### Verification

All 18 tests passed with `node --test`, including both providers’ event names, destinations, and location properties. `git diff --check` passed. Local HTTP checks in headless Chrome at 1440 × 900 and 390 × 844 followed all three incoming CTAs, confirmed first-viewport waitlist visibility and both Tally URLs, and checked preview loading, comparison width, navigation, FAQ expansion, and structured data. No local runtime errors were observed.

- [x] Verify the live Mac page and sitemap after deployment. Both returned HTTP 200, and the sitemap contained one `https://yearmap.app/mac/` entry.
- [x] Verify live collection requests. The GA4 collector returned HTTP 204 and the PostHog collector returned HTTP 200 for `mac_waitlist_form_clicked` with `is_external=true` and `link_location=mac-hero`. The providers were tested in separate browser runs with GA4 collection blocked on the PostHog retry.

## Phase 3

- [x] Create `/2027-stargazing-calendar/` with eight selected meteor shower peaks, all 2027 full and new moon dates, and a clear note about converting UTC to a local observing night. Sources are the [International Meteor Organization’s 2027 forecast](https://www.imo.net/files/meteor-shower/cal2027.pdf) and the [U.S. Naval Observatory’s lunar phase table](https://aa.usno.navy.mil/calculated/moon/phases?date=2027-01-01&format=p&nump=50&submit=Get+Data).
- [x] Add a read-only 2027 example reached through `/2027-stargazing-calendar/example/`. It opens the existing viewer with the version-1 snapshot format. The noindex launcher has no analytics scripts. The article uses a screenshot of the actual example.
- [x] Create `/year-view-calendar-apps/` with a documented comparison of Google Calendar, Apple Calendar, Fantastical, popCalendar, Dato, Itsycal, and YearMap. The guide identifies the Chrome extension as available and the Mac app as upcoming.
- [x] Add both public articles to the sitemap with self-referencing canonicals and matching `og:url` values. The homepage links to stargazing near the featured calendar and to the app comparison in the footer. The articles link to each other and to the YearMap homepage and Mac page.

### Article CTA analytics and verification

| Source | Destination | Event | `link_location` |
| --- | --- | --- | --- |
| Stargazing hero and closing CTA | Read-only example | `sample_calendar_cta_clicked` | `stargazing-hero`, `stargazing-footer` |
| Stargazing closing CTA | `/mac/` | `mac_waitlist_form_clicked` | `stargazing-mac` |
| App comparison | Chrome Web Store | `chrome_store_cta_clicked` | `year-view-chrome` |
| App comparison | `/mac/` | `mac_waitlist_form_clicked` | `year-view-mac` |

The store CTA uses `utm_campaign=year_view_calendar_apps`. The two Mac CTAs are internal clicks with `is_external=false`. The sample launcher keeps the calendar fragment out of the article’s analytics payloads. The viewer records the sample view with `source=stargazing-2027` in the URL query.

All 20 tests passed with `node --test`, and `git diff --check` passed. Local HTTP checks in headless Chrome at 1440 × 900 and 390 × 844 covered homepage discovery, tables and images, section navigation, the Chrome Store destination, Mac CTA navigation, and both stargazing CTAs into the read-only viewer.

The stargazing screenshot and example script use versioned URLs to avoid stale CDN responses during rollout.

## Phase 4

- [x] Reconcile the saved guides from `codex/phase-4-planning-guides`. Keep `/2027-pto-planner/` and its holiday calculator, add an explicit school-break workflow, and keep the original Apple Calendar year-view walkthrough at `/apple-calendar-year-view/`. Both use the Phase 3 article stylesheet, with a small shared stylesheet for form controls and shortcut labels. [OPM holiday schedule](https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/)
- [x] Add the ICS walkthrough to `/apple-calendar-year-view/#ics`. Show the Chrome export control and category selection, then explain how to import the file into Apple Calendar or Google Calendar. [Apple Calendar import steps](https://support.apple.com/guide/calendar/icl1023/mac), [Google Calendar import steps](https://support.google.com/calendar/answer/37118)
- [x] Add `/calendar-day-totals/` with a unique-day example, the actual Range details screenshot, and links to the project guide and both versions of its read-only sample.
- [x] Add `/local-first-calendar/` as a founder article about no-account planning, Chrome storage and optional sync, opt-in extension analytics, local exports, and snapshot sharing. Link to the privacy policy and upcoming Mac app.
- [x] Give all four public pages self-referencing canonicals, matching `og:url` values, and one sitemap entry each. Restore the two saved guides’ homepage footer links. The Phase 3 stargazing guide links to the PTO planner, and the Phase 3 app comparison links to the Apple/ICS, day-totals and local-first guides. Each Phase 4 guide links back to its related Phase 3 article.
- [x] Give the PTO calculator its own title, main heading, and calculator-specific link text. It answers which days to request around paid holidays and school breaks. The vacation planner keeps its annual planning title and explains how to compare dates in color lanes. Each page links to the other with anchor text that describes the next task.

### Phase 4 CTA analytics

The Chrome Web Store links use `chrome_store_cta_clicked`, sample links use `sample_calendar_cta_clicked`, and internal Mac links use `mac_waitlist_form_clicked` with `is_external=false`. The outbound Tally links remain on `/mac/`. All CTA locations below go to both PostHog and GA.

| Article | Chrome location / campaign | Sample locations | Mac location |
| --- | --- | --- | --- |
| PTO and school breaks | `pto-final` / `pto_2027` | `pto-final` | `pto-mac` |
| Apple Calendar and ICS | `apple-year-chrome` / `apple_calendar_guide` | `apple-year-example`, `apple-year-caption`, `apple-year-final` | `apple-year-final` |
| Sidebar day totals | `day-totals-chrome` / `calendar_day_totals` | `day-totals-hero`, `day-totals-revised` | `day-totals-mac` |
| Local-first founder post | `local-first-chrome` / `local_first_calendar` | `local-first-sample` | `local-first-mac` |

### Phase 4 verification

All 21 tests passed with `node --test`, including each Phase 4 CTA’s event name and properties for both providers and the calculator’s 32 holiday combinations. `git diff --check` passed. Local HTTP checks in headless Chrome at 1440 × 900 and 390 × 844 covered all four pages, layout, images, metadata, section navigation, calculator updates, and the sample and Mac CTA paths. The original and revised project samples showed the expected day totals. The ICS walkthrough was checked against the app controls and vendor instructions.

- [x] Publish Phase 4. Commit `34f7778` went live December 20, 2026. All four public routes returned HTTP 200 and had one sitemap entry each. The live PTO and vacation pages showed the distinct headings and reciprocal link text.
- [x] Smoke-test the PTO guide’s store and Mac CTAs. The Chrome Store click sent `chrome_store_cta_clicked` with `link_location=pto-final` and `is_external=true`. The internal click opened `/mac/` and sent `mac_waitlist_form_clicked` with `link_location=pto-mac` and `is_external=false`. GA4 returned HTTP 204 and PostHog returned HTTP 200 for both. The collector responses for the internal link were observed using a new-tab click after the same-tab check confirmed navigation and the tag calls.

## Pending memo items

- [ ] Follow up in GA4 Realtime or DebugView and PostHog Live Events, and run a Tally test submission.
- [ ] Phase 5. Review Search Console at 30, 60, and 90 days after release. Use the memo’s reported vacation baseline of 3 clicks / 492 impressions (0.61% CTR, 16.52 average position) and project baseline of 2 clicks / 205 impressions (0.98% CTR, 7.54 average position) as pre-release reference points. Track non-branded clicks, impressions, CTR, and average position, plus store clicks and Mac waitlist signups once the relevant paths are live.
