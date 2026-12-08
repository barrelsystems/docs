import { trackDocumentation } from "../../lib/analytics/client";
import { documentationSection } from "../../lib/analytics/catalog";
import { useEffect, useId, useState } from "react";
import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Dialog } from "@base-ui/react/dialog";
import { navigate } from "astro:transitions/client";
import { CornerPanel } from "../../design/CornerPanel";
import { Command, CommandInput, CommandList, CommandItem } from "../../design/Command";
import { PressDialogTrigger } from "../../design/PressDialogTrigger";
import { backdropMotion, dialogMotion } from "../../design/motion/presets";
import SearchIcon from "../../design/icons/SearchIcon";
import CloseIcon from "../../design/icons/CloseIcon";
import ArrowRightIcon from "../../design/icons/ArrowRightIcon";
import { suggestedDocumentation } from "../../lib/search";
import { reportBrowserError } from "../../lib/browser";
import { useDocumentationSearch } from "./useDocumentationSearch";

function closeNavigationMenu() {
  document.querySelector<HTMLElement>("#starlight__sidebar:popover-open")?.hidePopover();
}

export default function SearchPalette() {
  const [client] = useState(
    () => new QueryClient({ queryCache: new QueryCache({ onError: reportBrowserError }) }),
  );

  return (
    <QueryClientProvider client={client}>
      <DocumentationCommand />
    </QueryClientProvider>
  );
}

function DocumentationCommand() {
  const triggerId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const search = useDocumentationSearch({ query, open });
  const searching = Boolean(query.trim());
  const pending = searching && (search.changing || search.isFetching);
  const matches = searching ? (pending ? [] : (search.data ?? [])) : suggestedDocumentation;

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (
        event.isComposing ||
        event.altKey ||
        event.repeat ||
        !(event.metaKey || event.ctrlKey) ||
        event.key.toLowerCase() !== "k"
      )
        return;
      if (document.querySelector('[role="dialog"]:not([data-ending-style]):not([hidden])') && !open)
        return;

      event.preventDefault();
      if (open) setOpen(false);
      else openSearch();
    }

    function closeOnNavigation() {
      setOpen(false);
    }

    window.addEventListener("keydown", shortcut);
    document.addEventListener("astro:before-preparation", closeOnNavigation);

    return () => {
      window.removeEventListener("keydown", shortcut);
      document.removeEventListener("astro:before-preparation", closeOnNavigation);
    };
  }, [open]);

  function openSearch() {
    closeNavigationMenu();
    trackDocumentation("docs.search.opened", {});
    setOpen(true);
  }

  async function openResult(url: string) {
    trackDocumentation("docs.search.result_opened", { section: documentationSection(url) });
    setOpen(false);

    try {
      await navigate(url);
    } catch (cause) {
      reportBrowserError(cause);
    }
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(value) => {
        if (value && !open) openSearch();
        else setOpen(value);
      }}
      triggerId={triggerId}
    >
      <PressDialogTrigger
        id={triggerId}
        onPress={openSearch}
        aria-keyshortcuts="Meta+K Control+K"
        className="flex h-8 w-40 items-center gap-2 rounded-control border border-border bg-canvas px-2.5 text-xs text-secondary transition-colors duration-80 corner-smooth hover:bg-primary/6 active:bg-primary/8 motion-reduce:transition-none min-[72rem]:mr-[max(48px,calc((100vw-520px-var(--sl-content-width))/2))] min-[72rem]:justify-self-end pointer-coarse:h-11 mobile:size-11 mobile:justify-center"
      >
        <SearchIcon className="size-3.5" />
        <span className="mobile:hidden">Search</span>
        <span className="sr-only min-[50rem]:hidden">Search documentation</span>
        <kbd
          aria-hidden="true"
          className="ml-auto font-quattro text-[11px] pointer-coarse:hidden mobile:hidden"
        >
          ⌘ K
        </kbd>
      </PressDialogTrigger>
      <Dialog.Portal>
        <Dialog.Backdrop className={`fixed inset-0 z-40 bg-canvas/60 ${backdropMotion}`} />
        <Dialog.Popup
          className={`fixed top-[18vh] left-1/2 z-50 w-[min(520px,calc(100vw-32px))] origin-top -translate-x-1/2 bg-panel font-quattro text-[13px] text-primary outline-none pointer-coarse:top-4 pointer-coarse:max-h-[calc(100dvh-32px)] mobile:top-4 mobile:max-h-[calc(100dvh-32px)] short-viewport:top-4 short-viewport:max-h-[calc(100dvh-32px)] ${dialogMotion}`}
        >
          <Command
            inline
            open
            autoHighlight="always"
            mode="none"
            items={matches.map((item) => item.url)}
            value={query}
            onValueChange={setQuery}
          >
            <CornerPanel quiet className="w-full gap-4 p-4">
              <Dialog.Title className="sr-only">Search documentation</Dialog.Title>
              <Dialog.Description className="sr-only">
                Find a guide or reference. Choose a result to open the page.
              </Dialog.Description>
              <div className="flex w-full items-center gap-3 border-b border-border pb-4">
                <SearchIcon className="size-4 text-secondary" />
                <CommandInput
                  aria-label="Search documentation"
                  placeholder="Search documentation…"
                  className="min-w-0 flex-1 border-0 bg-transparent p-0 outline-none focus:outline-none pointer-coarse:text-base mobile:text-base"
                />
                <Dialog.Close
                  aria-label="Close search"
                  className="flex size-7 items-center justify-center pointer-coarse:size-11 mobile:size-11"
                >
                  <CloseIcon className="size-3" />
                </Dialog.Close>
              </div>
              <p className="text-xs text-secondary" role="status" aria-live="polite">
                {pending ? "Searching…" : searching ? "RESULTS" : "GO TO"}
              </p>
              <CommandList
                aria-label="Documentation results"
                aria-busy={pending}
                className="pointer-coarse:max-h-[min(50dvh,calc(100dvh-220px))] mobile:max-h-[min(50dvh,calc(100dvh-220px))] short-viewport:max-h-[min(50dvh,calc(100dvh-220px))]"
              >
                {matches.map((item) => (
                  <CommandItem
                    value={item.url}
                    key={item.url}
                    onClick={() => void openResult(item.url)}
                  >
                    <span className="min-w-0">
                      <span className="block">{item.title}</span>
                      <span className="mt-1 block text-xs/5 text-secondary">{item.excerpt}</span>
                    </span>
                    <ArrowRightIcon className="size-4 shrink-0 text-secondary" />
                  </CommandItem>
                ))}
                {searching && !pending && !search.isError && matches.length === 0 && (
                  <p className="px-3 py-4 text-secondary">No matching documentation.</p>
                )}
              </CommandList>
              <p className="text-[11px] text-secondary pointer-coarse:hidden mobile:hidden">
                ↑ ↓ to navigate · Enter to open · Esc to close
              </p>
              {search.isError && (
                <p role="alert" className="text-negative">
                  Search is unavailable. Try another search or use the sidebar.
                </p>
              )}
            </CornerPanel>
          </Command>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
