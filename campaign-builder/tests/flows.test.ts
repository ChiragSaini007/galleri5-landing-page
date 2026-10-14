import { describe, expect, it } from "vitest";
import { FLOW_BY_TYPE, hasPlatformGate, needsPlatformPrompt, resolveSteps } from "@/lib/flows";
import { setFeature, updateField } from "@/lib/campaign";
import { withType, fresh } from "./helpers";
import { CAMPAIGN_TYPES } from "@/lib/types";

describe("FLOW_BY_TYPE (section 3)", () => {
  it("seeding", () => expect(FLOW_BY_TYPE.seeding).toEqual(["basics", "gifting", "compliance", "brief", "audience", "tracking", "review"]));
  it("ugc", () => expect(FLOW_BY_TYPE.ugc).toEqual(["basics", "offer", "deliverables", "rights", "contract", "compliance", "brief", "audience", "gifting", "review"]));
  it("paid partnership", () => expect(FLOW_BY_TYPE.paid_partnership).toEqual(["basics", "offer", "deliverables", "rights", "compliance", "contract", "eligibility", "brief", "recruitment", "gifting", "tracking", "review"]));
  it("affiliate", () => expect(FLOW_BY_TYPE.affiliate).toEqual(["basics", "platform", "commission", "attribution", "discounts", "compliance", "eligibility", "brief", "recruitment", "deliverables", "gifting", "negotiation", "review"]));
  it("hybrid", () => expect(FLOW_BY_TYPE.hybrid).toEqual(["basics", "platform", "offer", "commission", "deliverables", "rights", "compliance", "contract", "tracking", "gifting", "eligibility", "brief", "recruitment", "review"]));
  it("every flow starts with Basics and ends with Review", () => {
    for (const t of [...CAMPAIGN_TYPES, "custom" as const]) {
      const f = FLOW_BY_TYPE[t];
      expect(f[0]).toBe("basics");
      expect(f.at(-1)).toBe("review");
    }
  });
  it("resolved steps equal the type flow for a fresh preset (UGC drops hidden Compliance)", () => {
    for (const t of CAMPAIGN_TYPES) {
      const expected = FLOW_BY_TYPE[t].filter((s) => !(t === "ugc" && s === "compliance"));
      expect(resolveSteps(withType(t))).toEqual(expected);
    }
  });
});

describe("platform gate", () => {
  it("only Affiliate and Hybrid have it by default", () => {
    expect(CAMPAIGN_TYPES.filter((t) => hasPlatformGate(withType(t)))).toEqual(["affiliate", "hybrid"]);
  });
  it("no platform prompt by default in Seeding, UGC, Paid Partnership", () => {
    for (const t of ["seeding", "ugc", "paid_partnership"] as const) expect(needsPlatformPrompt(withType(t))).toBe(false);
  });
  it("prompt appears when Links, Discount codes or Commission is enabled in another flow", () => {
    for (const f of ["links", "discountCodes", "commission"] as const)
      expect(needsPlatformPrompt(setFeature(withType("seeding"), f, true)), f).toBe(true);
  });
  it("enabling Commission elsewhere inserts the blocking gate before Commission", () => {
    const steps = resolveSteps(setFeature(withType("paid_partnership"), "commission", true));
    expect(steps).toContain("platform");
    expect(steps.indexOf("platform")).toBeLessThan(steps.indexOf("commission"));
  });
  it("enabling only Links does not add the gate step", () => {
    expect(hasPlatformGate(setFeature(withType("seeding"), "links", true))).toBe(false);
  });
});

describe("Add feature inserts steps in order", () => {
  it("Content rights lands after Deliverables in an Affiliate flow", () => {
    const s = resolveSteps(setFeature(withType("affiliate"), "contentRights", true));
    expect(s.indexOf("rights")).toBeGreaterThan(s.indexOf("commission"));
    expect(s.indexOf("rights")).toBeLessThan(s.indexOf("compliance"));
  });
  it("Paid offer in Affiliate inserts the Offer step after the platform gate", () => {
    const s = resolveSteps(setFeature(withType("affiliate"), "paidOffer", true));
    expect(s.indexOf("offer")).toBe(s.indexOf("platform") + 1);
  });
  it("Custom campaigns build their flow from enabled features", () => {
    let c = fresh();
    expect(resolveSteps(c)).toEqual(["basics", "review"]);
    c = setFeature(setFeature(c, "creativeBrief", true), "gifting", true);
    expect(resolveSteps(c)).toEqual(["basics", "gifting", "brief", "review"]);
  });
});

describe("UGC Compliance step follows creatorPostsPublicly", () => {
  it("appears and disappears", () => {
    const ugc = withType("ugc");
    expect(resolveSteps(ugc)).not.toContain("compliance");
    const posts = updateField(ugc, "creatorPostsPublicly", true);
    expect(resolveSteps(posts)).toContain("compliance");
    expect(resolveSteps(updateField(posts, "creatorPostsPublicly", false))).not.toContain("compliance");
  });
});
