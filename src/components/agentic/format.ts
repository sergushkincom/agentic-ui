/** Pure helpers shared by the components. No React here, so they are unit-tested on their own. */

export type ConfidenceBand = "sure" | "fairly-sure" | "unsure";

/**
 * Confidence in words. A number alone ("72%") asks the reader to know what is good enough;
 * the band says what the agent will do about it. Below `askBelow` the agent asks a person.
 */
export function confidenceBand(value: number, askBelow = 0.7): ConfidenceBand {
  const v = clamp01(value);
  if (v < askBelow) return "unsure";
  if (v >= Math.max(0.85, askBelow)) return "sure";
  return "fairly-sure";
}

export const BAND_LABEL: Record<ConfidenceBand, string> = {
  sure: "Sure",
  "fairly-sure": "Fairly sure",
  unsure: "Not sure, asks you",
};

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function formatPercent(value: number): string {
  return `${Math.round(clamp01(value) * 100)}%`;
}

/** "0.4s", "6s", "1m 05s". Short enough for a status line. */
export function formatDuration(ms: number): string {
  const safe = Math.max(0, ms);
  if (safe < 1000) return `${(safe / 1000).toFixed(1)}s`;
  const s = Math.round(safe / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  return `${m}m ${String(s % 60).padStart(2, "0")}s`;
}

/**
 * "180ms", "1.5s", "6.2s", "1m 05s".
 * A log keeps the milliseconds. From ten seconds up it uses the same words as formatDuration.
 */
export function formatLogTime(ms: number): string {
  const safe = Math.max(0, ms);
  if (safe < 1000) return `${Math.round(safe)}ms`;
  if (safe < 10_000) {
    const tenths = Math.round(safe / 100);
    return `${(tenths / 10).toFixed(1)}s`;
  }
  return formatDuration(safe);
}

export function countWords(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

/** How many field changes stay on screen before the rest are asked for. */
export const CONSEQUENCE_ROWS = 3;

/** The sentence after a person's reason, when the caller does not supply its own. */
export const PLAN_CHANGED = "The agent changed the plan.";

/**
 * Rows to draw, and how many sit past the first three.
 * `rest` stays put when the list is open, so the control can offer to fold it again.
 */
export function splitConsequenceRows<T>(rows: readonly T[], open: boolean): { shown: readonly T[]; rest: number } {
  const rest = Math.max(0, rows.length - CONSEQUENCE_ROWS);
  if (open || rest === 0) return { shown: rows, rest };
  return { shown: rows.slice(0, CONSEQUENCE_ROWS), rest };
}

/**
 * What a card says after someone refuses: their words, then how the plan moved.
 * A blank reason leaves only the plan. A trailing stop on the reason is not doubled.
 */
export function denialReceipt(said: string | undefined, plan?: string): string {
  const change = plan?.trim() || PLAN_CHANGED;
  const words = said?.trim().replace(/[.?!]+$/, "") ?? "";
  if (!words) return change;
  return `You said: ${words}. ${change}`;
}
