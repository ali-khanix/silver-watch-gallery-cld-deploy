import { Fragment } from "react";
import Link from "next/link";
import { parseDescription } from "@/lib/rich-text";

const LINK_CLASS =
  "text-blue-700 underline underline-offset-4 hover:text-blue-900";

const RichDescription = ({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) => {
  const paragraphs = parseDescription(text);

  return (
    <div className={`space-y-3 ${className}`}>
      {paragraphs.map((segments, i) => (
        <p key={i} className="whitespace-pre-line">
          {segments.map((segment, j) => {
            if (segment.type === "text") {
              return <Fragment key={j}>{segment.value}</Fragment>;
            }
            if (segment.external) {
              return (
                <a
                  key={j}
                  href={segment.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={LINK_CLASS}
                >
                  {segment.text}
                </a>
              );
            }
            return (
              <Link key={j} href={segment.href} className={LINK_CLASS}>
                {segment.text}
              </Link>
            );
          })}
        </p>
      ))}
    </div>
  );
};

export default RichDescription;
