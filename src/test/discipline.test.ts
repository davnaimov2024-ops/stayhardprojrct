import { describe, expect, it } from "vitest";
import { advanceStreak, getLevel, journalEntrySchema, reasonSchema } from "@/lib/discipline";
import { loadState, saveState } from "@/lib/storage";

describe("Surrender journal", () => {
  it("requires at least 15 characters excluding padding", () => {
    expect(reasonSchema.safeParse("12345678901234").success).toBe(false);
    expect(reasonSchema.safeParse("                ").success).toBe(false);
    expect(reasonSchema.safeParse("123456789012345").success).toBe(true);
  });
  it("preserves the exact reason, timestamp and app across reloads", () => {
    const entry = { id: "test", reason: "  I chose scrolling over focus.  ", timestamp: "2026-10-09T09:00:00.000Z", appName: "TikTok" };
    saveState({ shameLog: [entry], streak: 3 });
    expect(loadState()?.shameLog).toEqual([entry]);
    expect(journalEntrySchema.safeParse({ ...entry, timestamp: "invalid" }).success).toBe(false);
  });
});

describe("Clean-day ranks", () => {
  it.each([[0, 1], [2, 1], [3, 2], [6, 2], [7, 3], [13, 3], [14, 4], [29, 4], [30, 5], [90, 5]])("assigns day %i to level %i", (days, level) => {
    expect(getLevel(days, "en").level).toBe(level);
    expect(getLevel(days, "ru").level).toBe(level);
  });
  it("starts each rank at zero progress and caps legend progress", () => {
    expect(getLevel(3, "en").progress).toBe(0);
    expect(getLevel(30, "en").progress).toBe(100);
  });
  it("credits completed days once without crediting a surrendered day", () => {
    expect(advanceStreak(2, "2026-10-08", "2026-10-09", true, true).streak).toBe(3);
    expect(advanceStreak(3, "2026-10-09", "2026-10-09", true, true).streak).toBe(3);
    expect(advanceStreak(0, "2026-10-08", "2026-10-09", true, false).streak).toBe(0);
  });
});