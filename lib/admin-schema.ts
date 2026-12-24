import { z } from "zod";
import { CATEGORY_GROUP_VALUES } from "./category-groups";

export const categoryFormSchema = z.object({
  name: z.string().min(1, "نام دسته بندی الزامی است"),
  slug: z
    .string()
    .min(1, "اسلاگ الزامی است")
    .regex(/^[a-z0-9-]+$/, "اسلاگ فقط حروف انگلیسی، عدد و خط تیره"),

  group: z.enum(CATEGORY_GROUP_VALUES).optional(),
});

export type CategoryFormInput = z.input<typeof categoryFormSchema>;
export type CategoryFormValues = z.output<typeof categoryFormSchema>;

export const productFormSchema = z.object({
  // SEO: <title> and <meta name="description"> of the product page (separate from name / description)
  metaTitle: z.string().max(120, "عنوان سئو حداکثر ۱۲۰ کاراکتر").optional(),
  metaDescription: z
    .string()
    .max(320, "توضیحات متا حداکثر ۳۲۰ کاراکتر")
    .optional(),
  name: z.string().min(1, "نام محصول الزامی است"),
  slug: z
    .string()
    .min(1, "اسلاگ الزامی است")
    .regex(/^[a-z0-9-]+$/, "اسلاگ فقط حروف انگلیسی، عدد و خط تیره"),
  shortDescription: z.string().optional(),
  description: z.string().optional(),
  features: z.string().optional(),
  featureCountry: z.string().optional(),
  featureWarranty: z.string().optional(),
  featureMotorType: z.string().optional(),
  featureStrapType: z.string().optional(),
  featureCaseSize: z.string().optional(),
  specBrandName: z.string().optional(),
  specCollection: z.string().optional(),
  specReference: z.string().optional(),
  specAuthenticity: z.string().optional(),
  specGlass: z.string().optional(),
  specWaterResistance: z.string().optional(),
  specCaseMaterial: z.string().optional(),
  specCaseColor: z.string().optional(),
  specCaseFinish: z.string().optional(),
  specCaseThickness: z.string().optional(),
  specDialColor: z.string().optional(),
  specStrapColor: z.string().optional(),
  specDialDesign: z.string().optional(),
  specCaseShape: z.string().optional(),
  specClasp: z.string().optional(),
  specCalendar: z.string().optional(),
  specStyle: z.string().optional(),
  specOtherFeatures: z.string().optional(),
  specWarrantor: z.string().optional(),
  specWarrantyItems: z.string().optional(),
  price: z.coerce.number().positive("قیمت باید مثبت باشد"),
  offer: z.coerce.number().optional(),
  gender: z.enum(["men", "women", "kids", "set"]).optional(),
  categoryId: z.string().min(1, "دسته بندی را انتخاب کنید"),
  brandId: z.string().optional(),
  inStock: z.boolean().optional(),
  faqs: z
    .array(
      z.object({
        question: z.string(),
        answer: z.string(),
      }),
    )
    .optional(),
  variants: z
    .array(
      z.object({
        color: z.string().min(1, "کد رنگ الزامی است"),
      }),
    )
    .min(1, "حداقل یک رنگ و تصویر اضافه کنید"),
});

export type ProductFormInput = z.input<typeof productFormSchema>;
export type ProductFormValues = z.output<typeof productFormSchema>;

export const brandFormSchema = z.object({
  name: z.string().min(1, "نام برند الزامی است"),
  nameEn: z.string().optional(),
  slug: z
    .string()
    .min(1, "اسلاگ الزامی است")
    .regex(/^[a-z0-9-]+$/, "اسلاگ فقط حروف انگلیسی، عدد و خط تیره"),
});

export type BrandFormValues = z.infer<typeof brandFormSchema>;

export const heroSlideFormSchema = z.object({
  link: z.string().optional(),
});
export type HeroSlideFormValues = z.infer<typeof heroSlideFormSchema>;
