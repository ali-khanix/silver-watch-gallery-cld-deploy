// Persian and Arabic-Indic digits -> Latin digits (۸۸۳۷ -> 8837)
export function toLatinDigits(text: string): string {
  return text.replace(/[۰-۹٠-٩]/g, (digit) => {
    const code = digit.charCodeAt(0);
    return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
  });
}

// Model codes such as "8837-1", "G-Shock", "1404/05/28": letters or digits joined by - – . /
// Inside right-to-left text the browser flips "8837-1" into "1-8837", so these
// codes must be displayed as their own left-to-right chunk.
const CODE_PATTERN = /[A-Za-z0-9]+(?:[-–./][A-Za-z0-9]+)+/g;

export type LtrPart = { value: string; ltr: boolean };

export function splitLtrCodes(text: string): LtrPart[] {
  const source = toLatinDigits(text);
  const parts: LtrPart[] = [];
  let last = 0;

  for (const match of source.matchAll(CODE_PATTERN)) {
    const index = match.index ?? 0;
    if (index > last) {
      parts.push({ value: source.slice(last, index), ltr: false });
    }
    parts.push({ value: match[0], ltr: true });
    last = index + match[0].length;
  }

  if (last < source.length) {
    parts.push({ value: source.slice(last), ltr: false });
  }
  return parts;
}

// Plain-text version for <title> and Open Graph titles:
// an invisible left-to-right mark (U+200E) before each code keeps it in order.
export function withLtrMarks(text: string): string {
  return toLatinDigits(text).replace(CODE_PATTERN, "\u200E$&");
}
