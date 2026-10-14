export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

/** URL-safe slug, unique among `taken`. Appends -2, -3, ... on collision. */
export function uniqueSlug(name: string, taken: Iterable<string>): string {
  const base = slugify(name);
  if (!base) return "";
  const set = new Set(taken);
  if (!set.has(base)) return base;
  let i = 2;
  while (set.has(`${base}-${i}`)) i++;
  return `${base}-${i}`;
}

export const isUrlSafeSlug = (s: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
