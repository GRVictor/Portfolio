import type { SVGProps } from "react";

/** Two interlocking strokes: the shared symbol for the Code Strokes identity. */
export function BrandMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true" focusable="false" {...props}>
      <path d="M80 14H40L14 40L40 66H52L64 54H46L32 40L46 26H68Z M20 86H60L86 60L60 34H48L36 46H54L68 60L54 74H32Z" />
    </svg>
  );
}
