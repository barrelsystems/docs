import { activeSection } from "../lib/active-section";
import { guardBrowserCallback } from "../lib/browser";

class ReadingOutline extends HTMLElement {
  private frame = 0;
  private requestedId: string | undefined;
  private events: AbortController | undefined;

  connectedCallback() {
    this.events = new AbortController();
    const options = { signal: this.events.signal, passive: true };

    window.addEventListener("scroll", this.schedule, options);
    window.addEventListener("resize", this.schedule, options);
    window.addEventListener("wheel", this.clearRequested, options);
    window.addEventListener("touchstart", this.clearRequested, options);
    window.addEventListener("keydown", this.clearRequested, options);
    this.addEventListener("click", this.select, { signal: this.events.signal });
    this.schedule();
  }

  disconnectedCallback() {
    this.events?.abort();
    cancelAnimationFrame(this.frame);
  }

  private clearRequested = () => {
    this.requestedId = undefined;
  };

  private select = (event: MouseEvent) => {
    const link =
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>("a[href^='#']")
        : null;

    if (!link) return;

    this.requestedId = decodeURIComponent(link.hash.slice(1));
    this.schedule();
  };

  private schedule = () => {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(
      guardBrowserCallback("reading outline update", () => this.update()),
    );
  };

  private update() {
    const links = [...this.querySelectorAll<HTMLAnchorElement>("a[href^='#']")];
    const sections = links.flatMap((link) => {
      const id = decodeURIComponent(link.hash.slice(1));
      const target = document.getElementById(id);

      return target ? [{ id, top: target.getBoundingClientRect().top }] : [];
    });
    const selected = activeSection({
      sections,
      readingLine:
        (document.querySelector(".page > header")?.getBoundingClientRect().height ?? 64) + 32,
      viewportHeight: innerHeight,
      atBottom:
        scrollY > 0 &&
        Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2,
      requestedId: this.requestedId,
    });

    for (const link of links) {
      if (decodeURIComponent(link.hash.slice(1)) === selected)
        link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
  }
}

customElements.define("barrel-reading-outline", ReadingOutline);
