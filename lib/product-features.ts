// Features are stored as lines of text: "label: value"
// The six main features shown at the top of the product page, in this order:
//   جنسیت (built from the gender select), کشور سازنده, گارانتی, نوع موتور, نوع بند, سایز قاب

export const GENDER_FEATURE = "جنسیت";

export const GENDER_LABELS: Record<string, string> = {
  men: "مردانه",
  women: "زنانه",
  kids: "بچگانه",
  set: "ست",
};

// The five features typed in the admin form
export const TYPED_FEATURES = [
  { field: "featureCountry", label: "کشور سازنده", hint: "مثلا: ژاپن" },
  { field: "featureWarranty", label: "گارانتی", hint: "مثلا: 18 ماه" },
  { field: "featureMotorType", label: "نوع موتور", hint: "مثلا: کوارتز" },
  { field: "featureStrapType", label: "نوع بند", hint: "مثلا: سیلیکون" },
  { field: "featureCaseSize", label: "سایز قاب", hint: "مثلا: 44 میلی‌متر" },
] as const;

export type TypedFeatureField = (typeof TYPED_FEATURES)[number]["field"];

// The other specs typed in the admin form. They appear in the "مشخصات محصول" table.
export const SPEC_FEATURES = [
  { field: "specBrandName", label: "نام برند", hint: "مثلا: لوسین روشا" },
  { field: "specCollection", label: "کالکشن", hint: "مثلا: Premier" },
  { field: "specReference", label: "کد رفرنس", hint: "مثلا: R0423116004" },
  { field: "specAuthenticity", label: "اصالت برند", hint: "مثلا: سوئیس" },
  { field: "specCaseThickness", label: "ضخامت قاب", hint: "مثلا: 10 میلی‌متر" },
  { field: "specCaseShape", label: "شکل قاب", hint: "مثلا: گرد" },
  { field: "specCaseMaterial", label: "جنس بدنه", hint: "مثلا: استیل 316" },
  { field: "specGlass", label: "جنس شیشه", hint: "مثلا: کریستال ضد خش" },
  {
    field: "specWaterResistance",
    label: "میزان مقاومت در برابر آب",
    hint: "مثلا: 5 اتمسفر",
  },
  { field: "specDialColor", label: "رنگ صفحه", hint: "مثلا: مشکی" },
  { field: "specDialDesign", label: "طرح صفحه", hint: "مثلا: ساده" },
  { field: "specCaseColor", label: "رنگ قاب", hint: "مثلا: نقره‌ای" },
  { field: "specCaseFinish", label: "پرداخت بدنه", hint: "مثلا: براق" },
  { field: "specStrapColor", label: "رنگ بند", hint: "مثلا: قهوه‌ای" },
  { field: "specClasp", label: "نوع قفل", hint: "مثلا: دو تیغه" },
  { field: "specStyle", label: "استایل", hint: "مثلا: کلاسیک" },
  {
    field: "specCalendar",
    label: "تقویم و نوع آن",
    hint: "مثلا: روز و تاریخ میلادی",
  },
  {
    field: "specOtherFeatures",
    label: "امکانات دیگر",
    hint: "مثلا: کرونوگراف، نشانگر ذخیره شارژ",
  },
  {
    field: "specWarrantor",
    label: "گارانتی کننده در ایران",
    hint: "مثلا: شرکت ...",
  },
  {
    field: "specWarrantyItems",
    label: "موارد گارانتی",
    hint: "مثلا: کارکرد موتور و ضد آب بودن",
  },
] as const;

export type SpecFeatureField = (typeof SPEC_FEATURES)[number]["field"];

type AnyFeatureField = TypedFeatureField | SpecFeatureField;
const ALL_TYPED_FEATURES: readonly {
  field: AnyFeatureField;
  label: string;
}[] = [...TYPED_FEATURES, ...SPEC_FEATURES];

const FIELD_INFO = Object.fromEntries(
  ALL_TYPED_FEATURES.map((f) => [f.field, f]),
) as Record<AnyFeatureField, { field: AnyFeatureField; label: string }>;

// Admin form + product page: the five groups and their order.
// "gender" is not a text input: it is the gender select (and the "جنسیت" line).
export type FeatureGroupItem = AnyFeatureField | "gender";
export const FEATURE_GROUPS: { title: string; items: FeatureGroupItem[] }[] = [
  {
    title: "مشخصات عمومی",
    items: [
      "specBrandName",
      "specCollection",
      "specReference",
      "gender",
      "specAuthenticity",
      "featureCountry",
    ],
  },
  {
    title: "مشخصات فنی",
    items: [
      "featureMotorType",
      "featureCaseSize",
      "specCaseThickness",
      "specCaseShape",
      "specCaseMaterial",
      "specGlass",
      "specWaterResistance",
    ],
  },
  {
    title: "طراحی و ظاهر",
    items: [
      "specDialColor",
      "specDialDesign",
      "specCaseColor",
      "specCaseFinish",
      "featureStrapType",
      "specStrapColor",
      "specClasp",
      "specStyle",
    ],
  },
  {
    title: "امکانات و قابلیت‌ها",
    items: ["specCalendar", "specOtherFeatures"],
  },
  {
    title: "گارانتی و خدمات",
    items: ["featureWarranty", "specWarrantor", "specWarrantyItems"],
  },
];

// Fields that are also shown at the top of the product page
export const TOP_OF_PAGE_FIELDS: FeatureGroupItem[] = [
  "gender",
  ...TYPED_FEATURES.map((t) => t.field),
];

// treats Arabic ي/ك as Persian ی/ک and ignores extra spaces
const normalizeLabel = (label: string) =>
  label
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\s\u200c]+/g, " ")
    .trim();

