import { gsap } from "gsap";
import { guardBrowserCallback } from "../lib/browser";

let media: gsap.MatchMedia | undefined;

function stopMotion() {
  media?.revert();
  media = undefined;
}

function enterArticle() {
  stopMotion();

  const article = document.querySelector<HTMLElement>(".main-pane main, .recovery-page main");

  if (!article) return;

  media = gsap.matchMedia();
  media.add(
    "(prefers-reduced-motion: no-preference)",
    () => {
      // Reading remains available before JavaScript and throughout route transitions.
      gsap.fromTo(
        article,
        { opacity: 0.85, y: 4 },
        {
          opacity: 1,
          y: 0,
          duration: 0.28,
          ease: "power2.out",
          clearProps: "opacity,transform",
        },
      );

      const choices = article.querySelectorAll(".sdk-choices > a, .start-paths > a");

      if (choices.length)
        gsap.fromTo(
          choices,
          { opacity: 0.65, y: 6 },
          {
            opacity: 1,
            y: 0,
            duration: 0.28,
            stagger: 0.04,
            ease: "power2.out",
            clearProps: "opacity,transform",
          },
        );
    },
    article,
  );
}

document.addEventListener(
  "astro:page-load",
  guardBrowserCallback("reading motion start", enterArticle),
);
document.addEventListener(
  "astro:before-swap",
  guardBrowserCallback("reading motion stop", stopMotion),
);
