import { describe, expect, it } from "vitest";
import { enablePaidOfferDeps, setFeature, updateField } from "@/lib/campaign";
import { canAdvance, hardErrors, PAID_OFFER_MESSAGE, stepStatus, validate } from "@/lib/validation";
import { connected, disconnected, fresh, issueIds, named, withType } from "./helpers";

describe("hard errors", () => {
  it("Paid offer without Deliverables, Compliance, Contract", () => {
    const c = setFeature(named(fresh()), "paidOffer", true);
    const i = validate(c, { platform: connected, takenSlugs: [] }).find((x) => x.id === "paid-offer-deps")!;
    expect(i.severity).toBe("hard");
    expect(i.message).toBe(PAID_OFFER_MESSAGE);
    expect(PAID_OFFER_MESSAGE).toBe("Paid offers require Deliverables, Compliance, Contract. Turn on these campaign features and configure their terms.");
  });
  it("is cleared by turning the three on", () => {
    const c = enablePaidOfferDeps(setFeature(named(fresh()), "paidOffer", true));
    expect(issueIds({ ...c, compliance: { ...c.compliance, tags: "#ad" } })).not.toContain("paid-offer-deps");
  });
  it("Commission without a connected platform", () => {
    expect(issueIds(withType("affiliate"), disconnected)).toContain("commission-no-platform");
    expect(issueIds(withType("affiliate"), connected)).not.toContain("commission-no-platform");
  });
  it("percentages outside 0-100", () => {
    const a = withType("affiliate");
    for (const bad of [-1, 101, NaN]) expect(issueIds(updateField(a, "commission.rate", bad))).toContain("percent-range");
    expect(issueIds(updateField(a, "commission.rate", 100))).not.toContain("percent-range");
    expect(issueIds(updateField(a, "commission.rate", 0))).not.toContain("percent-range");
    expect(issueIds(updateField(a, "discountCodes.percentOff", 150))).toContain("percent-range");
    expect(issueIds(updateField(a, "discountCodes.percentOff", -5))).toContain("percent-range");
  });
  it("payout hold below 30 days", () => {
    const a = withType("affiliate");
    expect(issueIds(updateField(a, "commission.payoutHoldDays", 29))).toContain("payout-hold");
    expect(issueIds(updateField(a, "commission.payoutHoldDays", 30))).not.toContain("payout-hold");
  });
  it("Compliance on with zero tags", () => {
    const p = withType("paid_partnership");
    expect(issueIds(updateField(p, "compliance.tags", " , "))).toContain("compliance-tags");
    expect(issueIds(p)).not.toContain("compliance-tags");
  });
  it("empty name and duplicate slug", () => {
    expect(issueIds(fresh())).toContain("name-slug");
    expect(issueIds(named(fresh()), connected, ["test-campaign"])).toContain("name-slug");
    expect(issueIds(named(fresh()), connected, ["other"])).not.toContain("name-slug");
  });
  it("a clean preset has no hard errors", () => {
    expect(hardErrors(validate(withType("seeding"), { platform: connected, takenSlugs: [] }))).toHaveLength(0);
    expect(hardErrors(validate(withType("hybrid"), { platform: connected, takenSlugs: [] }))).toHaveLength(0);
    expect(hardErrors(validate(withType("hybrid"), { platform: disconnected, takenSlugs: [] })).map((i) => i.id)).toEqual(["commission-no-platform"]);
  });
  it("UGC with creators not posting does not require disclosure tags", () => {
    const ugc = updateField(withType("ugc"), "compliance.tags", "");
    expect(issueIds(ugc)).not.toContain("compliance-tags");
    expect(issueIds(updateField(ugc, "creatorPostsPublicly", true))).toContain("compliance-tags");
  });
});

