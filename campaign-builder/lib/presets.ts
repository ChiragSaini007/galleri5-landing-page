import type { Campaign, CampaignType, FeatureId } from "./types";
import { FEATURE_IDS } from "./types";
import { FEATURE_LABELS } from "./copy";

export type Flag = "on" | "opt" | "off";

/** Section 2.3. ON = enabled, OPT = off by default but suggested, OFF = disabled. */
export const PRESET_FLAGS: Record<CampaignType, Record<FeatureId, Flag>> = {
  seeding: {
    gifting: "on", paidOffer: "off", commission: "off", links: "opt", discountCodes: "opt",
    deliverables: "off", contentRights: "opt", compliance: "on", contract: "off", negotiation: "off",
    recruitment: "on", eligibility: "opt", creativeBrief: "on",
  },
  ugc: {
    gifting: "opt", paidOffer: "on", commission: "off", links: "off", discountCodes: "off",
    deliverables: "on", contentRights: "on", compliance: "on", contract: "on", negotiation: "on",
    recruitment: "on", eligibility: "opt", creativeBrief: "on",
  },
  paid_partnership: {
    gifting: "opt", paidOffer: "on", commission: "off", links: "opt", discountCodes: "opt",
    deliverables: "on", contentRights: "on", compliance: "on", contract: "on", negotiation: "on",
    recruitment: "on", eligibility: "on", creativeBrief: "on",
  },
  affiliate: {
    gifting: "opt", paidOffer: "off", commission: "on", links: "on", discountCodes: "on",
    deliverables: "opt", contentRights: "opt", compliance: "on", contract: "off", negotiation: "opt",
    recruitment: "on", eligibility: "on", creativeBrief: "on",
  },
  hybrid: {
    gifting: "opt", paidOffer: "on", commission: "on", links: "on", discountCodes: "on",
    deliverables: "on", contentRights: "on", compliance: "on", contract: "on", negotiation: "on",
    recruitment: "on", eligibility: "on", creativeBrief: "on",
  },
};

const PAID_SPECS = "Aspect ratio 9:16, 15-30 seconds, hook in the first 3 seconds, no watermark";

const SEEDING_FIELDS = {
  "gifting.giftType": "products",
  "gifting.productsPerCreator": 1,
  "gifting.recurring": false,
  "compliance.tags": "#gifted",
  "compliance.placement": "caption",
  "recruitment.items": [
    { id: "r-1", name: "Micro-creators", audience: "1k to 20k followers", pacePerDay: 10, status: "Draft" },
  ],
  "creativeBrief.html": "<p><b>Show:</b> the product in real use.</p><p><b>Avoid:</b> competitor products, medical claims.</p>",
};

const UGC_FIELDS = {
  "contentRights.usage": "paid",
  "contentRights.licence": "limited",
  "contentRights.duration": { mode: "period", n: 12, unit: "months" },
  "contentRights.channels": ["your site", "your ad accounts"],
  "contentRights.territory": "",
  "contract.exclusivity": "none",
  "deliverables.items": [{ id: "d-1", type: "raw_file", quantity: 3, deadline: "" }],
  "deliverables.postRequirementsText": PAID_SPECS,
  "deliverables.postRequirementsCheck": "brand",
  "eligibility.minFollowers": null,
  "eligibility.maxFollowers": null,
  "eligibility.minEngagement": null,
  "eligibility.profile": "Portfolio of UGC-style product videos",
  "recruitment.items": [
    { id: "r-1", name: "UGC creators", audience: "Portfolio and skill, any follower count", pacePerDay: 10, status: "Draft" },
  ],
  "creativeBrief.html": "<p>Describe the scenes, hook and key claims you want in the raw files.</p>",
};

const PAID_FIELDS = {
  "contentRights.usage": "organic",
  "contentRights.licence": "limited",
  "contentRights.duration": { mode: "period", n: 6, unit: "months" },
  "compliance.tags": "#ad",
  "compliance.placement": "caption",
  "contract.exclusivity": "category",
  "deliverables.items": [{ id: "d-1", type: "ig_reel", quantity: 1, deadline: "" }],
  "deliverables.postRequirementsText": "Product visible in the first 5 seconds. Brand @handle tagged.",
  "deliverables.postRequirementsCheck": "brand",
  "eligibility.minFollowers": 10000,
  "eligibility.maxFollowers": 100000,
  "eligibility.minEngagement": 2,
  "eligibility.minAge": 18,
  "recruitment.items": [
    { id: "r-1", name: "Lifestyle creators", audience: "10k to 100k followers", pacePerDay: 5, status: "Draft" },
  ],
  "creativeBrief.html": "<p>Share the story, key messages and do's and don'ts for the post.</p>",
};

const AFFILIATE_FIELDS = {
  "commission.kind": "percent",
  "commission.rate": 10,
  "commission.payoutHoldDays": 60,
  "links.deepLinks": true,
  "links.attributionWindowDays": 90,
  "links.utm.medium": "affiliate",
  // Empty means "use the campaign slug" so the default follows the slug.
  "links.utm.campaign": "",
  "discountCodes.percentOff": 10,
  "discountCodes.stacking": false,
  "discountCodes.creation": "platform",
  "compliance.tags": "#ad",
  "compliance.placement": "caption",
  "eligibility.profile": "Commerce-native creators with purchase-intent audiences",
  "recruitment.items": [
    { id: "r-1", name: "Commerce creators", audience: "Purchase-intent audiences", pacePerDay: 10, status: "Draft" },
  ],
  "creativeBrief.html": "<p>Explain the offer, the code and where to place the link.</p>",
};

