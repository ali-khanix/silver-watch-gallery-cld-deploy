"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { ChevronDown } from "lucide-react";
import type { SpecGroup } from "@/lib/product-features";

type Faq = { question: string; answer: string };

const VISIBLE_SPEC_ROWS = 5;

// Tabs: «مشخصات محصول» and «پرسش‌های متداول» (the FAQ tab only exists when there are questions).
// The specs panel shows the first 5 rows and the rest open with a button. Hidden content
// stays in the page (display:none), so search engines still read it.
const ProductTabs = ({
  specGroups,
  faqs,
}: {
  specGroups: SpecGroup[];
  faqs: Faq[];
}) => {
  const baseId = useId();
  const tabs = [
    ...(specGroups.length > 0 ? [{ key: "specs", label: "مشخصات محصول" }] : []),
    ...(faqs.length > 0 ? [{ key: "faq", label: "پرسش‌های متداول" }] : []),
  ];
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);

  if (tabs.length === 0) return null;

  const current = tabs[Math.min(active, tabs.length - 1)].key;
  const tabId = (k: string) => `${baseId}-tab-${k}`;
  const panelId = (k: string) => `${baseId}-panel-${k}`;

  // the page is right-to-left: ArrowLeft goes to the next tab, ArrowRight to the previous
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    let next = -1;
    if (e.key === "ArrowLeft") next = (active + 1) % tabs.length;
    else if (e.key === "ArrowRight")
      next = (active - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    if (next === -1) return;
    e.preventDefault();
    setActive(next);
    document.getElementById(tabId(tabs[next].key))?.focus();
  };

  const totalRows = specGroups.reduce((n, g) => n + g.rows.length, 0);
  const hiddenCount = Math.max(0, totalRows - VISIBLE_SPEC_ROWS);
  let rowIndex = 0;

  return (
    <div className="mx-3 sm:mx-0 mt-12 lg:mt-16">
      <div className="max-w-xl mx-auto border border-zinc-200 rounded-2xl p-4 sm:p-6">
        <div
          role="tablist"
          aria-label="اطلاعات محصول"
          className="flex gap-6 border-b border-zinc-200 mb-4"
        >
          {tabs.map((t, i) => {
            const selected = i === active;
            return (
              <button
                key={t.key}
                id={tabId(t.key)}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={panelId(t.key)}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={onKeyDown}
                className={`-mb-px pb-3 text-base font-bold border-b-2 cursor-pointer transition-colors ${
                  selected
                    ? "border-zinc-950 text-zinc-950"
                    : "border-transparent text-zinc-500 hover:text-zinc-800"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {specGroups.length > 0 && (
          <div
            role="tabpanel"
            id={panelId("specs")}
            aria-labelledby={tabId("specs")}
            hidden={current !== "specs"}
          >
            <div className="flex flex-col gap-6">
              {specGroups.map((group, gi) => {
                const rows = group.rows.map((row) => ({
                  row,
                  hidden: !expanded && rowIndex++ >= VISIBLE_SPEC_ROWS,
                }));
                const allHidden = rows.every((r) => r.hidden);
                return (
                  <section
                    key={group.title}
                    aria-labelledby={`${baseId}-group-${gi}`}
                    hidden={allHidden}
                  >
                    <h3
                      id={`${baseId}-group-${gi}`}
                      className="text-sm font-bold text-zinc-900 mb-1"
                    >
                      {group.title}
                    </h3>
                    <dl className="flex flex-col">
                      {rows.map(({ row, hidden }, i) => (
                        <div
                          key={row.label + i}
                          hidden={hidden}
                          className="flex items-start gap-4 py-3 border-b border-zinc-100 last:border-none"
                        >
                          {row.label && (
                            <dt className="text-sm text-zinc-500 w-36 shrink-0">
                              {row.label}
                            </dt>
                          )}
                          <dd className="text-sm font-medium text-zinc-900">
                            {row.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                );
              })}
            </div>
            {hiddenCount > 0 && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                className="mt-4 flex items-center gap-1 text-sm font-medium text-zinc-900 cursor-pointer hover:text-zinc-600"
              >
                {expanded ? "نمایش کمتر" : `نمایش بیشتر (${hiddenCount} مورد)`}
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className={`transition-transform ${expanded ? "rotate-180" : ""}`}
                />
              </button>
            )}
          </div>
        )}

        {faqs.length > 0 && (
          <div
            role="tabpanel"
            id={panelId("faq")}
            aria-labelledby={tabId("faq")}
            hidden={current !== "faq"}
            className="flex flex-col"
          >
            {faqs.map((faq, i) => (
              <details
                key={i}
                className="group border-b border-zinc-100 last:border-none py-3"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-zinc-900 [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="mt-2 text-sm leading-7 text-zinc-600 whitespace-pre-line">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductTabs;
