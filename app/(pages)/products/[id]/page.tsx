import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ProductType } from "@/lib/schema";
import ProductDetail from "@/components/ProductDetail";
import { normalizeImages } from "@/lib/normalize-images";
import { imageAltFor } from "@/lib/image-alt";
import ProductsCarousel from "@/components/ProductsCarousel";
import { buildFaqJsonLd, buildProductJsonLd } from "@/lib/structured-data";
import Breadcrumbs from "@/components/Breadcrumbs";
import { toMetaDescription } from "@/lib/seo";
import { withLtrMarks } from "@/lib/bidi";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { id: slug } = await params;

  const row = await prisma.product.findUnique({
    where: { slug },
    select: {
      name: true,
      shortDescription: true,
      description: true,
      metaTitle: true,
      metaDescription: true,
      imageAlts: true,
      images: true,
    },
  });

  if (!row) {
    return {
      title: "محصول یافت نشد",
    };
  }

  const description =
    toMetaDescription(row.metaDescription) ||
    toMetaDescription(row.description) ||
    toMetaDescription(row.shortDescription) ||
    "مشاهده جزئیات این ساعت در گالری ساعت سیلور";

  const normalizedImage = normalizeImages(row.images as any);
  const firstImage =
    Object.values(normalizedImage).flat()[0] ||
    "https://silverwatchgallery.com/images/hero-1.webp";

  const url = `https://silverwatchgallery.com/products/${slug}`;
  const customTitle = row.metaTitle?.trim();
  // A title typed in the admin panel is used exactly as typed (no site name added).
  // Without one, the product name is used and the layout template adds the site name.
  const pageTitle = customTitle
    ? { absolute: withLtrMarks(customTitle) }
    : withLtrMarks(row.name);
  const socialTitle = withLtrMarks(
    customTitle || `${row.name} | گالری ساعت سیلور`,
  ); // Open Graph and Twitter ignore the template

  return {
    title: pageTitle,
    description,
    alternates: { canonical: `/products/${slug}` },

    openGraph: {
      type: "website",
      url,
      title: socialTitle,
      description,
      siteName: "Silver Watch Gallery",
      locale: "fa_IR",
      images: [
        {
          url: firstImage,
          width: 1200,
          height: 630,
          alt: imageAltFor(
            {
              name: row.name,
              imageAlts: row.imageAlts as Record<string, string> | null,
            },
            firstImage,
          ),
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [firstImage],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id: slug } = await params;

  const [row, cookieStore] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      include: { category: true, brand: true },
    }),
    cookies(),
  ]);

  if (!row) {
    notFound();
  }

  const isAdmin = cookieStore.get("admin_auth")?.value === "true";

  const user = row.inStock ? null : await getCurrentUser();
  const subscription = user
    ? await prisma.stockSubscription.findUnique({
        where: { productId_userId: { productId: row.id, userId: user.id } },
      })
    : null;

  const product = {
    ...(row as unknown as ProductType),
    images: normalizeImages((row as any).images),
  };

  const productUrl = `https://silverwatchgallery.com/products/${product.slug}`;
  const jsonLd = buildProductJsonLd(product, productUrl);
  const faqJsonLd = buildFaqJsonLd(product.faqs);

  // Related products: same category, same brand first, newest next
  const relatedRows = await prisma.product.findMany({
    where: { categoryId: row.categoryId, id: { not: row.id } },
    include: { category: true, brand: true },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  const related = (relatedRows as unknown as ProductType[])
    .sort(
      (a, b) =>
        Number(b.brand?.id === row.brandId && !!row.brandId) -
        Number(a.brand?.id === row.brandId && !!row.brandId),
    )
    .slice(0, 10)
    .map((p) => ({ ...p, images: normalizeImages(p.images as any) }));

  return (
    <div dir="rtl" className="py-8 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd),
        }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}
      <Breadcrumbs
        className="mx-3 sm:mx-0 mb-6"
        items={[
          { label: "محصولات", href: "/products" },
          {
            label: row.category.name,
            href: `/products?category=${row.category.slug}`,
          },
          { label: row.name },
        ]}
      />
      <ProductDetail
        product={product}
        isAdmin={isAdmin}
        initialSubscribed={!!subscription}
      />

      {related.length > 0 && (
        <section aria-labelledby="related-products" className="mt-14 lg:mt-20">
          <h2
            id="related-products"
            className="mx-3 sm:mx-0 mb-4 text-lg font-bold text-zinc-900"
          >
            محصولات مشابه
          </h2>
          <ProductsCarousel products={related} />
        </section>
      )}
    </div>
  );
}
