"use client";

import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import { X, Loader2, Upload, Plus, Trash2 } from "lucide-react";
import AdminDescriptionField from "@/components/AdminDescriptionField";
import PriceInput from "@/components/PriceInput";
import { toLatinDigits } from "@/lib/bidi";
import { cleanImageAlts } from "@/lib/image-alt";
import {
  TYPED_FEATURES,
  SPEC_FEATURES,
  FEATURE_GROUPS,
  TOP_OF_PAGE_FIELDS,
  splitFeatures,
  buildFeatures,
} from "@/lib/product-features";
import {
  productFormSchema,
  ProductFormInput,
  ProductFormValues,
} from "@/lib/admin-schema";

type Brand = { id: string; name: string; slug: string };
type Category = { id: string; name: string; slug: string };

type ExistingProduct = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  imageAlts: Record<string, string> | null;
  faqs: { question: string; answer: string }[] | null;
  price: number;
  offer: number | null;
  gender: string | null;
  colors: string[];
  features: string[];
  images: Record<string, string[]>;
  categoryId: string;
  brandId: string | null;
  inStock: boolean;
};

const AdminProductForm = ({
  categories,
  brands,
  existingProduct,
}: {
  categories: Category[];
  brands: Brand[];
  existingProduct?: ExistingProduct;
}) => {
  const router = useRouter();
  const isEditMode = Boolean(existingProduct);

  const [variantImages, setVariantImages] = useState<string[][]>(
    existingProduct
      ? existingProduct.colors.map(
          (color) => existingProduct.images[color] || [],
        )
      : [[]],
  );
  // alt text per image, keyed by image URL
  const [imageAlts, setImageAlts] = useState<Record<string, string>>(
    existingProduct?.imageAlts ?? {},
  );
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormInput, any, ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: existingProduct
      ? {
          name: existingProduct.name,
          slug: existingProduct.slug,
          metaTitle: existingProduct.metaTitle ?? "",
          metaDescription: existingProduct.metaDescription ?? "",
          description: existingProduct.description ?? "",
          price: existingProduct.price,
          ...splitFeatures(existingProduct.features, existingProduct.gender),
          offer: existingProduct.offer ?? undefined,
          gender: (existingProduct.gender ?? undefined) as any,
          categoryId: existingProduct.categoryId,
          brandId: existingProduct.brandId ?? undefined,
          inStock: existingProduct.inStock,
          variants: existingProduct.colors.map((color) => ({ color })),
          faqs: existingProduct.faqs ?? [],
        }
      : { variants: [{ color: "#000000" }], faqs: [] },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants",
  });

  const {
    fields: faqFields,
    append: appendFaq,
    remove: removeFaq,
  } = useFieldArray({ control, name: "faqs" });

  const handleAppendVariant = () => {
    append({ color: "#000000" });
    setVariantImages((prev) => [...prev, []]);
  };

  const handleRemoveVariant = (index: number) => {
    remove(index);
    setVariantImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFilesSelected = async (
    index: number,
    fileList: FileList | null,
  ) => {
    if (!fileList || fileList.length === 0) return;

    setUploadingIndex(index);
    try {
      const uploadedUrls: string[] = [];

      for (const file of Array.from(fileList)) {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const { error } = await res.json();
          toast.error(error || `خطا در آپلود ${file.name}`);
          continue;
        }

        const { url } = await res.json();
        uploadedUrls.push(url);
      }

      setVariantImages((prev) => {
        const next = [...prev];
        next[index] = [...(next[index] || []), ...uploadedUrls];
        return next;
      });
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleRemoveImage = (variantIndex: number, imageIndex: number) => {
    const removedUrl = variantImages[variantIndex]?.[imageIndex];
    if (removedUrl) {
      setImageAlts((prev) => {
        const { [removedUrl]: _removed, ...rest } = prev;
        return rest;
      });
    }
    setVariantImages((prev) => {
      const next = [...prev];
      next[variantIndex] = next[variantIndex].filter(
        (_, i) => i !== imageIndex,
      );
      return next;
    });
  };

  const onSubmit = async (values: ProductFormValues) => {
    const emptyVariantIndex = values.variants.findIndex(
      (_, i) => !variantImages[i] || variantImages[i].length === 0,
    );
    if (emptyVariantIndex !== -1) {
      toast.error(
        `برای رنگ شماره ${emptyVariantIndex + 1} حداقل یک تصویر آپلود کنید`,
      );
      return;
    }

    const images: Record<string, string[]> = {};
    const colors: string[] = [];
    const featuresArray = buildFeatures(values);

    values.variants.forEach((v, i) => {
      images[v.color] = variantImages[i];
      colors.push(v.color);
    });

    const payload = {
      name: toLatinDigits(values.name),
      slug: values.slug,
      metaTitle: values.metaTitle?.trim() || null,
      metaDescription: values.metaDescription?.trim() || null,
      faqs: (values.faqs ?? [])
        .map((q) => ({ question: q.question.trim(), answer: q.answer.trim() }))
        .filter((q) => q.question && q.answer),
      imageAlts: cleanImageAlts(imageAlts, Object.values(images).flat()),
      description: values.description,
      features: featuresArray,
      price: values.price,
      offer: values.offer,
      gender: values.gender,
      categoryId: values.categoryId,
      brandId: values.brandId,
      inStock: values.inStock,
      colors,
      images,
    };

    const url = isEditMode
      ? `/api/products/${existingProduct!.id}`
      : "/api/products";
    const method = isEditMode ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const { error } = await res.json();
      toast.error(error || "خطا در ذخیره محصول");
      return;
    }

    toast.success(isEditMode ? "محصول ویرایش شد" : "محصول اضافه شد");

    if (isEditMode) {
      router.push("/admin/products");
      router.refresh();
    } else {
      reset({ variants: [{ color: "#000000" }], faqs: [] });
      setVariantImages([[]]);
      setImageAlts({});
    }
  };

  const metaTitleLength = Array.from(watch("metaTitle") ?? "").length;
  const metaDescriptionLength = Array.from(
    watch("metaDescription") ?? "",
  ).length;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
      {/* SEO — what Google shows; independent from the product name (H1) and description */}
      <fieldset className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
        <legend className="px-2 text-sm font-bold">سئو (نمایش در گوگل)</legend>

        <div className="flex flex-col gap-1">
          <label htmlFor="metaTitle" className="text-sm font-medium">
            عنوان سئو (Title صفحه)
          </label>
          <input
            id="metaTitle"
            placeholder="مثلا: خرید ساعت مچی مردانه لوسین روشا مدل ..."
            className="border rounded-md p-2 w-full bg-white"
            aria-describedby="metaTitle-hint"
            {...register("metaTitle")}
          />
          <p
            id="metaTitle-hint"
            className={`text-xs ${
              metaTitleLength > 60 ? "text-amber-600" : "text-zinc-500"
            }`}
          >
            {metaTitleLength} / 60 کاراکتر پیشنهادی. دقیقا همین متن به‌عنوان
            Title صفحه نمایش داده می‌شود و نام سایت خودکار اضافه نمی‌شود. اگر
            خالی بماند از نام محصول به همراه نام سایت استفاده می‌شود.
          </p>
          {errors.metaTitle && (
            <p className="text-red-500 text-sm">{errors.metaTitle.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="metaDescription" className="text-sm font-medium">
            توضیحات سئو (Meta Description)
          </label>
          <textarea
            id="metaDescription"
            rows={3}
            placeholder="خلاصه جذاب از محصول برای نتایج گوگل"
            className="border rounded-md p-2 w-full bg-white leading-7"
            aria-describedby="metaDescription-hint"
            {...register("metaDescription")}
          />
          <p
            id="metaDescription-hint"
            className={`text-xs ${
              metaDescriptionLength > 155 ? "text-amber-600" : "text-zinc-500"
            }`}
          >
            {metaDescriptionLength} / 155 کاراکتر پیشنهادی. اگر خالی بماند از
            توضیحات محصول استفاده می‌شود.
          </p>
          {errors.metaDescription && (
            <p className="text-red-500 text-sm">
              {errors.metaDescription.message}
            </p>
          )}
        </div>
      </fieldset>

      <div>
        <input
          placeholder="نام محصول"
          aria-label="نام محصول"
          className="border rounded-md p-2 w-full"
          {...register("name")}
        />
        {errors.name && (
          <p className="text-red-500 text-sm">{errors.name.message}</p>
        )}
        <p className="text-xs text-zinc-500">
          ارقام فارسی هنگام ذخیره به انگلیسی تبدیل می‌شوند (مثلا ۸۸۳۷-۱ می‌شود
          8837-1)
        </p>
      </div>

      <div>
        <input
          placeholder="اسلاگ (مثلا: rolex-classic-1)"
          aria-label="اسلاگ محصول"
          className="border rounded-md p-2 w-full"
          {...register("slug")}
        />
        {errors.slug && (
          <p className="text-red-500 text-sm">{errors.slug.message}</p>
        )}
      </div>

      {/* Specs, in 5 numbered groups. The order here is the order on the product page. */}
      <div className="flex flex-col gap-4">
        <div>
          <h2 className="text-base font-bold">مشخصات محصول</h2>
          <p className="text-xs text-zinc-500 mt-1">
            فقط فیلدهای پر شده نمایش داده می‌شوند. موارد دارای برچسب «بالای
            صفحه» در بالای صفحه محصول هم نشان داده می‌شوند.
          </p>
        </div>
        {(() => {
          let n = 0;
          return FEATURE_GROUPS.map((group, gi) => (
            <fieldset
              key={group.title}
              className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 sm:p-4"
            >
              <legend className="flex items-center gap-2 px-2 text-sm font-bold">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-950 text-xs text-white">
                  {gi + 1}
                </span>
                {group.title}
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {group.items.map((item) => {
                  n += 1;
                  const num = (
                    <span className="text-zinc-400 tabular-nums">{n}.</span>
                  );
                  const top = TOP_OF_PAGE_FIELDS.includes(item) && (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">
                      بالای صفحه
                    </span>
                  );
                  if (item === "gender") {
                    return (
                      <div
                        key={item}
                        className="flex flex-col gap-1 text-xs text-zinc-500"
                      >
                        <label
                          htmlFor="gender"
                          className="flex items-center gap-1.5"
                        >
                          {num} جنسیت {top}
                        </label>
                        <select
                          id="gender"
                          className="border rounded-md p-2 w-full bg-white text-sm text-zinc-900"
                          {...register("gender")}
                          defaultValue={existingProduct?.gender ?? ""}
                        >
                          <option value="">بدون جنسیت (اختیاری)</option>
                          <option value="men">مردانه</option>
                          <option value="women">زنانه</option>
                          <option value="kids">بچگانه</option>
                          <option value="set">ست</option>
                        </select>
                      </div>
                    );
                  }
                  const info = [...TYPED_FEATURES, ...SPEC_FEATURES].find(
                    (x) => x.field === item,
                  )!;
                  const wide =
                    item === "specOtherFeatures" ||
                    item === "specWarrantyItems";
                  return (
                    <div
                      key={item}
                      className={`flex flex-col gap-1 text-xs text-zinc-500 ${
                        wide ? "sm:col-span-2" : ""
                      }`}
                    >
                      <label
                        htmlFor={item}
                        className="flex items-center gap-1.5"
                      >
                        {num} {info.label} {top}
                      </label>
                      <input
                        id={item}
                        placeholder={info.hint}
                        className="border rounded-md p-2 w-full bg-white text-sm text-zinc-900"
                        {...register(item)}
                      />
                    </div>
                  );
                })}
              </div>
            </fieldset>
          ));
        })()}
      </div>

      {/* Old free-text features that match no field above. Shown only when a product has some, so they are not lost. */}
      {Boolean(existingProduct && getValues("features")?.trim()) && (
        <label className="flex flex-col gap-1 text-xs text-zinc-500">
          ویژگی‌های قدیمی (هر خط یک ویژگی؛ برای حذف، متن را پاک کنید)
          <textarea
            className="border rounded-md p-2 w-full text-sm text-zinc-900"
            rows={4}
            {...register("features")}
          />
        </label>
      )}

      <AdminDescriptionField
        registration={register("description")}
        getValue={() => getValues("description") ?? ""}
        setValue={(value) =>
          setValue("description", value, { shouldDirty: true })
        }
      />

      {/* FAQ: shown in the "پرسش‌های متداول" tab of the product page */}
      <fieldset className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3 sm:p-4">
        <legend className="px-2 text-sm font-bold">
          پرسش‌های متداول محصول
        </legend>
        <p className="text-xs text-zinc-500">
          فقط پرسش‌هایی که هم سوال و هم پاسخ دارند ذخیره می‌شوند. اگر هیچ پرسشی
          نباشد، تب پرسش‌های متداول در صفحه محصول نمایش داده نمی‌شود.
        </p>
        {faqFields.map((field, i) => (
          <div
            key={field.id}
            className="flex flex-col gap-2 rounded-md border bg-white p-3"
          >
            <div className="flex items-center justify-between text-xs text-zinc-500">
              <label htmlFor={`faq-q-${i}`}>سوال {i + 1}</label>
              <button
                type="button"
                onClick={() => removeFaq(i)}
                aria-label={`حذف پرسش ${i + 1}`}
                className="flex items-center gap-1 text-red-500"
              >
                <Trash2 size={14} aria-hidden="true" />
                حذف
              </button>
            </div>
            <input
              id={`faq-q-${i}`}
              placeholder="مثلا: آیا این ساعت ضد آب است؟"
              className="border rounded-md p-2 w-full text-sm"
              {...register(`faqs.${i}.question` as const)}
            />
            <label htmlFor={`faq-a-${i}`} className="text-xs text-zinc-500">
              پاسخ {i + 1}
            </label>
            <textarea
              id={`faq-a-${i}`}
              rows={3}
              placeholder="پاسخ"
              className="border rounded-md p-2 w-full text-sm leading-7"
              {...register(`faqs.${i}.answer` as const)}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => appendFaq({ question: "", answer: "" })}
          className="flex w-fit items-center gap-1 text-sm underline"
        >
          <Plus size={14} aria-hidden="true" />
          افزودن پرسش
        </button>
      </fieldset>

      <div className="flex gap-3">
        <div className="flex-1">
          <Controller
            name="price"
            control={control}
            render={({ field }) => (
              <PriceInput
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="قیمت (تومان)"
              />
            )}
          />
          {errors.price && (
            <p className="text-red-500 text-sm">{errors.price.message}</p>
          )}
        </div>
        <div className="flex-1">
          <Controller
            name="offer"
            control={control}
            render={({ field }) => (
              <PriceInput
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="قیمت قبل از تخفیف (اختیاری)"
              />
            )}
          />
        </div>
      </div>

      <div>
        <select
          aria-label="دسته بندی"
          className="border rounded-md p-2 w-full"
          {...register("categoryId")}
          defaultValue={existingProduct?.categoryId ?? ""}
        >
          <option value="" disabled>
            انتخاب دسته بندی
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {errors.categoryId && (
          <p className="text-red-500 text-sm">{errors.categoryId.message}</p>
        )}
      </div>

      <select
        aria-label="برند"
        className="border rounded-md p-2 w-full"
        {...register("brandId")}
        defaultValue={existingProduct?.brandId ?? ""}
      >
        <option value="">بدون برند (اختیاری)</option>
        {brands.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </select>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          {...register("inStock")}
          defaultChecked={existingProduct ? existingProduct.inStock : true}
        />
        موجود در انبار
      </label>

      <div className="flex flex-col gap-4">
        <p className="font-medium">رنگ ها و تصاویر</p>
        {fields.map((field, index) => (
          <div
            key={field.id}
            className="flex flex-col gap-3 border rounded-md p-3"
          >
            <div className="flex gap-2 items-center">
              <input
                type="color"
                aria-label={`رنگ نوع ${index + 1}`}
                className="w-12 h-10 border rounded-md shrink-0"
                {...register(`variants.${index}.color` as const)}
              />
              <label className="flex-1 border border-dashed rounded-md p-2 text-sm text-center cursor-pointer hover:bg-zinc-50 flex items-center justify-center gap-2">
                {uploadingIndex === index ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    در حال آپلود...
                  </>
                ) : (
                  <>
                    <Upload size={16} />
                    انتخاب تصویر (چند فایل مجاز است)
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  disabled={uploadingIndex === index}
                  onChange={(e) => handleFilesSelected(index, e.target.files)}
                />
              </label>
              {fields.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveVariant(index)}
                  className="text-red-500 px-2 shrink-0"
                >
                  حذف رنگ
                </button>
              )}
            </div>

            {variantImages[index]?.length > 0 && (
              <ul className="flex flex-col gap-2">
                {variantImages[index].map((url, imgIndex) => (
                  <li key={url + imgIndex} className="flex items-center gap-2">
                    <div className="relative w-16 h-16 rounded-md overflow-hidden border shrink-0">
                      <Image src={url} alt="" fill className="object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index, imgIndex)}
                        aria-label={`حذف تصویر ${imgIndex + 1}`}
                        className="absolute top-0.5 left-0.5 bg-black/60 rounded-full p-0.5"
                      >
                        <X
                          size={12}
                          className="text-white"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                    <div className="flex flex-col gap-0.5 grow min-w-0">
                      <input
                        value={imageAlts[url] ?? ""}
                        onChange={(e) =>
                          setImageAlts((prev) => ({
                            ...prev,
                            [url]: e.target.value,
                          }))
                        }
                        maxLength={125}
                        placeholder="متن جایگزین (Alt) این تصویر"
                        aria-label={`متن جایگزین تصویر ${imgIndex + 1} رنگ ${index + 1}`}
                        className="border rounded-md p-2 w-full text-sm"
                      />
                      <span className="text-xs text-zinc-500">
                        {Array.from(imageAlts[url] ?? "").length} / 125 — اگر
                        خالی بماند نام محصول استفاده می‌شود
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
        {errors.variants?.root && (
          <p className="text-red-500 text-sm">{errors.variants.root.message}</p>
        )}
        <button
          type="button"
          onClick={handleAppendVariant}
          className="text-sm underline w-fit"
        >
          + افزودن رنگ دیگر
        </button>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || uploadingIndex !== null}
        className="bg-zinc-950 text-white rounded-md p-2 disabled:opacity-50 mt-2"
      >
        {isEditMode ? "ذخیره تغییرات" : "افزودن محصول"}
      </button>
    </form>
  );
};

export default AdminProductForm;
