import type { CampaignType, FeatureId, StepId } from "./types";

export const TYPE_ORDER: CampaignType[] = ["seeding", "ugc", "paid_partnership", "affiliate", "hybrid"];

export interface TypeCopy {
  name: string;
  tagline: string;
  whatItIs: string;
  youPay: string;
  creatorPosts: string;
  youGet: string;
  risk: string;
  bestFor: string;
  needs?: string;
  /** Display labels. "(optional)" marks OPT features. Must agree with PRESET_FLAGS (tested). */
  turnsOn: string[];
  /** One-line reminder shown in each step header. */
  reminder: string;
  /** What happens after approval, in order. */
  afterApproval: string[];
}

export const CAMPAIGN_TYPE_COPY: Record<CampaignType, TypeCopy> = {
  seeding: {
    name: "Seeding",
    tagline: "Send the product. See who posts.",
    whatItIs:
      "You send free product to creators. There's no fee, no contract and no guaranteed post. Creators may post or may not, and you have no control over it.",
    youPay: "Product cost + shipping only",
    creatorPosts: "Maybe",
    youGet: "Organic buzz, if the product is good",
    risk: "No guaranteed output",
    bestFor:
      "New launches, small budgets, unknown creators, or warming up micro-creators before inviting them into a paid program",
    turnsOn: ["Gifting", "Compliance", "Creative brief", "Recruitment"],
    reminder: "Seeding: you send product, there's no fee and no guaranteed post",
    afterApproval: ["Gift ships to the creator", "No deliverables queue", "No payout"],
  },
  ugc: {
    name: "UGC (User Generated Content)",
    tagline: "Pay for the content, not the audience.",
    whatItIs:
      "You pay creators to make content, but they don't post it. They hand you the raw files, and you use them in your own ads, website or app. Follower count doesn't matter, because you're buying creative skill, not reach.",
    youPay: "A fee per creator, usually lower than a paid partnership because there's no audience premium",
    creatorPosts: "No",
    youGet: "Raw files you own (within your content rights)",
    risk: "Low. You approve files before paying.",
    bestFor: "Ad creative, website and app content",
    turnsOn: [
      "Paid offer",
      "Deliverables (raw files)",
      "Content rights",
      "Contract",
      "Negotiation",
      "Creative brief",
      "Recruitment",
      "Compliance (only if creators post)",
      "Gifting (optional)",
    ],
    reminder: "UGC: creators hand over raw files and don't post",
    afterApproval: [
      "Creator accepts",
      "Contract is signed",
      "Creator submits files",
      "You approve the files",
      "Fee is paid",
      "Licence starts at approval",
    ],
  },
  paid_partnership: {
    name: "Paid Partnership",
    tagline: "Guaranteed posts on the creator's own channel.",
    whatItIs:
      "You pay a flat fee and the creator posts publicly. You're buying both the creative work and access to their audience. Deliverables are specific (for example 1 Reel + 3 Stories within 7 days) and you approve content before it goes live. Content is organic-use only unless you pay more for ad rights.",
    youPay: "A flat fee tied to follower count and engagement",
    creatorPosts: "Yes",
    youGet: "Guaranteed content plus reach",
    risk: "You pay whether or not it drives sales",
    bestFor: "Brand awareness and campaigns where you need reach and certainty, with a budget",
    turnsOn: [
      "Paid offer",
      "Deliverables",
      "Content rights",
      "Compliance",
      "Contract",
      "Negotiation",
      "Eligibility",
      "Creative brief",
      "Recruitment",
    ],
    reminder: "Paid Partnership: flat fee, the creator posts publicly and you approve content first",
    afterApproval: [
      "Creator accepts",
      "Draft is submitted",
      "You approve the draft",
      "Creator posts",
      "Disclosure is checked",
      "Fee is paid",
    ],
  },
  affiliate: {
    name: "Affiliate",
    tagline: "Creators earn only when they sell.",
    whatItIs:
      "There's no flat fee. Each creator gets a unique link or discount code and earns a commission on every sale it drives. The risk moves to the creator, and your cost per sale stays tied to real revenue. Top creators with strong engagement often won't accept pure affiliate deals.",
    youPay: "A commission on verified sales, released after the payout hold (default 60 days)",
    creatorPosts: "Yes",
    youGet: "Sales you can attribute",
    risk: "Creators may not participate, and output isn't guaranteed",
    bestFor: "Performance-first brands with good conversion rates and commerce-native creators",
    needs: "A connected store platform (Shopify or Custom) to verify sales",
    turnsOn: ["Commission", "Links", "Discount codes", "Compliance", "Eligibility", "Creative brief", "Recruitment"],
    reminder: "Affiliate: no fee, creators earn commission on tracked sales",
    afterApproval: [
      "Link and code are issued",
      "Sales are tracked",
      "Payout hold runs",
      "Commission is paid",
    ],
  },
  hybrid: {
    name: "Hybrid",
    tagline: "A guaranteed fee, plus commission on results.",
    whatItIs:
      "A combination of the types above, and the most common structure in mature programs. Creators get a base fee, so you get guaranteed content. They also earn commission, so they're motivated to drive sales. A product gift can add a creative hook. It costs more in total, but gives you the best ROI data.",
    youPay:
      "Flat fee (on deliverable approval) + commission (after the payout hold). These are two separate payout clocks.",
    creatorPosts: "Yes",
    youGet: "Guaranteed posts and attributable sales",
    risk: "Highest cost. The fee is committed even if sales are low.",
    bestFor: "Mid-to-large programs where you want both output and revenue accountability",
    needs: "A connected store platform, because Commission is on",
    turnsOn: [
      "Paid offer",
      "Commission",
      "Deliverables",
      "Content rights",
      "Compliance",
      "Contract",
      "Negotiation",
      "Links",
      "Discount codes",
      "Eligibility",
      "Creative brief",
      "Recruitment",
      "Gifting (optional)",
    ],
    reminder: "Hybrid: a flat fee plus commission, on two separate payout clocks",
    afterApproval: [
      "The paid-partnership lifecycle runs: accept, draft, approve, post, disclosure check, fee paid",
      "In parallel, the affiliate lifecycle runs: link and code issued, sales tracked, payout hold, commission paid",
    ],
  },
};

