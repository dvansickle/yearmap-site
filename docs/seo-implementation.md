# YearMap SEO memo implementation

This checklist tracks the December 20, 2026 strategy memo. Phase 1 changes are local and ready for review. Record the release date when they go live.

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

## Pending memo items

- [ ] Phase 2. Publish the dedicated `/mac/` waitlist page, switch the homepage and both planner CTAs to it, and keep the existing Tally form as the signup destination. Add the comparison, pricing, feature details, and visible FAQs on the Mac page before adding corresponding structured data.
- [ ] Phase 3. Publish the 2027 stargazing article and the Mac and Chrome year-view app comparison.
- [ ] Phase 4. Publish the PTO and school-break planning, sidebar day totals, and local-first articles. The memo also proposes an ICS export tutorial.
- [ ] Phase 5. Review Search Console at 30, 60, and 90 days after release. Use the memo’s reported vacation baseline of 3 clicks / 492 impressions (0.61% CTR, 16.52 average position) and project baseline of 2 clicks / 205 impressions (0.98% CTR, 7.54 average position) as pre-release reference points. Track non-branded clicks, impressions, CTR, and average position, plus store clicks and Mac waitlist signups once the relevant paths are live.
