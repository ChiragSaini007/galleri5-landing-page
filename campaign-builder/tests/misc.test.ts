import { describe, expect, it } from "vitest";
import { slugify, uniqueSlug, isUrlSafeSlug } from "@/lib/slug";
import { setName, setSlug, blankCampaign } from "@/lib/campaign";
import { buildLink, effectiveUtmCampaign, issueLinks, renameCampaign } from "@/lib/links";
import { currencySymbol, formatMoney } from "@/lib/currency";
import { defaultChannels, parseChannels } from "@/lib/channels";
import { MOCK_BRAND, MOCK_CREATORS } from "@/lib/mock";
import { validate } from "@/lib/validation";
import { applyPreset } from "@/lib/presets";
import { connected } from "./helpers";

describe("slug", () => {
  it("is URL-safe", () => {
    expect(slugify("  Diwali Glow — Launch! ✨ ")).toBe("diwali-glow-launch");
    expect(slugify("Crème brûlée")).toBe("creme-brulee");
    expect(isUrlSafeSlug(slugify("A  B__C"))).toBe(true);
    expect(slugify("!!!")).toBe("");
  });
  it("is unique within the brand", () => {
    expect(uniqueSlug("Summer Launch", ["summer-launch"])).toBe("summer-launch-2");
    expect(uniqueSlug("Summer Launch", ["summer-launch", "summer-launch-2"])).toBe("summer-launch-3");
    expect(uniqueSlug("Summer Launch", [])).toBe("summer-launch");
  });
  it("follows the name until edited by hand, then stops", () => {
    let c = setName(blankCampaign(MOCK_BRAND), "Spring Drop", ["spring-drop"]);
    expect(c.slug).toBe("spring-drop-2");
    c = setSlug(c, "my-slug");
    expect(setName(c, "Other Name", []).slug).toBe("my-slug");
  });
  it("a typed duplicate slug is a hard error", () => {
    const c = { ...blankCampaign(MOCK_BRAND), name: "X", slug: "taken" };
    const i = validate(c, { platform: connected, takenSlugs: ["taken"] });
    expect(i.some((x) => x.id === "name-slug" && x.severity === "hard")).toBe(true);
  });
  it("name over 80 characters is a hard error", () => {
    const c = { ...blankCampaign(MOCK_BRAND), name: "x".repeat(81), slug: "x" };
    expect(validate(c, { platform: connected, takenSlugs: [] }).some((i) => i.id === "name-slug")).toBe(true);
  });
});

describe("rename after launch", () => {
  const live = () => {
    const c = { ...applyPreset({ ...blankCampaign(MOCK_BRAND), name: "Winter Glow", slug: "winter-glow" }, "affiliate"), launched: true };
    return { ...c, issuedLinks: issueLinks(c, MOCK_CREATORS) };
  };
  it("changes the display name only; slug and stamped links are untouched", () => {
    const c = live();
    const r = renameCampaign(c, "Winter Glow 2.0");
    expect(r.name).toBe("Winter Glow 2.0");
    expect(r.slug).toBe("winter-glow");
    expect(r.issuedLinks).toEqual(c.issuedLinks);
    expect(r.issuedLinks[0].url).toContain("utm_campaign=winter-glow");
  });
  it("typing a new name on a launched campaign does not regenerate the slug", () => {
    expect(setName(live(), "Totally Different", []).slug).toBe("winter-glow");
  });
  it("a launched slug cannot be edited", () => {
    expect(setSlug(live(), "hacked").slug).toBe("winter-glow");
  });
  it("utm_campaign defaults to the slug; tokens resolve; new links pick up new parameters only", () => {
    const c = live();
    expect(effectiveUtmCampaign(c)).toBe("winter-glow");
    const withParam = { ...c, links: { ...c.links, customParams: [{ id: "p1", key: "ref", value: "{campaignName}-{creatorId}-{attributionWindow}" }] } };
    expect(buildLink(withParam, MOCK_CREATORS[0])).toContain("ref=winter-glow-cr_aanya-90");
    expect(withParam.issuedLinks[0].url).not.toContain("ref=");
  });
});

describe("currency", () => {
  it("formats INR with lakh grouping and the rupee symbol", () => {
    expect(formatMoney(1200000, "INR")).toBe("₹12,00,000");
    expect(formatMoney(45000, "INR")).toBe("₹45,000");
  });
  it("other currencies differ", () => {
    expect(formatMoney(1200000, "USD")).toBe("$1,200,000");
    expect(currencySymbol("INR")).toBe("₹");
    expect(currencySymbol("USD")).toBe("$");
  });
  it("the campaign starts in the brand currency", () => {
    expect(blankCampaign({ ...MOCK_BRAND, currency: "USD" }).currency).toBe("USD");
    expect(blankCampaign(MOCK_BRAND).currency).toBe("INR");
  });
});

describe("channels", () => {
  it("default by brand region instead of a hardcoded list", () => {
    expect(defaultChannels("IN")).not.toContain("tiktok");
    expect(defaultChannels("US")).toContain("tiktok");
    expect(blankCampaign({ ...MOCK_BRAND, region: "US" }).contentRights.channels).toEqual(defaultChannels("US"));
  });
  it("comma-separated fallback parses, trims and de-duplicates", () => {
    expect(parseChannels(" Instagram, youtube ,, your site,instagram\nyour ad accounts")).toEqual(["instagram", "youtube", "your site", "your ad accounts"]);
    expect(parseChannels("")).toEqual([]);
  });
  it("UGC preset overrides channels; other presets keep the region default", () => {
    const base = blankCampaign(MOCK_BRAND);
    expect(applyPreset(base, "ugc").contentRights.channels).toEqual(["your site", "your ad accounts"]);
    expect(applyPreset(base, "paid_partnership").contentRights.channels).toEqual(defaultChannels("IN"));
  });
});
