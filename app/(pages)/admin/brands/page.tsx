import { prisma } from "@/lib/prisma";
import AdminBrandForm from "@/components/AdminBrandForm";
import AdminBrandsList from "@/components/AdminBrandsList";
import AdminPageHeader from "@/components/AdminPageHeader";

export default async function AdminBrandsPage() {
  const brands = await prisma.brand.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="max-w-2xl">
      <AdminPageHeader title="برندها" count={brands.length} />
      <AdminBrandForm />
      <AdminBrandsList brands={brands} />
    </div>
  );
}
