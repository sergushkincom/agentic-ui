import { figmaFrameFor } from "@/lib/figma-frames";

/** "Open in Figma" link to the component's frame. Renders nothing until the component has a frame. */
export function FigmaFrameLink({ slug, name }: { slug: string; name: string }) {
  const href = figmaFrameFor(slug);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`${name} in Figma (opens in a new tab)`}
      className="w-fit font-[family-name:var(--mono)] text-[12px] leading-5 font-medium text-[var(--fg)] underline-offset-2 hover:underline"
    >
      Open in Figma
    </a>
  );
}
