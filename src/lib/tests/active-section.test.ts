import { test } from "node:test";
import assert from "node:assert/strict";
import { activeSection } from "../active-section.ts";

await test("a selected final section remains active when the document cannot scroll it to the reading line", () => {
  assert.equal(
    activeSection({
      sections: [
        { id: "overview", top: -700 },
        { id: "release", top: -20 },
        { id: "early-access", top: 400 },
      ],
      readingLine: 96,
      viewportHeight: 900,
      atBottom: true,
      requestedId: "early-access",
    }),
    "early-access",
  );
});

await test("manual scrolling to the bottom selects the final section", () => {
  assert.equal(
    activeSection({
      sections: [
        { id: "release", top: -20 },
        { id: "early-access", top: 400 },
      ],
      readingLine: 96,
      viewportHeight: 900,
      atBottom: true,
    }),
    "early-access",
  );
});

await test("normal scrolling uses the heading above the reading line", () => {
  assert.equal(
    activeSection({
      sections: [
        { id: "overview", top: -400 },
        { id: "release", top: 60 },
        { id: "early-access", top: 500 },
      ],
      readingLine: 96,
      viewportHeight: 900,
      atBottom: false,
    }),
    "release",
  );
});
