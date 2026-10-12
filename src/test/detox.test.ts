import { describe, expect, it } from "vitest";
import { DETOX_SECONDS, detoxClock, detoxSessionSchema, rankProgress, startDetox } from "@/lib/detox";
import { loadState, saveState } from "@/lib/storage";

describe("Hard Detox", () => {
  it("starts a two-hour 7200-second countdown", () => {
    const session = startDetox(1000);
    expect(DETOX_SECONDS).toBe(7200);
    expect(session.endsAt).toBe(7201000);
    expect(detoxClock(session, 1000).remaining).toBe(7200);
  });
  it("tracks wall-clock progress rather than tab ticks", () => {
    expect(detoxClock(startDetox(1000), 3601000)).toEqual({ remaining: 3600, elapsed: 3600, progress: 50, complete: false });
  });
  it("marks only a finished two-hour session complete", () => {
    expect(detoxClock(startDetox(0), 7199000).complete).toBe(false);
    expect(detoxClock(startDetox(0), 7200000)).toEqual({ remaining: 0, elapsed: 7200, progress: 100, complete: true });
    expect(detoxClock(null, 7200000).complete).toBe(false);
  });
  it("persists an active session for reload", () => {
    const session = startDetox(1000);
    saveState({ detoxSession: session, detoxStatus: "active", focusSeconds: 7200, focusDay: "2026-10-12" });
    expect(loadState()?.detoxSession).toEqual(session);
    expect(loadState()?.focusSeconds).toBe(7200);
    expect(detoxSessionSchema.safeParse({ startedAt: 0, endsAt: 1000 }).success).toBe(false);
  });
  it("includes clean hours in progress without assigning a new rank", () => {
    expect(rankProgress(7, 14, 7, 7200)).toBeCloseTo(1.190476);
    expect(rankProgress(30, undefined, 30, 7200)).toBe(100);
  });
});