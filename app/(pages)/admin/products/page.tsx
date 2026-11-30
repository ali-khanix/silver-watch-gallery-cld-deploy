import { prisma } from "@/lib/prisma";
import AdminProductsTable from "@/components/AdminProductsTable";
import AdminPageHeader from "@/components/AdminPageHeader";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: { category: true, brand: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-3xl">
      <AdminPageHeader
        title="محصولات"
        count={products.length}
        action={{ href: "/admin/products/new", label: "افزودن محصول" }}
      />
      <AdminProductsTable products={products} />
    </div>
  );
}
