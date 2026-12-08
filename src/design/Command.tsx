import { useRef } from "react";
import { ScrollCues } from "./ScrollCues";
import { Autocomplete } from "@base-ui/react/autocomplete";
import type { ComponentProps } from "react";
import { cn } from "cn";

/** Command-palette root; pair with CommandInput/List/Item below. */
export const Command = Autocomplete.Root;

/** Command input keeps DOM focus while Base UI exposes the active result to assistive technology. */
export function CommandInput({ className, ...props }: ComponentProps<typeof Autocomplete.Input>) {
  return (
    <Autocomplete.Input
      {...props}
      className={cn("min-w-0 flex-1 bg-transparent outline-none", className)}
    />
  );
}

export function CommandList({
  className,
  ref,
  ...props
}: ComponentProps<typeof Autocomplete.List>) {
  const scroll = useRef<HTMLDivElement>(null);

  return (
    <div className="relative w-full">
      <Autocomplete.List
        {...props}
        ref={(element) => {
          scroll.current = element;
          if (typeof ref === "function") return ref(element);
          if (ref) ref.current = element;
        }}
        className={cn(
          "flex max-h-[50dvh] w-full flex-col overflow-auto overscroll-contain scrollbar-none [&::-webkit-scrollbar]:hidden",
          className,
        )}
      />
      <ScrollCues viewport={scroll} />
    </div>
  );
}

export function CommandItem({ className, ...props }: ComponentProps<typeof Autocomplete.Item>) {
  return (
    <Autocomplete.Item
      {...props}
      className={cn(
        "flex w-full cursor-pointer justify-between px-3 py-3 text-left outline-none data-highlighted:bg-selected data-disabled:cursor-not-allowed data-disabled:opacity-40",
        className,
      )}
    />
  );
}
