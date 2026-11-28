/**
 * Site mark. The star is the agent and the dot is the person, in the same
 * colours as the chips (`--agent`, `--human`), so the header follows light and dark.
 * Same drawing as `src/app/icon.svg`. At 16 px the tab drops the dot.
 */

const STAR = "M6 0l1.4 4.6L12 6l-4.6 1.4L6 12 4.6 7.4 0 6l4.6-1.4z";

export function BrandMark({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path fill="var(--agent)" transform="translate(3 3) scale(1.85)" d={STAR} />
      <circle cx="24.2" cy="24.2" r="3.1" fill="var(--human)" />
    </svg>
  );
}
