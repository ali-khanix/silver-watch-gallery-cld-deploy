import ProductsGrid from "@/components/ProductsGrid";
import Breadcrumbs from "@/components/Breadcrumbs";

export default function OffersPage() {
  return (
    <div dir="rtl" className="py-8">
      <Breadcrumbs
        className="mx-3 sm:mx-0 mb-4"
        items={[{ label: "تخفیف ها" }]}
      />
      <h1 className="text-xl font-bold mx-3 sm:mx-0 mb-6">
        ساعت های دارای تخفیف
      </h1>
      <ProductsGrid discountedOnly />
    </div>
  );
}
