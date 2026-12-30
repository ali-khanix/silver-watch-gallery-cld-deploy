"use client";
import { ProductType } from "@/lib/schema";
import { imageAltFor } from "@/lib/image-alt";
import useCartStore from "@/stores/cartStore";
import { ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import NotifyMeButton from "./NotifyMeButton";
import { toast } from "react-toastify";
import LtrText from "./LtrText";
import { getProductImages } from "@/lib/product-images";

const ProductCard = ({ product }: { product: ProductType }) => {
  const { addToCart } = useCartStore();

  const handleAddToCart = () => {
    addToCart({
      ...product,
      quantity: 1,
    });

    toast.success("محصول به کارت اضافه شد");
  };

  const image = getProductImages(product)[0];

  return (
    <div
      className={`rounded-3xl overflow-hidden bg-white flex flex-col p-2 sm:mx-0 sm:px-4 sm:py-4 sm:my-4 hover:-translate-y-1 transition-all duration-300 hover:bg-zinc-50 ${
        product.inStock ? "" : "opacity-60 grayscale"
      }`}
    >
      <div className="relative aspect-3/4 ">
        <Link href={`/products/${product.slug}`} className="w-full ">
          <Image
            src={image || ""}
            alt={imageAltFor(product, image)}
            fill
            className="object-cover"
          />
        </Link>
        <Image
          width={16}
          height={16}
          src={"/icons/watch-logo.svg"}
          alt=""
          className="absolute left-1 top-1"
        />
      </div>

      <div className="flex flex-col py-2 gap-2 sm:w-full justify-center sm:block">
        <div className="flex flex-col items-start justify-center gap-1">
          <h3 className="font-medium text-zinc-700 line-clamp-1">
            <LtrText text={product.name} />
          </h3>
        </div>

        <div className="flex justify-center items-start sm:mt-4 flex-col gap-4">
          <div className="flex flex-col w-full">
            <span
              className={`line-through text-gray-500 ${
                product.offer ? "" : "invisible"
              }`}
            >
              {product.offer ? product.offer.toLocaleString() : "0"} تومان
            </span>
            <span className="font-bold">
              {product.price.toLocaleString()} تومان
            </span>
          </div>

          {product.inStock ? (
            <button
              onClick={handleAddToCart}
              className="bg-zinc-950 rounded-full p-3 flex items-center justify-center  gap-1 mx-auto cursor-pointer w-full sm:h-full text-white hover:bg-zinc-800"
            >
              <span>افزودن</span>
              <ShoppingCart />
            </button>
          ) : (
            <NotifyMeButton productId={product.id} className="w-full text-sm" />
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
