// Per-image alt text. Admin stores a map { [imageUrl]: altText } on the product.
// Falls back to the product name when an image has no alt of its own.
export function imageAltFor(
  product: { name: string; imageAlts?: Record<string, string> | null },
  url: string | undefined,
): string {
  const alt = url ? product.imageAlts?.[url]?.trim() : "";
  return alt || product.name;
}

// Keeps only alts that belong to images that are still in the product and are not empty.
export function cleanImageAlts(
  alts: Record<string, string>,
  usedUrls: string[],
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const url of usedUrls) {
    const alt = alts[url]?.trim();
    if (alt) out[url] = alt;
  }
  return out;
}
