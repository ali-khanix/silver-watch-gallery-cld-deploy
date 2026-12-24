import { ProductType } from "@/lib/schema";
import { stripLinks } from "@/lib/rich-text";
import { toLatinDigits } from "@/lib/bidi";
import { parseFeature } from "@/lib/product-features";

const SITE_URL = "https://silverwatchgallery.com";

// "/api/uploads/x.jpg" -> "https://silverwatchgallery.com/api/uploads/x.jpg"
// Google needs absolute URLs; non-ASCII file names are percent-encoded by URL.
const toAbsoluteUrl = (src: string): string | null => {
  try {
    return new URL(src, SITE_URL).href;
  } catch {
    return null;
  }
};

export function buildProductJsonLd(product: ProductType, url: string) {
  const allImages = Array.from(new Set(Object.values(product.images).flat()))
    .map((src) => (src ? toAbsoluteUrl(src) : null))
    .filter((src): src is string => Boolean(src));

  // Google recommends a price validity date; a rolling 30 days is always in the future
  const priceValidUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  // Brand: English name for Google, Persian name kept as alternateName.
  // Falls back to the Persian name when no English name has been entered yet.
  const brandName = product.brand?.nameEn?.trim() || product.brand?.name;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: toLatinDigits(product.name),
    url,
    image: allImages,
    description: stripLinks(
      product.description || product.shortDescription || product.name,
    ),
    sku: product.slug,
    ...(product.brand && {
      brand: {
        "@type": "Brand",
        name: brandName,
        ...(product.brand.nameEn?.trim() && {
          alternateName: product.brand.name,
        }),
      },
    }),
    ...(product.features &&
      product.features.length > 0 && {
        additionalProperty: product.features.map((feature) => {
          const { label, value } = parseFeature(feature);
          return {
            "@type": "PropertyValue",
            name: label ?? "ویژگی",
            value,
          };
        }),
      }),
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "IRR",
      price: product.price * 10, // the site shows Toman, structured data uses Rial
      priceValidUntil,
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "گالری ساعت سیلور" },
    },
  };
}

// FAQPage markup for the product's questions (only complete question + answer pairs)
export function buildFaqJsonLd(
  faqs: { question: string; answer: string }[] | null | undefined,
) {
  const items = (faqs ?? []).filter(
    (f) => f.question?.trim() && f.answer?.trim(),
  );
  if (items.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.question.trim(),
      acceptedAnswer: { "@type": "Answer", text: f.answer.trim() },
    })),
  };
}
