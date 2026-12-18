"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

// Collapses long content to `collapsedHeight` px with a fade, plus a toggle button.
// The full content always stays in the DOM (good for SEO); the button only shows
// when the content is actually taller than the collapsed height.
const ExpandableContent = ({
  children,
  collapsedHeight = 160,
}: {
  children: ReactNode;
  collapsedHeight?: number;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setOverflowing(el.scrollHeight > collapsedHeight + 8);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [collapsedHeight]);

  const collapsed = overflowing && !expanded;

  return (
    <div>
      <div className="relative">
        <div
          ref={ref}
          className="overflow-hidden transition-[max-height] duration-300"
          style={{ maxHeight: collapsed ? collapsedHeight : undefined }}
        >
          {children}
        </div>
        {collapsed && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-zinc-100 to-transparent" />
        )}
      </div>
      {overflowing && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="mt-2 flex items-center gap-1 text-sm font-medium text-zinc-900 cursor-pointer hover:text-zinc-600"
        >
          {expanded ? "نمایش کمتر" : "نمایش بیشتر"}
          <ChevronDown
            size={16}
            className={`transition-transform ${expanded ? "rotate-180" : ""}`}
          />
        </button>
      )}
    </div>
  );
};

export default ExpandableContent;
