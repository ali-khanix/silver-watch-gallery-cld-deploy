import { prisma } from "@/lib/prisma";
import AdminHeroSlides from "@/components/AdminHeroSlides";
import AdminPageHeader from "@/components/AdminPageHeader";

export default async function AdminSlidesPage() {
  const heroSlides = await prisma.heroSlide.findMany({
    orderBy: { order: "asc" },
  });

  return (
    <div className="max-w-2xl">
      <AdminPageHeader title="اسلایدهای صفحه اصلی" count={heroSlides.length} />
      <AdminHeroSlides slides={heroSlides} />
    </div>
  );
}
