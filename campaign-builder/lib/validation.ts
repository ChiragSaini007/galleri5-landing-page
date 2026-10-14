import type { Campaign, Issue, Owner, Platform, StepId, StepStatus } from "./types";
import { isOptionalStep, STEP_FEATURES, stepOwners, complianceVisible } from "./flows";
import { isUrlSafeSlug } from "./slug";

export const PAID_OFFER_MESSAGE =
  "Paid offers require Deliverables, Compliance, Contract. Turn on these campaign features and configure their terms.";

export const parseTags = (s: string) =>
  s.split(",").map((t) => t.trim()).filter(Boolean);

export const hasCatalog = (c: Campaign, platform: Platform) => {
  const { source, items } = c.gifting.catalog;
  if (source === "manual") return items.length > 0;
  if (source === "shopify" || source === "custom_api") return platform.connected;
  return false;
};

export interface ValidationContext {
  platform: Platform;
  /** Slugs of the other campaigns in this brand. */
  takenSlugs: string[];
}

export interface Rule {
  id: string;
  severity: "hard" | "soft";
  label: string;
}

/** Section 4 rules, in display order. Issue ids equal rule ids. */
export const READINESS_RULES: Rule[] = [
  { id: "paid-offer-deps", severity: "hard", label: "Paid offer has Deliverables, Compliance and Contract on" },
  { id: "commission-no-platform", severity: "hard", label: "Commission has a connected platform" },
  { id: "percent-range", severity: "hard", label: "Commission rate and discount are between 0 and 100" },
  { id: "payout-hold", severity: "hard", label: "Payout hold is at least 30 days" },
  { id: "compliance-tags", severity: "hard", label: "Compliance has at least one disclosure tag" },
  { id: "name-slug", severity: "hard", label: "Campaign has a name and a unique slug" },
  { id: "no-attribution", severity: "soft", label: "Commission has a link or discount code to attribute sales" },
  { id: "affiliate-paid-offer", severity: "soft", label: "Affiliate campaign has no flat fee" },
  { id: "gifting-no-catalog", severity: "soft", label: "Gifting has a product catalog" },
  { id: "deliverable-deadline", severity: "soft", label: "Every deliverable has a deadline" },
  { id: "rights-contradiction", severity: "soft", label: "Ad usage is not paired with licence None" },
  { id: "discount-no-path", severity: "soft", label: "Discount codes have a way to be created" },
];

const inPercentRange = (n: number) => Number.isFinite(n) && n >= 0 && n <= 100;

