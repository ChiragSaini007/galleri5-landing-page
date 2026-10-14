import type { BrandSettings, Campaign, FeatureId } from "./types";
import { FEATURE_IDS } from "./types";
import { defaultChannels } from "./channels";
import { setPath, getPath } from "./presets";
import { uniqueSlug } from "./slug";

export function blankCampaign(brand: BrandSettings, id = "c-new"): Campaign {
  return {
    id,
    name: "",
    slug: "",
    slugEdited: false,
    type: "custom",
    productRef: "",
    startDate: "",
    endDate: "",
    currency: brand.currency,
    notes: "",
    creatorPostsPublicly: true,
    features: Object.fromEntries(FEATURE_IDS.map((f) => [f, false])) as Record<FeatureId, boolean>,
    gifting: { giftType: "products", productsPerCreator: 1, catalog: { source: null, items: [] }, recurring: false },
    paidOffer: { anchor: null },
    commission: { kind: "percent", rate: 10, payoutHoldDays: 60 },
    links: {
      deepLinks: false,
      attributionWindowDays: 90,
      utm: { source: "", medium: "affiliate", campaign: "", term: "", content: "" },
      customParams: [],
    },
    discountCodes: { percentOff: 10, stacking: false, creation: "platform" },
    deliverables: { items: [], creatorChoice: false, hashtags: "", postRequirementsText: "", postRequirementsCheck: "brand" },
    contentRights: {
      usage: "organic",
      licence: "limited",
      duration: { mode: "period", n: 6, unit: "months" },
      channels: defaultChannels(brand.region),
      territory: "",
      whitelisting: false,
      adSpendCap: null,
    },
    compliance: { tags: "", placement: "caption", other: "" },
    contract: { killFee: null, exclusivity: "none" },
    recruitment: { items: [] },
    eligibility: { minAge: null, location: "", minFollowers: null, maxFollowers: null, minEngagement: null, profile: "" },
    creativeBrief: { html: "" },
    launched: false,
    issuedLinks: [],
    edited: [],
  };
}

/** Every form edit goes through here. Edited paths are remembered so type switches keep them. */
export function updateField(c: Campaign, path: string, value: unknown): Campaign {
  if (getPath(c, path) === value) return c;
  const next = setPath(c, path, value);
  return next.edited.includes(path) ? next : { ...next, edited: [...next.edited, path] };
}

export const setFeature = (c: Campaign, f: FeatureId, on: boolean) => updateField(c, `features.${f}`, on);

/**
 * Name edits regenerate the slug only while the campaign is unlaunched and the slug is
 * untouched. After launch, renaming changes the display name only.
 */
export function setName(c: Campaign, name: string, takenSlugs: string[]): Campaign {
  const next = { ...c, name };
  if (c.launched || c.slugEdited) return next;
  return { ...next, slug: uniqueSlug(name, takenSlugs) };
}

export function setSlug(c: Campaign, slug: string): Campaign {
  return c.launched ? c : { ...c, slug, slugEdited: true };
}

/** Turn on the features Paid offer depends on (Deliverables, Compliance, Contract). */
export function enablePaidOfferDeps(c: Campaign): Campaign {
  let next = c;
  for (const f of ["deliverables", "compliance", "contract"] as FeatureId[]) {
    if (!next.features[f]) next = setFeature(next, f, true);
  }
  return next;
}
