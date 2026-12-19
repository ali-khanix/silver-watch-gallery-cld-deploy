"use client";

import { useRef, useState } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { Eye, Link2 } from "lucide-react";
import RichDescription from "@/components/RichDescription";
import { normalizeLinkUrl } from "@/lib/rich-text";

type Props = {
  registration: UseFormRegisterReturn;
  getValue: () => string;
  setValue: (value: string) => void;
};

const INTERNAL_SUGGESTIONS = ["/products", "/brands", "/offers", "/call-us"];

const AdminDescriptionField = ({ registration, getValue, setValue }: Props) => {
  const {
    ref: registerRef,
    onChange: registerOnChange,
    ...registerRest
  } = registration;

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const selectionRef = useRef({ start: 0, end: 0 });

  const [linkOpen, setLinkOpen] = useState(false);
  const [linkText, setLinkText] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [error, setError] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewText, setPreviewText] = useState("");

  const openLinkPanel = () => {
    const el = textareaRef.current;
    const value = getValue();
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? start;
    selectionRef.current = { start, end };

    // selected text becomes the link text
    setLinkText(value.slice(start, end));
    setLinkUrl("");
    setError("");
    setLinkOpen(true);
  };

  const insertLink = () => {
    const text = linkText.replace(/[\[\]]/g, "").trim();
    let url = linkUrl.trim();

    if (!text) return setError("متن لینک را وارد کنید");
    if (/^www\./i.test(url)) url = `https://${url}`;
    if (/[\s)]/.test(url) || !normalizeLinkUrl(url)) {
      return setError(
        "آدرس باید با / (لینک داخلی) یا https:// (لینک خارجی) شروع شود و فاصله یا پرانتز بسته نداشته باشد",
      );
    }

    const current = getValue();
    const { start, end } = selectionRef.current;
    const markup = `[${text}](${url})`;
    const next = current.slice(0, start) + markup + current.slice(end);

    setValue(next);
    if (previewOpen) setPreviewText(next);
    setLinkOpen(false);

    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      const position = start + markup.length;
      el.setSelectionRange(position, position);
    });
  };

  const togglePreview = () => {
    setPreviewText(getValue());
    setPreviewOpen((open) => !open);
  };

  const buttonClass =
    "flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm hover:bg-zinc-100 cursor-pointer";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <button type="button" onClick={openLinkPanel} className={buttonClass}>
          <Link2 size={15} />
          افزودن لینک
        </button>
        <button type="button" onClick={togglePreview} className={buttonClass}>
          <Eye size={15} />
          {previewOpen ? "بستن پیش‌نمایش" : "پیش‌نمایش"}
        </button>
      </div>

      {linkOpen && (
        <div className="flex flex-col gap-2 rounded-md border bg-zinc-50 p-3">
          <input
            value={linkText}
            onChange={(e) => setLinkText(e.target.value)}
            placeholder="متن لینک (مثلا: ساعت‌های مردانه لوسین روشا)"
            aria-label="متن لینک"
            className="border rounded-md p-2 w-full bg-white"
          />
          <input
            dir="ltr"
            list="internal-link-suggestions"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault(); // do not submit the product form
                insertLink();
              }
            }}
            placeholder="/products/slug  یا  https://example.com"
            aria-label="آدرس لینک"
            className="border rounded-md p-2 w-full bg-white"
          />
          <datalist id="internal-link-suggestions">
            {INTERNAL_SUGGESTIONS.map((path) => (
              <option key={path} value={path} />
            ))}
          </datalist>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={insertLink}
              className="rounded-md bg-zinc-950 px-3 py-1.5 text-sm text-white hover:bg-zinc-800 cursor-pointer"
            >
              درج لینک
            </button>
            <button
              type="button"
              onClick={() => setLinkOpen(false)}
              className={buttonClass}
            >
              انصراف
            </button>
          </div>
        </div>
      )}

      <textarea
        placeholder="توضیحات کامل"
        aria-label="توضیحات کامل"
        className="border rounded-md p-2 w-full leading-7"
        rows={8}
        {...registerRest}
        ref={(el) => {
          registerRef(el);
          textareaRef.current = el;
        }}
        onChange={(e) => {
          registerOnChange(e);
          if (previewOpen) setPreviewText(e.target.value);
        }}
      />
      <p className="text-xs text-zinc-500">
        برای پاراگراف جدید یک خط خالی بگذارید. لینک‌ها به شکل [متن](آدرس) ذخیره
        می‌شوند.
      </p>

      {previewOpen && (
        <div className="rounded-md border bg-white p-3">
          <p className="mb-2 text-xs text-zinc-400">پیش‌نمایش</p>
          {previewText.trim() ? (
            <RichDescription
              text={previewText}
              className="text-zinc-600 leading-8 text-sm"
            />
          ) : (
            <p className="text-sm text-zinc-400">توضیحاتی وارد نشده است</p>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDescriptionField;
