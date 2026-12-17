/**
 * review-markers.ts
 * Internal review markers for draft inner pages ({YM: …} / {CONFIRM: …} pills,
 * {SOURCE: …} pills and [PLACEHOLDER: …] boxes, rendered by
 * src/components/inner/RichText.tsx). Set to false to hide every marker on
 * every page before launch. Markers never reach JSON-LD or metadata.
 */
export const SHOW_REVIEW_MARKERS = true
/**
 * Review pills only ("YM review" and "Source check"). Off for a clean read of the
 * review build (Jared, Dec 11): everything else in review mode stays as is
 * (sample plan, screenshot slots, held-FAQ note). Set back to true to show the
 * pills and their questions again; nothing was deleted.
 */
export const SHOW_REVIEW_PILLS = false

/**
 * Internal-only graphics on /iguana-migration. Each is also hidden whenever
 * SHOW_REVIEW_MARKERS is false, so none of them can reach production by accident.
 */
/** Held Dec 11 (Jared): no 8–16 weeks vs one week comparison without matched milestones and scope. */
export const SHOW_DURATION_COMPARISON = false
/** Retired Dec 11: replaced by the screenshot slots in the Fethr section. */
export const SHOW_ILLUSTRATIVE_SEQUENCE = false
/**
 * Illustrative 15-channel schedule (#sample-plan), the hero's "one-week example"
 * button, the Timeline nav target and the FAQ link to the plan. On for local review
 * (Jared, Dec 11). Visible only when SHOW_SAMPLE_PLAN is true AND either review mode
 * is on or SAMPLE_PLAN_APPROVED is true (see showSamplePlan()).
 */
export const SHOW_SAMPLE_PLAN = true
/**
 * Production switch for the schedule, independent of the review labels.
 * To publish an approved schedule later: confirm scope and evidence with Yitzhak,
 * then set SAMPLE_PLAN_APPROVED = true (and SHOW_REVIEW_MARKERS = false). Keep false until then.
 */
export const SAMPLE_PLAN_APPROVED = false
/** True when the sample plan and everything that links to it should render. */
export function showSamplePlan(): boolean {
  return SHOW_SAMPLE_PLAN && (SHOW_REVIEW_MARKERS || SAMPLE_PLAN_APPROVED)
}
/**
 * WC-2 opening claim (iNTERFACEWARE "revisiting…" with the /business/continuity link).
 * Unverified as of Dec 11: review mode shows it with a source flag; production shows
 * the neutral renewal-sentence fallback until this is set to true.
 */
export const WC_SOURCE_VERIFIED = false
/** Product screenshot slots (placeholders until real screenshots exist). */
export const SHOW_SCREENSHOT_SLOTS = true
