import { guardBrowserCallback } from "../lib/browser";

const root = document.documentElement;
const hover = matchMedia("(any-hover: hover)");
let engaged = false;

function setEngaged(next: boolean) {
  if (next === engaged) return;

  engaged = next;
  root.toggleAttribute("data-scrollbar-engaged", next);
}

// Edge intent changes the native scrollbar's ink, never pointer handling or scroll travel.
document.addEventListener(
  "pointermove",
  guardBrowserCallback("native input pointermove", (event: PointerEvent) => {
    if (!hover.matches || event.pointerType === "touch") return;

    const page = document.scrollingElement ?? root;
    const nearRight = event.clientX >= innerWidth - 16;
    const nearBottom = event.clientY >= innerHeight - 16;

    setEngaged(
      (page.scrollHeight > page.clientHeight && nearRight) ||
        (page.scrollWidth > page.clientWidth && nearBottom),
    );
  }),
  { passive: true },
);
document.addEventListener(
  "pointerleave",
  guardBrowserCallback("native input pointerleave", () => setEngaged(false)),
);
window.addEventListener(
  "blur",
  guardBrowserCallback("native input blur", () => setEngaged(false)),
);
hover.addEventListener(
  "change",
  guardBrowserCallback("native input hover change", () => setEngaged(false)),
);