describe("soft warnings", () => {
  it("Commission without Links and Discount codes", () => {
    const a = setFeature(setFeature(withType("affiliate"), "links", false), "discountCodes", false);
    const i = validate(a, { platform: connected, takenSlugs: [] }).find((x) => x.id === "no-attribution")!;
    expect(i.severity).toBe("soft");
    expect(i.owners).toContain("commission"); // shown inline in the Commission panel
  });
  it("Affiliate with Paid offer suggests Hybrid", () => {
    const c = setFeature(withType("affiliate"), "paidOffer", true);
    const i = validate(c, { platform: connected, takenSlugs: [] }).find((x) => x.id === "affiliate-paid-offer")!;
    expect(i.message).toMatch(/Hybrid/);
    expect(i.severity).toBe("soft");
  });
  it("Gifting with no catalog", () => {
    expect(issueIds(withType("seeding"))).toContain("gifting-no-catalog");
    const c = updateField(withType("seeding"), "gifting.catalog", { source: "manual", items: ["Serum"] });
    expect(issueIds(c)).not.toContain("gifting-no-catalog");
    const shop = updateField(withType("seeding"), "gifting.catalog", { source: "shopify", items: [] });
    expect(issueIds(shop, connected)).not.toContain("gifting-no-catalog");
    expect(issueIds(shop, disconnected)).toContain("gifting-no-catalog");
  });
  it("Deliverable with no deadline", () => {
    const p = withType("paid_partnership");
    expect(issueIds(p)).toContain("deliverable-deadline");
    const dated = updateField(p, "deliverables.items", [{ id: "d-1", type: "ig_reel", quantity: 1, deadline: "2026-12-01" }]);
    expect(issueIds(dated)).not.toContain("deliverable-deadline");
  });
  it("Ad usage with licence None", () => {
    for (const usage of ["paid", "both"])
      expect(issueIds(updateField(updateField(withType("ugc"), "contentRights.usage", usage), "contentRights.licence", "none"))).toContain("rights-contradiction");
    expect(issueIds(updateField(updateField(withType("paid_partnership"), "contentRights.usage", "organic"), "contentRights.licence", "none"))).not.toContain("rights-contradiction");
  });
  it("Discount codes with no way to create codes", () => {
    const a = withType("affiliate");
    expect(issueIds(a, disconnected)).toContain("discount-no-path"); // store-generated, no platform
    expect(issueIds(updateField(a, "discountCodes.creation", "manual"), disconnected)).not.toContain("discount-no-path");
    expect(issueIds(a, connected)).not.toContain("discount-no-path");
  });
  it("soft warnings never block Create", () => {
    const p = withType("paid_partnership");
    const issues = validate(p, { platform: connected, takenSlugs: [] });
    expect(issues.some((i) => i.severity === "soft")).toBe(true);
    expect(hardErrors(issues)).toHaveLength(0);
  });
});

describe("step status and gating", () => {
  it("Deliverable without a deadline warns but does not block Next", () => {
    const p = withType("paid_partnership");
    const issues = validate(p, { platform: connected, takenSlugs: [] });
    expect(stepStatus(p, "deliverables", issues, connected)).toBe("warning");
    expect(canAdvance(p, "deliverables", issues, connected)).toBe(true);
  });
  it("Gifting without a catalog is Needs setup and blocks a required step", () => {
    const s = withType("seeding");
    const issues = validate(s, { platform: connected, takenSlugs: [] });
    expect(stepStatus(s, "gifting", issues, connected)).toBe("needs_setup");
    expect(canAdvance(s, "gifting", issues, connected)).toBe(false);
  });
  it("optional steps can always be skipped", () => {
    const s = setFeature(withType("seeding"), "discountCodes", true);
    const issues = validate(s, { platform: disconnected, takenSlugs: [] });
    expect(canAdvance(s, "tracking", issues, disconnected)).toBe(true);
  });
  it("the Platform gate blocks until connected", () => {
    const a = withType("affiliate");
    expect(canAdvance(a, "platform", [], disconnected)).toBe(false);
    expect(canAdvance(a, "platform", [], connected)).toBe(true);
    expect(stepStatus(a, "platform", [], disconnected)).toBe("needs_setup");
  });
  it("a feature that is off shows Off, not an error", () => {
    const s = withType("seeding");
    expect(stepStatus(s, "tracking", [], connected)).toBe("off");
  });
});
