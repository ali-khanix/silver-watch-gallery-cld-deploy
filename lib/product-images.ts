// Products no longer have colour variants: all of a product's images are one list.
// Old products stored images per color ({ "#000": [...], "#fff": [...] }); those lists are
// merged (in order, without duplicates) so nothing is lost.
export function getProductImages(product: {
  images?: Record<string, string | string[]> | null;
}): string[] {
  const all: string[] = [];
  for (const value of Object.values(product.images ?? {})) {
    for (const url of Array.isArray(value) ? value : [value]) {
      if (url && !all.includes(url)) all.push(url);
    }
  }
  return all;
}
