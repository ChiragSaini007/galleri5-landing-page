import { describe, expect, it } from "vitest";
import { CAMPAIGN_TYPES, FEATURE_IDS } from "@/lib/types";
import type { CampaignType, FeatureId } from "@/lib/types";
import { PRESET_FLAGS, suggestedFeatures } from "@/lib/presets";
import { CAMPAIGN_TYPE_COPY, featureFromLabel, HELPER_ROWS, TYPE_ORDER } from "@/lib/copy";
import { withType } from "./helpers";

const on = (t: CampaignType) => FEATURE_IDS.filter((f) => withType(t).features[f]);
const expectedOn = (t: CampaignType) => FEATURE_IDS.filter((f) => PRESET_FLAGS[t][f] === "on");

describe("preset flags (section 2.3)", () => {
  const table: Record<CampaignType, FeatureId[]> = {
    seeding: ["gifting", "compliance", "recruitment", "creativeBrief"],
    ugc: ["paidOffer", "deliverables", "contentRights", "compliance", "contract", "negotiation", "recruitment", "creativeBrief"],
    paid_partnership: ["paidOffer", "deliverables", "contentRights", "compliance", "contract", "negotiation", "recruitment", "eligibility", "creativeBrief"],
    affiliate: ["commission", "links", "discountCodes", "compliance", "recruitment", "eligibility", "creativeBrief"],
    hybrid: ["paidOffer", "commission", "links", "discountCodes", "deliverables", "contentRights", "compliance", "contract", "negotiation", "recruitment", "eligibility", "creativeBrief"],
  };
  for (const t of CAMPAIGN_TYPES) {
    it(`${t}: applies exactly the ON features`, () => {
      expect([...on(t)].sort()).toEqual([...table[t]].sort());
    });
  }
  it("OPT features are off but suggested", () => {
    expect(suggestedFeatures("seeding")).toEqual(["links", "discountCodes", "contentRights", "eligibility"]);
    expect(withType("seeding").features.links).toBe(false);
  });
  it("seeding keeps Deliverables off", () => expect(withType("seeding").features.deliverables).toBe(false));
});

describe("field defaults (section 2.4)", () => {
  it("seeding", () => {
    const c = withType("seeding");
    expect(c.gifting).toMatchObject({ giftType: "products", productsPerCreator: 1, recurring: false });
    expect(c.compliance.tags).toBe("#gifted");
  });
  it("ugc", () => {
    const c = withType("ugc");
    expect(c.creatorPostsPublicly).toBe(false);
    expect(c.contentRights).toMatchObject({ usage: "paid", licence: "limited", duration: { mode: "period", n: 12, unit: "months" }, channels: ["your site", "your ad accounts"], territory: "" });
    expect(c.contract.exclusivity).toBe("none");
    expect(c.deliverables.items[0].type).toBe("raw_file");
    expect(c.eligibility.minFollowers).toBeNull();
  });
  it("paid partnership", () => {
    const c = withType("paid_partnership");
    expect(c.creatorPostsPublicly).toBe(true);
    expect(c.contentRights).toMatchObject({ usage: "organic", licence: "limited" });
    expect(c.compliance).toMatchObject({ tags: "#ad", placement: "caption" });
    expect(c.contract.exclusivity).toBe("category");
    expect(c.deliverables.items[0].type).toBe("ig_reel");
    expect(c.eligibility.minFollowers).not.toBeNull();
  });
  it("affiliate", () => {
    const c = withType("affiliate");
    expect(c.commission).toMatchObject({ kind: "percent", payoutHoldDays: 60 });
    expect(c.links).toMatchObject({ deepLinks: true, attributionWindowDays: 90 });
    expect(c.links.utm.medium).toBe("affiliate");
    expect(c.links.utm.campaign).toBe(""); // empty = follow the slug
    expect(c.discountCodes.stacking).toBe(false);
    expect(c.compliance.tags).toBe("#ad");
  });
  it("hybrid = paid partnership + affiliate defaults", () => {
    const h = withType("hybrid");
    const p = withType("paid_partnership");
    const a = withType("affiliate");
    expect(h.deliverables.items).toEqual(p.deliverables.items);
    expect(h.contract.exclusivity).toBe(p.contract.exclusivity);
    expect(h.contentRights.usage).toBe("organic");
    expect(h.commission).toEqual(a.commission);
    expect(h.links).toEqual(a.links);
    expect(h.creatorPostsPublicly).toBe(true);
  });
});

describe("CAMPAIGN_TYPE_COPY", () => {
  for (const t of CAMPAIGN_TYPES) {
    it(`${t}: complete entry`, () => {
      const k = CAMPAIGN_TYPE_COPY[t];
      for (const key of ["name", "tagline", "whatItIs", "youPay", "creatorPosts", "youGet", "risk", "bestFor", "reminder"] as const)
        expect(k[key].length, key).toBeGreaterThan(1);
      expect(k.turnsOn.length).toBeGreaterThan(0);
      expect(k.afterApproval.length).toBeGreaterThan(0);
    });
    it(`${t}: "Turns on" matches the preset table`, () => {
      const k = CAMPAIGN_TYPE_COPY[t];
      const listed = k.turnsOn.map((l) => ({ f: featureFromLabel(l), optional: /\(optional\)/.test(l) }));
      expect(listed.every((l) => l.f), "every label maps to a feature").toBe(true);
      const required = listed.filter((l) => !l.optional).map((l) => l.f!);
      // UGC lists Compliance as conditional ("only if creators post"); it is ON* in the table.
      expect([...required].sort()).toEqual([...expectedOn(t)].sort());
      for (const l of listed.filter((x) => x.optional)) expect(PRESET_FLAGS[t][l.f!]).toBe("opt");
      for (const l of listed) expect(PRESET_FLAGS[t][l.f!]).not.toBe("off");
    });
  }
  it("affiliate and hybrid say they need a platform; the other three do not", () => {
    expect(CAMPAIGN_TYPE_COPY.affiliate.needs).toMatch(/platform/i);
    expect(CAMPAIGN_TYPE_COPY.hybrid.needs).toMatch(/platform/i);
    for (const t of ["seeding", "ugc", "paid_partnership"] as const) expect(CAMPAIGN_TYPE_COPY[t].needs).toBeUndefined();
  });
  it("helper rows cover all five types in order", () => {
    expect(HELPER_ROWS.map((r) => r.type)).toEqual(TYPE_ORDER);
  });
});