export const parseFeature = (feature: string) => {
  const index = feature.indexOf(":");
  if (index === -1)
    return { label: null as string | null, value: feature.trim() };
  return {
    label: feature.slice(0, index).trim() as string | null,
    value: feature.slice(index + 1).trim(),
  };
};

const findFeature = (features: string[], label: string): string | null => {
  const target = normalizeLabel(label);
  for (const line of features) {
    const { label: lineLabel, value } = parseFeature(line);
    if (lineLabel && value && normalizeLabel(lineLabel) === target)
      return value;
  }
  return null;
};

// Warranty text for the buy box (e.g. "18 ماه"), or null when the product has none
export function getWarranty(product: { features: string[] }): string | null {
  return findFeature(product.features ?? [], "گارانتی");
}

export type KeyFeature = { label: string | null; value: string };

// The list shown at the top of the product page
export function getKeyFeatures(product: {
  features: string[];
  gender: string | null;
}): KeyFeature[] {
  const features = product.features ?? [];
  const result: KeyFeature[] = [];

  const gender =
    findFeature(features, GENDER_FEATURE) ??
    (product.gender ? (GENDER_LABELS[product.gender] ?? null) : null);
  if (gender) result.push({ label: GENDER_FEATURE, value: gender });

  let typedFound = 0;
  for (const { label } of TYPED_FEATURES) {
    const value = findFeature(features, label);
    if (value) {
      result.push({ label, value });
      typedFound++;
    }
  }

  // products saved before the fixed fields existed: keep showing their first features
  if (typedFound === 0) {
    const genderLabel = normalizeLabel(GENDER_FEATURE);
    const old = features
      .map(parseFeature)
      .filter(
        (f) => f.value && !(f.label && normalizeLabel(f.label) === genderLabel),
      )
      .slice(0, 6 - result.length);
    old.forEach((f) => result.push({ label: f.label, value: f.value }));
  }

  return result;
}

type FormFeatureFields = {
  features: string;
} & Record<AnyFeatureField, string>;

// Admin form: stored lines -> the typed inputs (main + specs); unknown old lines stay in `features`
export function splitFeatures(
  features: string[],
  gender: string | null | undefined,
): FormFeatureFields {
  const out: FormFeatureFields = {
    features: "",
    featureCountry: "",
    featureWarranty: "",
    featureMotorType: "",
    featureStrapType: "",
    featureCaseSize: "",
    ...(Object.fromEntries(SPEC_FEATURES.map((f) => [f.field, ""])) as Record<
      SpecFeatureField,
      string
    >),
  };
  const extras: string[] = [];

  for (const line of features ?? []) {
    const { label, value } = parseFeature(line);
    const normalized = label ? normalizeLabel(label) : "";
    const typed = ALL_TYPED_FEATURES.find(
      (t) => normalizeLabel(t.label) === normalized,
    );

    if (typed && !out[typed.field]) {
      out[typed.field] = value;
    } else if (normalized === normalizeLabel(GENDER_FEATURE) && gender) {
      // rebuilt from the gender select on save
    } else {
      extras.push(line);
    }
  }

  out.features = extras.join("\n");
  return out;
}

// Admin form -> the lines that are stored, in display order
export function buildFeatures(
  input: { gender?: string | null; features?: string | null } & Partial<
    Record<AnyFeatureField, string | null | undefined>
  >,
): string[] {
  const lines: string[] = [];
  const usedLabels = new Set<string>();

  for (const group of FEATURE_GROUPS) {
    for (const item of group.items) {
      if (item === "gender") {
        if (input.gender && GENDER_LABELS[input.gender]) {
          lines.push(`${GENDER_FEATURE}: ${GENDER_LABELS[input.gender]}`);
          usedLabels.add(normalizeLabel(GENDER_FEATURE));
        }
        continue;
      }
      const { field, label } = FIELD_INFO[item];
      const value = (input[field] ?? "").trim();
      if (value) {
        lines.push(`${label}: ${value}`);
        usedLabels.add(normalizeLabel(label));
      }
    }
  }

  (input.features ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .forEach((line) => {
      const { label } = parseFeature(line);
      // do not repeat a feature that already has its own input
      if (label && usedLabels.has(normalizeLabel(label))) return;
      lines.push(line);
    });

  return lines;
}

export type SpecRow = { label: string; value: string };
export type SpecGroup = { title: string; rows: SpecRow[] };

// The "مشخصات محصول" table: grouped, in the same order as the admin form.
// Old free-text lines that match no field go to a last group so nothing is hidden.
export function getGroupedSpecs(product: {
  features: string[];
  gender: string | null;
}): SpecGroup[] {
  const features = product.features ?? [];
  const known = new Set<string>([normalizeLabel(GENDER_FEATURE)]);
  const groups: SpecGroup[] = [];

  for (const group of FEATURE_GROUPS) {
    const rows: SpecRow[] = [];
    for (const item of group.items) {
      if (item === "gender") {
        const value =
          findFeature(features, GENDER_FEATURE) ??
          (product.gender ? (GENDER_LABELS[product.gender] ?? null) : null);
        if (value) rows.push({ label: GENDER_FEATURE, value });
        continue;
      }
      const { label } = FIELD_INFO[item];
      known.add(normalizeLabel(label));
      const value = findFeature(features, label);
      if (value) rows.push({ label, value });
    }
    if (rows.length) groups.push({ title: group.title, rows });
  }

  const others: SpecRow[] = [];
  for (const line of features) {
    const { label, value } = parseFeature(line);
    if (!value) continue;
    if (label && known.has(normalizeLabel(label))) continue;
    others.push({ label: label ?? "", value });
  }
  if (others.length) groups.push({ title: "سایر مشخصات", rows: others });

  return groups;
}
