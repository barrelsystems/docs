import { useEffect, useState } from "react";
import type { RefObject } from "react";
import { ScrollCue } from "./ScrollCue";

/** Measures the real viewport, including resized content and async list replacements. */
export function ScrollCues({ viewport }: { viewport: RefObject<HTMLElement | null> }) {
  const [edges, setEdges] = useState({ above: false, below: false, header: 0 });

  useEffect(() => {
    const element = viewport.current;

    if (!element) return;

    function measure() {
      if (!element) return;

      const next = {
        above: element.scrollTop > 2,
        below: element.scrollHeight - element.clientHeight - element.scrollTop > 2,
        header: element.querySelector("thead")?.getBoundingClientRect().height ?? 0,
      };

      setEdges((previous) =>
        previous.above === next.above &&
        previous.below === next.below &&
        previous.header === next.header
          ? previous
          : next,
      );
    }

    let frame: number | undefined;
    let child = element.firstElementChild;

    function scheduleMeasure() {
      if (frame !== undefined) return;

      frame = requestAnimationFrame(() => {
        frame = undefined;
        measure();
      });
    }

    const resize = new ResizeObserver(scheduleMeasure);

    resize.observe(element);
    if (child) resize.observe(child);

    const content = new MutationObserver(() => {
      if (element.firstElementChild !== child) {
        if (child) resize.unobserve(child);

        child = element.firstElementChild;
        if (child) resize.observe(child);
      }

      scheduleMeasure();
    });

    content.observe(element, { childList: true, subtree: true, characterData: true });
    element.addEventListener("scroll", scheduleMeasure, { passive: true });
    measure();

    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);

      resize.disconnect();
      content.disconnect();
      element.removeEventListener("scroll", scheduleMeasure);
    };
  }, [viewport]);

  return (
    <>
      {edges.above && <ScrollCue edge="top" style={{ top: edges.header }} />}
      {edges.below && <ScrollCue edge="bottom" />}
    </>
  );
}
