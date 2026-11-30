import { prisma } from "@/lib/prisma";
import AdminCategoryForm from "@/components/AdminCategoryForm";
import AdminCategoriesList from "@/components/AdminCategoriesList";
import AdminPageHeader from "@/components/AdminPageHeader";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div className="max-w-2xl">
      <AdminPageHeader title="دسته بندی ها" count={categories.length} />
      <AdminCategoryForm />
      <AdminCategoriesList categories={categories} />
    </div>
  );
}