export function validate(c: Campaign, ctx: ValidationContext): Issue[] {
  const out: Issue[] = [];
  const add = (
    id: string,
    severity: Issue["severity"],
    owners: Owner[],
    message: string,
    blocksNext = severity === "hard",
  ) => out.push({ id, severity, blocksNext, owners, message });
  const f = c.features;

  // Basics
  if (!c.name.trim()) add("name-slug", "hard", ["basics"], "Campaign name is required.");
  else if (c.name.length > 80) add("name-slug", "hard", ["basics"], "Campaign name must be 80 characters or fewer.");
  if (c.name.trim()) {
    if (!c.slug || !isUrlSafeSlug(c.slug)) add("name-slug", "hard", ["basics"], "Slug must be URL-safe (lowercase letters, numbers, hyphens).");
    else if (ctx.takenSlugs.includes(c.slug)) add("name-slug", "hard", ["basics"], `Slug "${c.slug}" is already used by another campaign in this brand.`);
  }
  if (c.startDate && c.endDate && c.endDate < c.startDate)
    add("dates", "soft", ["basics"], "End date is before the start date.");

  // Hard rules
  if (f.paidOffer && !(f.deliverables && f.compliance && f.contract))
    add("paid-offer-deps", "hard", ["paidOffer"], PAID_OFFER_MESSAGE);
  if (f.commission && !ctx.platform.connected)
    add("commission-no-platform", "hard", ["platform", "commission"], "Commission needs a connected store platform (Shopify or Custom) to verify sales.");
  if (f.commission) {
    const { kind, rate, payoutHoldDays } = c.commission;
    if (kind === "percent" && !inPercentRange(rate))
      add("percent-range", "hard", ["commission"], "Commission rate must be between 0 and 100.");
    if (kind === "fixed" && !(Number.isFinite(rate) && rate >= 0))
      add("percent-range", "hard", ["commission"], "Fixed commission can't be negative.");
    if (!Number.isFinite(payoutHoldDays) || payoutHoldDays < 30)
      add("payout-hold", "hard", ["commission"], "Payout hold must be at least 30 days.");
  }
  if (f.discountCodes && !inPercentRange(c.discountCodes.percentOff))
    add("percent-range", "hard", ["discountCodes"], "Discount must be between 0 and 100.");
  // UGC where creators don't post: Compliance is optional, so no tag is required.
  if (f.compliance && complianceVisible(c) && parseTags(c.compliance.tags).length === 0)
    add("compliance-tags", "hard", ["compliance"], "Add at least one disclosure tag.");

  // Soft rules
  if (f.commission && !f.links && !f.discountCodes)
    add("no-attribution", "soft", ["commission"], "Commission is on but Links and Discount codes are both off, so there is no attribution path.");
  if (c.type === "affiliate" && f.paidOffer)
    add("affiliate-paid-offer", "soft", ["paidOffer"], "Affiliate campaigns have no flat fee. With a Paid offer on, consider relabeling this campaign as Hybrid.");
  if (f.gifting && !hasCatalog(c, ctx.platform))
    add("gifting-no-catalog", "soft", ["gifting"], "Needs setup: Gifting has no product catalog yet.", true);
  if (f.deliverables) {
    if (c.deliverables.items.length === 0)
      add("deliverables-empty", "soft", ["deliverables"], "Needs setup: add at least one deliverable.", true);
    const missing = c.deliverables.items.filter((d) => !d.deadline).length;
    if (missing)
      add("deliverable-deadline", "soft", ["deliverables"], `Needs a deadline (${missing} deliverable${missing > 1 ? "s" : ""}).`);
  }
  if (f.contentRights && c.contentRights.usage !== "organic" && c.contentRights.licence === "none")
    add("rights-contradiction", "soft", ["contentRights"], "Usage includes paid ads but the licence is None. Pick Limited or Full buyout.");
  if (f.discountCodes && c.discountCodes.creation !== "manual" && !ctx.platform.connected)
    add("discount-no-path", "soft", ["discountCodes"], "No way to create codes: connect a platform or choose manual entry at creator approval.");

  return out;
}

export const hardErrors = (issues: Issue[]) => issues.filter((i) => i.severity === "hard");

const owns = (step: StepId, i: Issue) => i.owners.some((o) => stepOwners(step).includes(o));

export function stepStatus(c: Campaign, step: StepId, issues: Issue[], platform: Platform): StepStatus {
  if (step === "review") {
    if (hardErrors(issues).length) return "needs_setup";
    return issues.length ? "warning" : "complete";
  }
  if (step === "platform") {
    if (platform.connected) return "complete";
    return c.features.commission ? "needs_setup" : "warning";
  }
  const feats = STEP_FEATURES[step];
  if (feats.length && !feats.some((f) => c.features[f])) return "off";
  const mine = issues.filter((i) => owns(step, i));
  if (mine.some((i) => i.blocksNext)) return "needs_setup";
  return mine.length ? "warning" : "complete";
}

/** Optional steps can always be skipped. Others need every blocking issue resolved. */
export function canAdvance(c: Campaign, step: StepId, issues: Issue[], platform: Platform): boolean {
  if (isOptionalStep(c, step) && step !== "basics") return true;
  if (step === "platform") return platform.connected || !c.features.commission;
  return !issues.some((i) => i.blocksNext && owns(step, i));
}
