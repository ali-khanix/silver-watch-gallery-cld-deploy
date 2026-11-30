import { prisma } from "@/lib/prisma";
import AdminProductForm from "@/components/AdminProductForm";
import AdminPageHeader from "@/components/AdminPageHeader";

export default async function NewProductPage() {
  const [categories, brands] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="max-w-2xl">
      <AdminPageHeader title="افزودن محصول" />
      <AdminProductForm categories={categories} brands={brands} />
    </div>
  );
}
