"use client";

import { useLayoutEffect, useRef } from "react";
import { toLatinDigits } from "@/lib/bidi";

type Props = {
  name?: string;
  value: unknown;
  onChange: (value: number | "") => void;
  onBlur?: () => void;
  placeholder?: string;
  ariaLabel?: string;
};

const format = (value: unknown): string => {
  if (value === undefined || value === null || value === "") return "";
  const number = Number(value);
  return Number.isFinite(number) ? number.toLocaleString("en-US") : "";
};

// Shows 24,200,000 while typing; the form still receives the plain number 24200000
const PriceInput = ({
  name,
  value,
  onChange,
  onBlur,
  placeholder,
  ariaLabel,
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const caretDigits = useRef<number | null>(null);

  // keep the cursor next to the same digit after commas are added or removed
  useLayoutEffect(() => {
    const el = inputRef.current;
    const target = caretDigits.current;
    if (!el || target === null || document.activeElement !== el) return;

    let position = 0;
    let seen = 0;
    while (position < el.value.length && seen < target) {
      if (/\d/.test(el.value[position])) seen++;
      position++;
    }
    el.setSelectionRange(position, position);
    caretDigits.current = null;
  });

  return (
    <div className="relative">
      <input
        ref={inputRef}
        name={name}
        dir="ltr"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        value={format(value)}
        onBlur={onBlur}
        onChange={(e) => {
          const raw = toLatinDigits(e.target.value);
          const caret = e.target.selectionStart ?? raw.length;
          caretDigits.current = raw.slice(0, caret).replace(/\D/g, "").length;

          const digits = raw.replace(/\D/g, "");
          onChange(digits ? Number(digits) : "");
        }}
        className="border rounded-md p-2 pr-16 w-full text-left"
      />
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-zinc-400">
        تومان
      </span>
    </div>
  );
};

export default PriceInput;
