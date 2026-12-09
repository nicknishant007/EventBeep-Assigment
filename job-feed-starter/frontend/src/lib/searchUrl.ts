import type { SearchParams } from "../types/job";

/** Builds the /search URL that holds all filter state, so results can be shared or bookmarked. */
export function buildSearchUrl({ q, city, fresherOnly }: SearchParams): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (city) params.set("city", city);
  params.set("fresher_only", String(fresherOnly));
  return `/search?${params.toString()}`;
}
