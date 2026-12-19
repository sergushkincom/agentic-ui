import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { COMPONENTS } from "../src/lib/registry.ts";
import { FIGMA_FRAMES, FIGMA_FRAME_URL, figmaFrameFor } from "../src/lib/figma-frames.ts";

describe("figma frames", () => {
  it("has an entry for every component and no extra slugs", () => {
    assert.deepEqual(Object.keys(FIGMA_FRAMES).sort(), COMPONENTS.map((component) => component.slug).sort());
  });

  it("links only to a single node in a Figma design file", () => {
    for (const [slug, url] of Object.entries(FIGMA_FRAMES)) {
      if (url === null) continue;
      assert.match(url, FIGMA_FRAME_URL, slug);
    }
  });

  it("never reuses one frame for two components", () => {
    const urls = Object.values(FIGMA_FRAMES).filter((url): url is string => url !== null);
    assert.equal(new Set(urls).size, urls.length);
  });

  it("accepts a real frame URL shape and rejects near misses", () => {
    const good = "https://www.figma.com/design/PFGpxEnitd5X3vbjdtsFVG/Figma-Engineering?node-id=12-34";
    assert.match(good, FIGMA_FRAME_URL);
    assert.match(`${good}&t=abc`, FIGMA_FRAME_URL);
    assert.doesNotMatch("https://www.figma.com/design/PFGpxEnitd5X3vbjdtsFVG/Figma-Engineering", FIGMA_FRAME_URL);
    assert.doesNotMatch("https://www.figma.com/board/PFGpxEnitd5X3vbjdtsFVG/x?node-id=1-2", FIGMA_FRAME_URL);
    assert.doesNotMatch("https://example.com/design/PFGpxEnitd5X3vbjdtsFVG/x?node-id=1-2", FIGMA_FRAME_URL);
  });

  it("returns null for a slug without a frame", () => {
    assert.equal(figmaFrameFor("not-a-component"), null);
  });

  it("is rendered in the shared component page header", () => {
    const page = readFileSync(new URL("../src/app/components/[slug]/page.tsx", import.meta.url), "utf8");
    assert.match(page, /<FigmaFrameLink slug=\{c\.slug\} name=\{c\.name\} \/>/);
  });

  it("reads the static JSON map and labels the link Open in Figma", () => {
    const json = JSON.parse(readFileSync(new URL("../src/data/figma-links.json", import.meta.url), "utf8")) as Record<
      string,
      string | null
    >;
    assert.deepEqual(json, FIGMA_FRAMES);
    const link = readFileSync(new URL("../src/components/site/figma-frame-link.tsx", import.meta.url), "utf8");
    assert.match(link, /Open in Figma/);
    assert.match(link, /if \(!href\) return null/);
  });
});
