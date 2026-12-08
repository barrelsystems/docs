import * as Effect from "effect/Effect";
import { runClientEffect, reportBrowserError } from "../lib/browser";
import { trackDocumentation } from "../lib/analytics/client";
import { BrowserOperationError } from "../lib/errors";

class CopyPage extends HTMLElement {
  private requestController: AbortController | undefined;
  private resetTimer: ReturnType<typeof setTimeout> | undefined;

  disconnectedCallback() {
    clearTimeout(this.resetTimer);
    this.requestController?.abort();
  }

  connectedCallback() {
    if (this.dataset["ready"]) return;

    this.dataset["ready"] = "true";
    const button = this.querySelector("button");
    const label = this.querySelector("[data-copy-label]");
    const status = this.querySelector('[role="status"]');

    if (!button || !status || !label) return;

    const idleLabel = label.innerHTML;

    const handleCopyClick = async () => {
      const url = button.dataset["markdown"];

      if (!url) return;

      clearTimeout(this.resetTimer);
      status.textContent = "";
      button.disabled = true;
      label.textContent = "Copying…";
      button.dataset["state"] = "pending";

      const controller = new AbortController();

      this.requestController = controller;

      try {
        await runClientEffect(
          Effect.gen(function* () {
            const response = yield* Effect.tryPromise((signal) => fetch(url, { signal }));

            if (!response.ok) return yield* Effect.fail(new Error("Markdown unavailable"));

            const markdown = yield* Effect.tryPromise(() => response.text());

            yield* Effect.tryPromise(() => navigator.clipboard.writeText(markdown));
          }),
          { signal: controller.signal },
        );

        if (!this.isConnected) return;

        trackDocumentation("docs.content.copied", { kind: "page" });
        label.textContent = "Copied";
        button.dataset["state"] = "copied";
        status.textContent = "Page copied as Markdown.";
        this.resetTimer = setTimeout(() => {
          label.innerHTML = idleLabel;
          delete button.dataset["state"];
          status.textContent = "";
        }, 2000);
      } catch (cause) {
        if (controller.signal.aborted) return;

        reportBrowserError(new BrowserOperationError({ operation: "page copy", cause }));
        label.textContent = "Copy unavailable";
        button.dataset["state"] = "error";
        status.textContent =
          "Could not copy. Try again, or open Page formats and choose View as Markdown.";
      } finally {
        this.requestController = undefined;
        button.disabled = false;
      }
    };

    button.addEventListener("click", () => void handleCopyClick());
  }
}

customElements.define("barrel-copy-page", CopyPage);
