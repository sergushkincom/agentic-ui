import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

const read = (rel: string) => readFileSync(join(process.cwd(), rel), "utf8");

describe("preview viewport", () => {
  it("narrows the preview column to 375px and keeps that motion off when asked", () => {
    const css = read("src/app/globals.css");
    assert.match(css, /\.preview-canvas\s*\{[^}]*transition:\s*max-width 280ms/);
    assert.match(css, /\.preview-canvas\[data-preview-width="mobile"\]\s*\{[^}]*max-width:\s*375px/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\.preview-canvas \{\s*transition: none;/);
  });

  it("puts the switches on the component preview and the expanded frame", () => {
    const panel = read("src/app/components/demo-panel.tsx");
    assert.match(panel, /<PreviewSwitches viewport=\{viewport\} spread \/>/);
    assert.match(panel, /<PreviewCanvas viewport=\{viewport\}>/);
    assert.match(panel, /<PreviewStage[^>]*viewport=\{viewport\}/);

    const stage = read("src/components/site/preview-stage.tsx");
    assert.match(stage, /<PreviewSwitches viewport=\{viewport\} \/>/);
    assert.match(stage, /<PreviewCanvas viewport=\{viewport\} variant="stage">/);

    const hook = read("src/components/site/preview-viewport.tsx");
    assert.doesNotMatch(hook, /localStorage/);
    assert.doesNotMatch(hook, /documentElement\.setAttribute/);
  });
});