/** Section 2.4. Hybrid = Paid Partnership defaults + Affiliate defaults. */
const FIELDS: Record<CampaignType, Record<string, unknown>> = {
  seeding: SEEDING_FIELDS,
  ugc: UGC_FIELDS,
  paid_partnership: PAID_FIELDS,
  affiliate: AFFILIATE_FIELDS,
  hybrid: { ...PAID_FIELDS, ...AFFILIATE_FIELDS, "recruitment.items": PAID_FIELDS["recruitment.items"] },
};

const CREATOR_POSTS: Record<CampaignType, boolean> = {
  seeding: true, ugc: false, paid_partnership: true, affiliate: true, hybrid: true,
};

/** Flat map of every path a preset governs. */
export function presetTarget(type: CampaignType): Record<string, unknown> {
  const t: Record<string, unknown> = { creatorPostsPublicly: CREATOR_POSTS[type] };
  for (const f of FEATURE_IDS) t[`features.${f}`] = PRESET_FLAGS[type][f] === "on";
  return { ...t, ...FIELDS[type] };
}

export const suggestedFeatures = (type: CampaignType): FeatureId[] =>
  FEATURE_IDS.filter((f) => PRESET_FLAGS[type][f] === "opt");

export function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o == null ? o : (o as Record<string, unknown>)[k]), obj);
}

export function setPath<T>(obj: T, path: string, value: unknown): T {
  const [head, ...rest] = path.split(".");
  const rec = obj as Record<string, unknown>;
  return {
    ...rec,
    [head]: rest.length ? setPath(rec[head], rest.join("."), value) : value,
  } as T;
}

export const deepEqual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

const PATH_LABELS: Record<string, string> = {
  creatorPostsPublicly: "Creator posts publicly",
  "gifting.giftType": "Gift type",
  "gifting.productsPerCreator": "Products per creator",
  "gifting.recurring": "Recurring gifts",
  "compliance.tags": "Disclosure tags",
  "compliance.placement": "Where disclosure appears",
  "contentRights.usage": "Content usage",
  "contentRights.licence": "Licence",
  "contentRights.duration": "Licence duration",
  "contentRights.channels": "Channels",
  "contentRights.territory": "Territory",
  "contract.exclusivity": "Exclusivity",
  "deliverables.items": "Deliverables",
  "deliverables.postRequirementsText": "Post requirements",
  "deliverables.postRequirementsCheck": "Who checks post requirements",
  "eligibility.minFollowers": "Minimum followers",
  "eligibility.maxFollowers": "Maximum followers",
  "eligibility.minEngagement": "Minimum engagement %",
  "eligibility.minAge": "Minimum age",
  "eligibility.profile": "Social profile requirement",
  "recruitment.items": "Recruitments",
  "creativeBrief.html": "Creative brief",
  "commission.kind": "Commission type",
  "commission.rate": "Commission rate",
  "commission.payoutHoldDays": "Payout hold (days)",
  "links.deepLinks": "Deep links",
  "links.attributionWindowDays": "Attribution window (days)",
  "links.utm.medium": "utm_medium",
  "links.utm.campaign": "utm_campaign",
  "discountCodes.percentOff": "Discount %",
  "discountCodes.stacking": "Allow stacking",
  "discountCodes.creation": "Code creation",
};

export const pathLabel = (path: string) =>
  path.startsWith("features.")
    ? `Feature: ${FEATURE_LABELS[path.slice(9) as FeatureId]}`
    : (PATH_LABELS[path] ?? path);

export interface DiffEntry {
  path: string;
  label: string;
  from: unknown;
  to: unknown;
  /** The user changed this field by hand since the last preset. */
  edited: boolean;
}

/** What selecting `type` would change on `c`. Fields already equal to the preset are omitted. */
export function diffPreset(c: Campaign, type: CampaignType): DiffEntry[] {
  return Object.entries(presetTarget(type))
    .filter(([path, to]) => !deepEqual(getPath(c, path), to))
    .map(([path, to]) => ({
      path,
      label: pathLabel(path),
      from: getPath(c, path),
      to,
      edited: c.edited.includes(path),
    }));
}

/** Entries kept by default: anything the user edited is preserved. */
export const defaultSelection = (diff: DiffEntry[]) => diff.filter((d) => !d.edited).map((d) => d.path);

/**
 * Apply a preset. Only `selected` paths are written (default: all). Applied values are not
 * marked as edited, so a later switch may replace them again.
 */
export function applyPreset(c: Campaign, type: CampaignType, selected?: string[]): Campaign {
  const target = presetTarget(type);
  const paths = selected ?? Object.keys(target);
  let next: Campaign = { ...c, type };
  for (const p of paths) if (p in target) next = setPath(next, p, structuredClone(target[p]));
  return next;
}

/** Fresh, untouched form: nothing the user would lose by applying directly. */
export const hasEdits = (c: Campaign) => c.edited.length > 0;
