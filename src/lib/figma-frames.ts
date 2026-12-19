import links from "../data/figma-links.json" with { type: "json" };

/**
 * The Figma frame for each component, shown as an "Open in Figma" link on the docs page.
 *
 * The map lives in `src/data/figma-links.json`. Every slug in COMPONENTS has an entry.
 * `null` means no frame exists yet: the page shows no link.
 * Only paste a URL copied from Figma ("Copy link to selection") on the component's own frame.
 * Never point a component at a frame for a different component or a PR board.
 * tests/figma-frames.test.mts checks coverage and the URL shape.
 */
export const FIGMA_FRAMES: Record<string, string | null> = links;

/** A Figma design URL that points at one node: figma.com/design/<fileKey>/...?node-id=<a>-<b>. */
export const FIGMA_FRAME_URL = /^https:\/\/www\.figma\.com\/design\/[A-Za-z0-9]{22,128}\/[^?#\s]*\?(?:[^#\s]*&)?node-id=\d+-\d+(?:&[^#\s]*)?$/;

/** The frame URL for a slug, or null when the component has no frame yet. */
export function figmaFrameFor(slug: string): string | null {
  return FIGMA_FRAMES[slug] ?? null;
}
