export const CAMPAIGN_TYPES = ["seeding", "ugc", "paid_partnership", "affiliate", "hybrid"] as const;
export type CampaignType = (typeof CAMPAIGN_TYPES)[number];
/** Campaigns created before types existed are "custom": no preset, behaviour unchanged. */
export type TypeOrCustom = CampaignType | "custom";

export const FEATURE_IDS = [
  "gifting",
  "paidOffer",
  "commission",
  "links",
  "discountCodes",
  "deliverables",
  "contentRights",
  "compliance",
  "contract",
  "negotiation",
  "recruitment",
  "eligibility",
  "creativeBrief",
] as const;
export type FeatureId = (typeof FEATURE_IDS)[number];

export type Currency = "INR" | "USD" | "EUR" | "GBP" | "AED";
export type Region = "IN" | "US" | "UK" | "AE";

export type DeliverableType = "raw_file" | "ig_reel" | "ig_story" | "ig_post" | "yt_video" | "tiktok_video";
export interface Deliverable {
  id: string;
  type: DeliverableType;
  quantity: number;
  deadline: string;
}

export interface RecruitmentItem {
  id: string;
  name: string;
  audience: string;
  pacePerDay: number;
  status: "Draft" | "Running" | "Paused";
}

export interface IssuedLink {
  creatorId: string;
  url: string;
}

export interface Duration {
  mode: "period" | "forever";
  n: number;
  unit: "days" | "months" | "years";
}

export interface Campaign {
  id: string;
  // Basics
  name: string;
  slug: string;
  /** true once the user typed a slug by hand; stops auto-regeneration from the name */
  slugEdited: boolean;
  type: TypeOrCustom;
  productRef: string;
  startDate: string;
  endDate: string;
  currency: Currency;
  notes: string;
  creatorPostsPublicly: boolean;
  /** Feature flags are the source of truth; `type` is only stored for reporting and UI suggestions. */
  features: Record<FeatureId, boolean>;
  gifting: {
    giftType: "products" | "store_credit";
    productsPerCreator: number;
    catalog: { source: "shopify" | "custom_api" | "manual" | null; items: string[] };
    recurring: boolean;
  };
  paidOffer: { anchor: number | null };
  commission: { kind: "percent" | "fixed"; rate: number; payoutHoldDays: number };
  links: {
    deepLinks: boolean;
    attributionWindowDays: number;
    utm: { source: string; medium: string; campaign: string; term: string; content: string };
    customParams: { id: string; key: string; value: string }[];
  };
  discountCodes: { percentOff: number; stacking: boolean; creation: "platform" | "manual" | null };
  deliverables: {
    items: Deliverable[];
    creatorChoice: boolean;
    hashtags: string;
    postRequirementsText: string;
    postRequirementsCheck: "brand" | "ai";
  };
  contentRights: {
    usage: "organic" | "paid" | "both";
    licence: "none" | "limited" | "full_buyout";
    duration: Duration;
    channels: string[];
    territory: string;
    whitelisting: boolean;
    adSpendCap: number | null;
  };
  compliance: { tags: string; placement: "caption" | "on_screen" | "both"; other: string };
  contract: { killFee: number | null; exclusivity: "none" | "category" | "full" };
  recruitment: { items: RecruitmentItem[] };
  eligibility: {
    minAge: number | null;
    location: string;
    minFollowers: number | null;
    maxFollowers: number | null;
    minEngagement: number | null;
    profile: string;
  };
  creativeBrief: { html: string };
  // Lifecycle
  launched: boolean;
  issuedLinks: IssuedLink[];
  /** Preset-governed paths the user changed by hand. Type switches keep these by default. */
  edited: string[];
}

export interface Platform {
  connected: boolean;
  kind: "shopify" | "custom";
}

export interface BrandSettings {
  name: string;
  region: Region;
  currency: Currency;
}

export type StepId =
  | "basics"
  | "platform"
  | "gifting"
  | "offer"
  | "commission"
  | "deliverables"
  | "rights"
  | "compliance"
  | "contract"
  | "attribution"
  | "discounts"
  | "tracking"
  | "negotiation"
  | "eligibility"
  | "brief"
  | "audience"
  | "recruitment"
  | "review";

export type Severity = "hard" | "soft";
export type Owner = FeatureId | "basics" | "platform";
export interface Issue {
  id: string;
  severity: Severity;
  /** In a step, a blocking issue keeps "Next" locked. Every hard issue blocks. */
  blocksNext: boolean;
  owners: Owner[];
  message: string;
}
export type StepStatus = "complete" | "needs_setup" | "warning" | "off";
