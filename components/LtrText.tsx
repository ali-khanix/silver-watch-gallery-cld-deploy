import { Fragment } from "react";
import { splitLtrCodes } from "@/lib/bidi";

// Shows text with Latin digits, and keeps codes like 8837-1 in the right order
const LtrText = ({ text }: { text: string }) => (
  <>
    {splitLtrCodes(text).map((part, index) =>
      part.ltr ? (
        <bdi key={index} dir="ltr">
          {part.value}
        </bdi>
      ) : (
        <Fragment key={index}>{part.value}</Fragment>
      )
    )}
  </>
);

export default LtrText;
