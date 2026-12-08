// Product descriptions are stored as plain text. Links use the format:
//   [link text](/products/some-slug)      internal link
//   [link text](https://example.com)      external link
// Blank line = new paragraph.

const SITE_HOSTS = ["silverwatchgallery.com", "www.silverwatchgallery.com"];
const LINK_PATTERN = /\[([^\]\n]+)\]\(([^)\s]+)\)/g;

export type DescriptionSegment =
  | { type: "text"; value: string }
  | { type: "link"; text: string; href: string; external: boolean };

// Only internal paths and http(s) URLs are allowed (blocks javascript:, data:, etc.)
export function normalizeLinkUrl(
  raw: string
): { href: string; external: boolean } | null {
  const url = raw.trim();
  if (!url || url.includes("\\")) return null;

  if (url.startsWith("/") && !url.startsWith("//")) {
    return { href: url, external: false };
  }

  if (/^https?:\/\//i.test(url)) {
    try {
      const parsed = new URL(url);
      if (SITE_HOSTS.includes(parsed.hostname)) {
        // a full link to our own site is treated as an internal link
        return {
          href: `${parsed.pathname}${parsed.search}${parsed.hash}`,
          external: false,
        };
      }
      return { href: parsed.href, external: true };
    } catch {
      return null;
    }
  }

  return null;
}

function parseInline(text: string): DescriptionSegment[] {
  const segments: DescriptionSegment[] = [];
  let last = 0;

  for (const match of text.matchAll(LINK_PATTERN)) {
    const index = match.index ?? 0;
    const link = normalizeLinkUrl(match[2]);

    if (index > last) {
      segments.push({ type: "text", value: text.slice(last, index) });
    }

    if (link) {
      segments.push({ type: "link", text: match[1], ...link });
    } else {
      // unsafe or invalid URL: show the original text, no link
      segments.push({ type: "text", value: match[0] });
    }
    last = index + match[0].length;
  }

  if (last < text.length) {
    segments.push({ type: "text", value: text.slice(last) });
  }
  return segments;
}

export function parseDescription(text: string): DescriptionSegment[][] {
  return text
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map(parseInline);
}

// For meta descriptions and structured data: "[text](url)" becomes "text"
export function stripLinks(text: string): string {
  return text.replace(LINK_PATTERN, "$1");
}
