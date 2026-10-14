import type { Region } from "./types";

export const CHANNEL_OPTIONS = ["instagram", "youtube", "tiktok", "facebook", "snapchat", "x", "linkedin"];

/** Default channels follow the brand's region instead of a hardcoded "instagram, tiktok". */
export const REGION_CHANNELS: Record<Region, string[]> = {
  IN: ["instagram", "youtube"],
  US: ["instagram", "tiktok"],
  UK: ["instagram", "tiktok"],
  AE: ["instagram", "snapchat"],
};

export const REGION_LABELS: Record<Region, string> = {
  IN: "India",
  US: "United States",
  UK: "United Kingdom",
  AE: "UAE",
};

export const defaultChannels = (region: Region) => [...REGION_CHANNELS[region]];

/** Fallback input: comma (or newline) separated, trimmed, de-duplicated. */
export function parseChannels(input: string): string[] {
  const seen = new Set<string>();
  for (const part of input.split(/[,\n]/)) {
    const v = part.trim().toLowerCase();
    if (v) seen.add(v);
  }
  return [...seen];
}
