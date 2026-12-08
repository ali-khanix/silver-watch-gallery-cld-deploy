import { Suspense } from "react";
import ProductsGrid from "@/components/ProductsGrid";
import ProductsSortDropdown from "@/components/ProductsSortDropdown";
import ProductsFilterSidebar from "@/components/ProductsFilterSidebar";
import Breadcrumbs from "@/components/Breadcrumbs";
import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";

type Props = {
  searchParams: Promise<{
    category?: string;
    gender?: string;
    discounted?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
  }>;
};

export async function generateMetadata({
  // ← ADD this whole function
  searchParams,
}: Props): Promise<Metadata> {
  const { category } = await searchParams;
  const categoryRow = category
    ? await prisma.category.findUnique({
        where: { slug: category },
        select: { name: true },
      })
    : null;

  return {
    title: categoryRow?.name ?? "همه محصولات",
    // each category keeps its own canonical; price, sort and other filters point to /products
    alternates: {
      canonical: category
        ? `/products?category=${encodeURIComponent(category)}`
        : "/products",
    },
  };
}

export default async function ProductsPage({ searchParams }: Props) {
  const { category, gender, discounted, minPrice, maxPrice, sort } =
    await searchParams;

  const categoryRow = category
    ? await prisma.category.findUnique({
        where: { slug: category },
        select: { name: true },
      })
    : null;

  return (
    <div dir="rtl" className="py-8 mx-3 sm:mx-0">
      <Breadcrumbs
        className="mb-4"
        items={
          categoryRow
            ? [
                { label: "محصولات", href: "/products" },
                { label: categoryRow.name },
              ]
            : [{ label: "محصولات" }]
        }
      />
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold">همه محصولات</h1>
        <Suspense fallback={null}>
          <ProductsSortDropdown />
        </Suspense>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Suspense fallback={null}>
            <ProductsFilterSidebar />
          </Suspense>
        </div>

        <div className="flex-1">
          <ProductsGrid
            categorySlug={category}
            gender={gender}
            discountedOnly={discounted === "true"}
            minPrice={minPrice ? Number(minPrice) : undefined}
            maxPrice={maxPrice ? Number(maxPrice) : undefined}
            sort={sort}
          />
        </div>
      </div>
    </div>
  );
}
