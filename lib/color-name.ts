// Approximate Persian name for a hex colour, used for accessible labels on colour swatches.
const PALETTE: { name: string; rgb: [number, number, number] }[] = [
  { name: "مشکی", rgb: [0, 0, 0] },
  { name: "سفید", rgb: [255, 255, 255] },
  { name: "خاکستری", rgb: [128, 128, 128] },
  { name: "نقره‌ای", rgb: [192, 192, 192] },
  { name: "قرمز", rgb: [220, 38, 38] },
  { name: "نارنجی", rgb: [249, 115, 22] },
  { name: "زرد", rgb: [250, 204, 21] },
  { name: "طلایی", rgb: [212, 175, 55] },
  { name: "سبز", rgb: [22, 163, 74] },
  { name: "سبز تیره", rgb: [20, 83, 45] },
  { name: "آبی", rgb: [37, 99, 235] },
  { name: "سرمه‌ای", rgb: [23, 37, 84] },
  { name: "فیروزه‌ای", rgb: [20, 184, 166] },
  { name: "بنفش", rgb: [147, 51, 234] },
  { name: "صورتی", rgb: [236, 72, 153] },
  { name: "قهوه‌ای", rgb: [120, 72, 36] },
  { name: "بژ", rgb: [225, 205, 170] },
  { name: "رزگلد", rgb: [183, 110, 121] },
];

export function colorName(value: string): string {
  const hex = value.trim().replace(/^#/, "");
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((c) => c + c)
          .join("")
      : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return value;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  let best = PALETTE[0];
  let bestDist = Infinity;
  for (const p of PALETTE) {
    const d = (p.rgb[0] - r) ** 2 + (p.rgb[1] - g) ** 2 + (p.rgb[2] - b) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = p;
    }
  }
  return best.name;
}
