import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

const read = (rel: string) => readFileSync(join(process.cwd(), rel), "utf8");

/** Same star as the agent chip. The dot is the person, and it is left off at 16 px. */
const STAR = "M6 0l1.4 4.6L12 6l-4.6 1.4L6 12 4.6 7.4 0 6l4.6-1.4z";

function pngSize(rel: string) {
  const buf = readFileSync(join(process.cwd(), rel));
  assert.equal(buf.subarray(12, 16).toString("ascii"), "IHDR");
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

describe("brand mark", () => {
  it("puts the star and the person dot in the header", () => {
    const mark = read("src/components/site/brand-mark.tsx");
    assert.match(read("src/components/site/site-header.tsx"), /<BrandMark /);
    assert.ok(read("src/components/agentic/marks.tsx").includes(STAR));
    assert.ok(mark.includes(STAR));
    assert.match(mark, /var\(--agent\)/);
    assert.match(mark, /var\(--human\)/);
    assert.match(mark, /<circle /);
  });

  it("serves a 32 px mark and a 16 px star, light and dark", () => {
    const icon = read("src/app/icon.svg");
    const small = read("public/icon-16.svg");
    for (const svg of [icon, small]) {
      assert.match(svg, /prefers-color-scheme:\s*dark/);
      assert.match(svg, /#6e56cf/);
      assert.match(svg, /#a594f9/);
      assert.ok(svg.includes(STAR));
    }
    assert.match(icon, /<circle /);
    assert.match(icon, /#0066cc/);
    assert.match(icon, /#4da3ff/);
    assert.doesNotMatch(small, /<circle/);

    const layout = read("src/app/layout.tsx");
    assert.match(layout, /sizes: "16x16"/);
    assert.match(layout, /sizes: "32x32"/);
    assert.match(layout, /apple-icon-dark\.png/);

    assert.deepEqual(pngSize("public/favicon-16.png"), { width: 16, height: 16 });
    assert.deepEqual(pngSize("public/favicon-16-dark.png"), { width: 16, height: 16 });
    assert.deepEqual(pngSize("src/app/apple-icon.png"), { width: 180, height: 180 });
    assert.deepEqual(pngSize("public/apple-icon-dark.png"), { width: 180, height: 180 });
  });
});
