"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "react-toastify";
import useCartStore from "@/stores/cartStore";
import { ProductType } from "@/lib/schema";
import { imageAltFor } from "@/lib/image-alt";
import {
  ShoppingCart,
  Pencil,
  PackageCheck,
  PackageX,
  ShieldCheck,
  Truck,
} from "lucide-react";
import NotifyMeButton from "./NotifyMeButton";
import RichDescription from "./RichDescription";
import ExpandableContent from "./ExpandableContent";
import LtrText from "./LtrText";
import {
  getGroupedSpecs,
  getKeyFeatures,
  getWarranty,
} from "@/lib/product-features";
import { colorName } from "@/lib/color-name";

const ProductDetail = ({
  product,
  isAdmin = false,
  initialSubscribed = false,
}: {
  product: ProductType;
  isAdmin?: boolean;
  initialSubscribed?: boolean;
}) => {
  const [color, setColor] = useState(product.colors[0]);
  const [activeImage, setActiveImage] = useState(0);
  const { addToCart } = useCartStore();

  const images = product.images[color] || [];

  const handleColorChange = (c: string) => {
    setColor(c);
    setActiveImage(0);
  };

  const handleAdd = () => {
    addToCart({ ...product, quantity: 1, selectedColor: color });
    toast.success("محصول به کارت اضافه شد");
  };

  // Splits "مناسب برای: کاربری عمومی" into { label: "مناسب برای", value: "کاربری عمومی" }
  // Falls back to a single plain value if there's no ":" in the string.
  const parseFeature = (feature: string) => {
    const idx = feature.indexOf(":");
    if (idx === -1) {
      return { label: null, value: feature.trim() };
    }
    return {
      label: feature.slice(0, idx).trim(),
      value: feature.slice(idx + 1).trim(),
    };
  };

  const keyFeatures = getKeyFeatures(product);
  const specGroups = getGroupedSpecs(product);
  const warranty = getWarranty(product);

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-[4fr_5fr_3fr] gap-8 lg:gap-10 mx-3 sm:mx-0 pb-32 lg:pb-0">
        {/* GALLERY (right side in RTL) */}
        <div className="flex flex-col gap-4 lg:col-start-1 lg:self-start">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-zinc-50">
            <Image
              src={images[activeImage] || ""}
              alt={imageAltFor(product, images[activeImage])}
              fill
              priority
              className={`object-cover ${
                product.inStock ? "" : "opacity-60 grayscale"
              }`}
            />
            {!product.inStock && (
              <span className="absolute top-3 right-3 bg-zinc-800 text-white text-xs rounded-full px-3 py-1">
                ناموجود
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((img, index) => (
                <button
                  key={img + index}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`نمایش تصویر ${index + 1} از ${images.length}`}
                  aria-pressed={activeImage === index}
                  className={`relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 ${
                    activeImage === index
                      ? "border-zinc-950"
                      : "border-transparent"
                  }`}
                >
                  <Image src={img} alt="" fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* DETAILS */}
        <div className="flex flex-col lg:col-start-2 lg:row-start-1">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              {product.brand && (
                <>
                  <Link
                    href={`/brands/${product.brand.slug}`}
                    className="font-bold text-zinc-800 hover:underline"
                  >
                    {product.brand.name}
                  </Link>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span>{product.category.name}</span>
            </div>
            {isAdmin && (
              <Link
                href={`/admin/products/${product.id}`}
                className="flex items-center gap-1 text-xs bg-zinc-950 text-zinc-100 rounded-lg px-3 py-2 hover:bg-zinc-700 transition-colors"
              >
                <Pencil size={14} />
                ویرایش محصول
              </Link>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 mb-2 leading-tight">
            <LtrText text={product.name} />
          </h1>

          <div className="mb-6" />

          {product.description && (
            <>
              <div className="h-px bg-zinc-200 mb-6" />
              <div className="mb-8">
                <h2 className="text-sm font-medium text-zinc-900 mb-2">
                  توضیحات محصول
                </h2>
                <ExpandableContent>
                  <RichDescription
                    text={product.description}
                    className="text-zinc-600 leading-8 text-sm"
                  />
                </ExpandableContent>
              </div>
            </>
          )}

          {/* COLOR SWATCHES */}
          <div className="flex items-center gap-2 mb-4">
            {product.colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => handleColorChange(c)}
                aria-label={`رنگ ${colorName(c)}`}
                aria-pressed={color === c}
                className={`w-6 h-6 rounded-full border-2 ${
                  color === c ? "border-zinc-950" : "border-transparent"
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>

          {/* KEY FEATURES: gender, country, warranty, motor type, strap type, case size */}
          {keyFeatures.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-6 bg-zinc-100 rounded-2xl p-3">
              {keyFeatures.map((feature, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-white px-3 py-2 shadow-sm"
                >
                  {feature.label && (
                    <p className="text-xs text-zinc-500 mb-0.5">
                      {feature.label}
                    </p>
                  )}
                  <p className="text-sm font-medium text-zinc-800">
                    {feature.value}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* BUY BOX: left side on desktop (RTL), fixed bottom bar on mobile */}
        <div
          className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-zinc-200 px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] flex flex-col gap-2.5
                     lg:z-auto lg:col-start-3 lg:row-start-1 lg:sticky lg:top-24 lg:self-start lg:gap-5 lg:border lg:rounded-3xl lg:p-5 lg:shadow-none"
        >
          {/* MOBILE: one tiny info line */}
          <ul className="lg:hidden flex items-center gap-4 text-[11px] text-zinc-500 overflow-x-auto whitespace-nowrap">
            <li
              className={`flex items-center gap-1 font-medium ${
                product.inStock ? "text-emerald-600" : "text-zinc-500"
              }`}
            >
              {product.inStock ? (
                <PackageCheck size={14} />
              ) : (
                <PackageX size={14} />
              )}
              {product.inStock ? "موجود در انبار" : "ناموجود"}
            </li>
            {warranty && (
              <li className="flex items-center gap-1">
                <ShieldCheck size={14} />
                گارانتی {warranty}
              </li>
            )}
            <li className="flex items-center gap-1">
              <Truck size={14} />
              تحویل سریع
            </li>
          </ul>

          {/* PRICE + BUTTON */}
          <div className="flex items-center justify-between gap-4 lg:contents">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col min-w-0">
                {product.offer && (
                  <span className="text-xs lg:text-sm line-through text-zinc-400 whitespace-nowrap order-first lg:order-last">
                    {product.offer.toLocaleString("fa-IR")} تومان
                  </span>
                )}
                <span className="font-bold text-zinc-900 whitespace-nowrap text-lg lg:text-2xl">
                  {product.price.toLocaleString("fa-IR")}
                  <span className="text-xs lg:text-sm font-medium text-zinc-500 mr-1">
                    تومان
                  </span>
                </span>
              </div>

              {/* DESKTOP: stock pill beside the price */}
              <span
                className={`hidden lg:flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                  product.inStock
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-zinc-100 text-zinc-500"
                }`}
              >
                {product.inStock ? (
                  <PackageCheck size={14} />
                ) : (
                  <PackageX size={14} />
                )}
                {product.inStock ? "موجود در انبار" : "ناموجود"}
              </span>
            </div>

            {product.inStock ? (
              <button
                onClick={handleAdd}
                className="bg-zinc-950 text-white rounded-full p-3 px-6 flex items-center justify-center gap-2 cursor-pointer flex-1 lg:flex-none lg:w-full"
              >
                <span>افزودن به سبد</span>
                <ShoppingCart />
              </button>
            ) : (
              <NotifyMeButton
                productId={product.id}
                initialSubscribed={initialSubscribed}
                className="flex-1 lg:flex-none lg:w-full px-4"
              />
            )}
          </div>

          {/* DESKTOP: warranty + shipping */}
          <ul className="hidden lg:flex flex-col gap-3 border-t border-zinc-100 pt-4 text-sm text-zinc-700">
            {warranty && (
              <li className="flex items-center gap-2.5">
                <ShieldCheck size={20} className="text-zinc-500 shrink-0" />
                <span>
                  گارانتی <span className="font-medium">{warranty}</span>
                </span>
              </li>
            )}
            <li className="flex items-center gap-2.5">
              <Truck size={20} className="text-zinc-500 shrink-0" />
              <span>تحویل سریع</span>
            </li>
          </ul>
        </div>
      </div>

      {/* SPECS TABLE, grouped like the admin form */}
      {specGroups.length > 0 && (
        <div className="mx-3 sm:mx-0 mt-12 lg:mt-16">
          <div className="max-w-xl mx-auto border border-zinc-200 rounded-2xl p-4 sm:p-6">
            <h2 className="text-lg font-bold text-zinc-900 mb-4">
              مشخصات محصول
            </h2>
            <div className="flex flex-col gap-6">
              {specGroups.map((group, gi) => (
                <section key={group.title} aria-labelledby={`spec-group-${gi}`}>
                  <h3
                    id={`spec-group-${gi}`}
                    className="text-sm font-bold text-zinc-900 mb-1"
                  >
                    {group.title}
                  </h3>
                  <dl className="flex flex-col">
                    {group.rows.map((row, i) => (
                      <div
                        key={row.label + i}
                        className="flex items-start gap-4 py-3 border-b border-zinc-100 last:border-none"
                      >
                        {row.label && (
                          <dt className="text-sm text-zinc-500 w-36 shrink-0">
                            {row.label}
                          </dt>
                        )}
                        <dd className="text-sm font-medium text-zinc-900">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductDetail;
