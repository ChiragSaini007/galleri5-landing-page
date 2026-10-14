import type { Campaign, CampaignType, Platform } from "@/lib/types";
import { blankCampaign } from "@/lib/campaign";
import { applyPreset } from "@/lib/presets";
import { MOCK_BRAND } from "@/lib/mock";
import { validate } from "@/lib/validation";

export const connected: Platform = { connected: true, kind: "shopify" };
export const disconnected: Platform = { connected: false, kind: "shopify" };

export const fresh = () => blankCampaign(MOCK_BRAND, "c-t");
export const named = (c: Campaign, name = "Test Campaign"): Campaign => ({ ...c, name, slug: "test-campaign" });
export const withType = (t: CampaignType) => named(applyPreset(fresh(), t));
export const issueIds = (c: Campaign, platform = connected, takenSlugs: string[] = []) =>
  validate(c, { platform, takenSlugs }).map((i) => i.id);