export const CUSTOM_COPY = {
  name: "Custom",
  tagline: "Custom: you chose your own features",
  whatItIs:
    "No preset is applied. You chose your own features, and everything behaves exactly as you configure it.",
};

/** "Which should I pick?" helper rows. */
export const HELPER_ROWS: { situation: string; type: CampaignType }[] = [
  { situation: "New product launch, small budget, unknown creators", type: "seeding" },
  { situation: "Need content for your own ads, don't care about their audience", type: "ugc" },
  { situation: "Need reach and guaranteed posts, have budget", type: "paid_partnership" },
  { situation: "Performance-first, good conversion rate, commerce-native creators", type: "affiliate" },
  { situation: "Mid-to-large program, want output and revenue accountability", type: "hybrid" },
];

export const FEATURE_LABELS: Record<FeatureId, string> = {
  gifting: "Gifting",
  paidOffer: "Paid offer",
  commission: "Commission",
  links: "Links",
  discountCodes: "Discount codes",
  deliverables: "Deliverables",
  contentRights: "Content rights",
  compliance: "Compliance",
  contract: "Contract",
  negotiation: "Negotiation",
  recruitment: "Recruitment",
  eligibility: "Eligibility",
  creativeBrief: "Creative brief",
};

/** Maps display labels used in `turnsOn` back to feature ids (labels may carry a parenthetical). */
export function featureFromLabel(label: string): FeatureId | undefined {
  const base = label.replace(/\s*\(.*\)\s*$/, "").trim();
  return (Object.keys(FEATURE_LABELS) as FeatureId[]).find((f) => FEATURE_LABELS[f] === base);
}

export const STEP_TITLES: Record<StepId, string> = {
  basics: "Basics",
  platform: "Platform",
  gifting: "Gift",
  offer: "Offer",
  commission: "Commission",
  deliverables: "Deliverables",
  rights: "Content rights",
  compliance: "Compliance",
  contract: "Contract",
  attribution: "Attribution",
  discounts: "Discount codes",
  tracking: "Tracking",
  negotiation: "Negotiation",
  eligibility: "Eligibility",
  brief: "Creative brief",
  audience: "Audience",
  recruitment: "Recruitment",
  review: "Review",
};

/** Plain-language definitions shown by the "i" popover next to jargon. */
export const GLOSSARY = {
  payoutHold: { term: "Payout hold", text: "How long commission is held before it is paid, so refunds and returns can be netted off first." },
  attributionWindow: { term: "Attribution window", text: "How many days after a click a sale still counts toward the creator's commission." },
  licence: { term: "Licence", text: "What you are allowed to do with the creator's content: nothing, use for a limited time, or own it outright (full buyout)." },
  whitelisting: { term: "Whitelisting", text: "Running paid ads from the creator's own handle, with their permission, so the ad looks like their post." },
  exclusivity: { term: "Exclusivity", text: "Whether the creator may promote competing brands, and for how long, while working with you." },
} as const;
export type GlossaryKey = keyof typeof GLOSSARY;
