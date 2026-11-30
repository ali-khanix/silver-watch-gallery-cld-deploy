import { prisma } from "@/lib/prisma";
import AdminBanners from "@/components/AdminBanners";
import AdminPageHeader from "@/components/AdminPageHeader";

export default async function AdminBannersPage() {
  const banners = await prisma.banner.findMany({ orderBy: { order: "asc" } });

  return (
    <div className="max-w-2xl">
      <AdminPageHeader title="بنرهای صفحه اصلی" count={banners.length} />
      <AdminBanners banners={banners} />
    </div>
  );
}
