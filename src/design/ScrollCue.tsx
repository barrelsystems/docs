import type { CSSProperties } from "react";
import ChevronDownIcon from "./icons/ChevronDownIcon";
import { cn } from "cn";

/** Decorative overflow hint; the containing viewport owns scrolling and edge visibility. */
export function ScrollCue({
  edge,
  className,
  style,
}: {
  edge: "top" | "bottom";
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      style={style}
      aria-hidden="true"
      data-scroll-cue={edge}
      className={cn(
        "from-panel pointer-events-none absolute inset-x-0 z-10 flex h-7 justify-center to-transparent",
        edge === "top" ? "top-0 bg-linear-to-b pt-1" : "bottom-0 items-end bg-linear-to-t pb-1",
        className,
      )}
    >
      <ChevronDownIcon
        className={cn(
          "size-2.5 text-secondary/60 [&_path]:stroke-1",
          edge === "top" && "rotate-180",
        )}
      />
    </div>
  );
}
