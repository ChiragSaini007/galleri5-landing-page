import type { BrandSettings, Campaign, Platform } from "./types";
import { applyPreset } from "./presets";
import { blankCampaign, setFeature } from "./campaign";
import { issueLinks } from "./links";

export const MOCK_BRAND: BrandSettings = { name: "Lumen Skincare", region: "IN", currency: "INR" };
export const MOCK_PLATFORM: Platform = { connected: false, kind: "shopify" };
export const MOCK_CREATORS = [
  { id: "cr_aanya", token: "aanya9" },
  { id: "cr_kabir", token: "kabir2" },
];
export const MOCK_CATALOG = ["Hydra Serum 30ml", "Glow Moisturiser 50g", "SPF 50 Sunscreen"];
export const FAKE_CREATORS_PREVIEW = MOCK_CREATORS[0];

function launched(c: Campaign): Campaign {
  return { ...c, launched: true, issuedLinks: issueLinks(c, MOCK_CREATORS) };
}

/** Seed campaigns, including one legacy "Custom" campaign with no type. */
export function seedCampaigns(): Campaign[] {
  const base = (id: string, name: string, slug: string) => ({ ...blankCampaign(MOCK_BRAND, id), name, slug });

  const seeding = launched({
    ...applyPreset(base("c-1", "Diwali Glow Seeding", "diwali-glow-seeding"), "seeding"),
    startDate: "2026-10-01",
    gifting: { giftType: "products", productsPerCreator: 1, catalog: { source: "manual", items: ["Glow Moisturiser 50g"] }, recurring: false },
  });
  const affiliate = launched({
    ...applyPreset(base("c-2", "Winter Skincare Affiliate", "winter-skincare"), "affiliate"),
    startDate: "2026-11-01",
  });
  let custom = base("c-3", "Brand Ambassadors", "brand-ambassadors");
  for (const f of ["paidOffer", "deliverables", "compliance", "contract", "creativeBrief", "recruitment"] as const)
    custom = setFeature(custom, f, true);
  custom = { ...custom, edited: [], compliance: { ...custom.compliance, tags: "#ad" } };
  return [seeding, affiliate, launched(custom)];
}
