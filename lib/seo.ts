import { stripLinks } from "@/lib/rich-text";

// Cleans text and cuts it to at most `max` characters (the "…" counts toward the limit)
export function toMetaDescription(
  text: string | null | undefined,
  max = 155,
): string {
  if (!text) return "";

  const clean = stripLinks(text) // "[text](url)" -> "text"
    .replace(/<[^>]*>/g, " ") // strip any HTML tags
    .replace(/\s+/g, " ") // collapse newlines and extra spaces
    .trim();

  // Array.from counts emoji as 1 character instead of 2
  const chars = Array.from(clean);
  if (chars.length <= max) return clean;

  const cut = chars.slice(0, max - 1).join("");
  const lastSpace = cut.lastIndexOf(" ");
  // cut at a word boundary so no word is split in half
  const base = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut;

  return base.replace(/[\s.,،؛:\-–]+$/, "") + "…";
}
