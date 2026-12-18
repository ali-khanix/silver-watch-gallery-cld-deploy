// Features are stored as lines of text: "label: value"
// The six main features shown at the top of the product page, in this order:
//   جنسیت (built from the gender select), کشور سازنده, گارانتی, نوع موتور, نوع بند, سایز قاب

export const GENDER_FEATURE = "جنسیت";

export const GENDER_LABELS: Record<string, string> = {
  men: "مردانه",
  women: "زنانه",
  kids: "بچگانه",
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
} & Record<TypedFeatureField, string>;

// Admin form: stored lines -> the five typed inputs + the "other features" textarea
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
  };
  const extras: string[] = [];

  for (const line of features ?? []) {
    const { label, value } = parseFeature(line);
    const normalized = label ? normalizeLabel(label) : "";
    const typed = TYPED_FEATURES.find(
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
    Record<TypedFeatureField, string | null | undefined>
  >,
): string[] {
  const lines: string[] = [];
  const usedLabels = new Set<string>();

  if (input.gender && GENDER_LABELS[input.gender]) {
    lines.push(`${GENDER_FEATURE}: ${GENDER_LABELS[input.gender]}`);
    usedLabels.add(normalizeLabel(GENDER_FEATURE));
  }

  for (const { field, label } of TYPED_FEATURES) {
    const value = (input[field] ?? "").trim();
    if (value) {
      lines.push(`${label}: ${value}`);
      usedLabels.add(normalizeLabel(label));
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
