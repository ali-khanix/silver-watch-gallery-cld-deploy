import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import LtrText from "@/components/LtrText";
import { toLatinDigits } from "@/lib/bidi";

export type Crumb = {
  label: string;
  /** Leave empty for the current page (the last crumb). */
  href?: string;
};

type Props = {
  /** Trail WITHOUT the home crumb; "خانه" is added automatically. */
  items: Crumb[];
  className?: string;
  /** Set to false on private pages (cart, orders, account). */
  structuredData?: boolean;
};

const SITE_URL = "https://silverwatchgallery.com";

const Breadcrumbs = ({
  items,
  className = "",
  structuredData = true,
}: Props) => {
  const trail: Crumb[] = [{ label: "خانه", href: "/" }, ...items];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: toLatinDigits(crumb.label),
      // the last item may omit "item", Google reads it as the current page
      ...(crumb.href ? { item: `${SITE_URL}${crumb.href}` } : {}),
    })),
  };

  return (
    <nav aria-label="مسیر صفحه" className={className}>
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs sm:text-sm text-zinc-600">
        {trail.map((crumb, index) => {
          const isLast = index === trail.length - 1;

          return (
            <li
              key={`${crumb.label}-${index}`}
              className="flex items-center gap-1.5"
            >
              {isLast || !crumb.href ? (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={`truncate max-w-56 sm:max-w-sm ${
                    isLast ? "font-medium text-zinc-800" : ""
                  }`}
                >
                  <LtrText text={crumb.label} />
                </span>
              ) : (
                <Link
                  href={crumb.href}
                  className="hover:text-zinc-900 hover:underline"
                >
                  <LtrText text={crumb.label} />
                </Link>
              )}
              {!isLast && (
                <ChevronLeft
                  size={14}
                  aria-hidden="true"
                  className="shrink-0 text-zinc-300"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
