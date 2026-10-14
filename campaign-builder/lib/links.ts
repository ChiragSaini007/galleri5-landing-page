import type { Campaign, IssuedLink } from "./types";

export interface LinkCreator {
  id: string;
  token: string;
}

export const effectiveUtmCampaign = (c: Campaign) => c.links.utm.campaign.trim() || c.slug;

/** {campaignName} resolves to the slug so links never change when the display name does. */
export function expandTokens(template: string, c: Campaign, creator: LinkCreator): string {
  return template
    .replaceAll("{creatorId}", creator.id)
    .replaceAll("{campaignId}", c.id)
    .replaceAll("{campaignName}", c.slug)
    .replaceAll("{affiliateToken}", creator.token)
    .replaceAll("{attributionWindow}", String(c.links.attributionWindowDays));
}

export function buildLink(c: Campaign, creator: LinkCreator, base = "https://shop.example.com/products/hydra-serum"): string {
  const params = new URLSearchParams();
  const { utm } = c.links;
  if (utm.source.trim()) params.set("utm_source", expandTokens(utm.source.trim(), c, creator));
  if (utm.medium.trim()) params.set("utm_medium", utm.medium.trim());
  params.set("utm_campaign", effectiveUtmCampaign(c));
  if (utm.term.trim()) params.set("utm_term", expandTokens(utm.term.trim(), c, creator));
  if (utm.content.trim()) params.set("utm_content", expandTokens(utm.content.trim(), c, creator));
  for (const p of c.links.customParams) {
    if (p.key.trim()) params.set(p.key.trim(), expandTokens(p.value, c, creator));
  }
  return `${base}?${params.toString()}`;
}

/** Parameters are stamped into newly issued links only. Existing links are never rewritten. */
export function issueLinks(c: Campaign, creators: LinkCreator[]): IssuedLink[] {
  return creators.map((cr) => ({ creatorId: cr.id, url: buildLink(c, cr) }));
}

/** Renaming changes the display name only: slug and issued links stay as stamped. */
export function renameCampaign(c: Campaign, newName: string): Campaign {
  return { ...c, name: newName };
}
