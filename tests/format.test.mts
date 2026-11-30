import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  clamp01,
  confidenceBand,
  countWords,
  denialReceipt,
  formatDuration,
  formatLogTime,
  formatPercent,
  splitConsequenceRows,
} from "../src/components/agentic/format.ts";

describe("confidenceBand", () => {
  it("asks a person below the threshold", () => {
    assert.equal(confidenceBand(0.69, 0.7), "unsure");
    assert.equal(confidenceBand(0.7, 0.7), "fairly-sure");
  });
  it("is sure from 0.85", () => {
    assert.equal(confidenceBand(0.84), "fairly-sure");
    assert.equal(confidenceBand(0.85), "sure");
  });
  it("never says sure below a high threshold", () => {
    assert.equal(confidenceBand(0.88, 0.9), "unsure");
    assert.equal(confidenceBand(0.9, 0.9), "sure");
  });
  it("clamps odd input", () => {
    assert.equal(confidenceBand(-1), "unsure");
    assert.equal(confidenceBand(4), "sure");
    assert.equal(confidenceBand(Number.NaN), "unsure");
  });
});

describe("formatters", () => {
  it("formats percent", () => {
    assert.equal(formatPercent(0.784), "78%");
    assert.equal(clamp01(2), 1);
  });
  it("formats durations", () => {
    assert.equal(formatDuration(420), "0.4s");
    assert.equal(formatDuration(-5), "0.0s");
    assert.equal(formatDuration(6200), "6s");
    assert.equal(formatDuration(65_000), "1m 05s");
  });
  it("formats log times with milliseconds", () => {
    assert.equal(formatLogTime(0), "0ms");
    assert.equal(formatLogTime(180), "180ms");
    assert.equal(formatLogTime(420.4), "420ms");
    assert.equal(formatLogTime(-5), "0ms");
    assert.equal(formatLogTime(1450), "1.5s");
    assert.equal(formatLogTime(6200), "6.2s");
    assert.equal(formatLogTime(65_000), "1m 05s");
  });
  it("counts words", () => {
    assert.equal(countWords("  "), 0);
    assert.equal(countWords("INV-2041 matches PO-7718."), 3);
  });
  it("keeps three consequence rows in view", () => {
    const rows = ["Amount", "Date", "Recipient", "Delivery", "Cost centre"];
    const closed = splitConsequenceRows(rows, false);
    assert.deepEqual(closed.shown, ["Amount", "Date", "Recipient"]);
    assert.equal(closed.rest, 2);
    assert.equal(splitConsequenceRows(rows, true).shown.length, 5);
    assert.equal(splitConsequenceRows(rows.slice(0, 3), false).rest, 0);
    assert.equal(splitConsequenceRows([], false).rest, 0);
  });
  it("writes a denial receipt from what was said", () => {
    assert.equal(
      denialReceipt("put the €38 delivery on cost centre 4200"),
      "You said: put the €38 delivery on cost centre 4200. The agent changed the plan.",
    );
    assert.equal(denialReceipt("Hold it."), "You said: Hold it. The agent changed the plan.");
    assert.equal(denialReceipt("  "), "The agent changed the plan.");
    assert.equal(
      denialReceipt("Leave it open", "The agent changed the plan: PO-7718 stays open."),
      "You said: Leave it open. The agent changed the plan: PO-7718 stays open.",
    );
  });
});
