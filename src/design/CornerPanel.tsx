import type { ReactNode } from "react";
import { cn } from "cn";

const LEG_POSITION = {
  "top-left": "top-[-0.7px] left-[-0.7px]",
  "top-right": "top-[-0.7px] right-[-0.7px] rotate-90",
  "bottom-left": "bottom-[-0.7px] left-[-0.7px] -rotate-90",
  "bottom-right": "bottom-[-0.7px] right-[-0.7px] rotate-180",
} as const;

function CornerLeg({ at, quiet }: { at: keyof typeof LEG_POSITION; quiet: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute ${quiet ? "size-1.5 opacity-65" : "size-3.5"} ${LEG_POSITION[at]}`}
      viewBox="0 0 14 14"
      fill="none"
    >
      <rect x="0" y="0" width="1.5" height="14" className="fill-corner" />
      <rect x="0" y="0" width="14" height="1.5" className="fill-corner" />
    </svg>
  );
}

/** Corners keep their stroke weight while the surrounding panel changes size. */
export function CornerPanel({
  children,
  className,
  quiet = false,
}: {
  children: ReactNode;
  className?: string;
  quiet?: boolean;
}) {
  return (
    <div className={cn("relative flex flex-col items-start gap-6 p-6", className)}>
      {children}
      <CornerRegistration quiet={quiet} />
    </div>
  );
}

/** Decorative registration corners for a positioned panel or control. */
export function CornerRegistration({ quiet = false }: { quiet?: boolean }) {
  return (
    <>
      <CornerLeg at="top-left" quiet={quiet} />
      <CornerLeg at="top-right" quiet={quiet} />
      <CornerLeg at="bottom-left" quiet={quiet} />
      <CornerLeg at="bottom-right" quiet={quiet} />
    </>
  );
}
