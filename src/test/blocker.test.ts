import { describe, expect, it } from "vitest";
import { BLOCKER_WAIT_SECONDS, blockerSecondsLeft, createBlockerTarget, isTargetBlocked, startBlockerChallenge } from "@/lib/blocker";
import { loadState, saveState } from "@/lib/storage";

describe("App and website blocker", () => {
  it("locks every selected distraction immediately when master lockdown is on", () => {
    expect(isTargetBlocked(true, { enabled: true })).toBe(true);
    expect(isTargetBlocked(true, { enabled: false })).toBe(false);
    expect(isTargetBlocked(false, { enabled: true })).toBe(false);
  });
  it("requires a full 10-second cooldown before the warning can be lifted", () => {
    const challenge = startBlockerChallenge("TikTok", 1000);
    expect(BLOCKER_WAIT_SECONDS).toBe(10);
    expect(blockerSecondsLeft(challenge, 1000)).toBe(10);
    expect(blockerSecondsLeft(challenge, 10999)).toBe(1);
    expect(blockerSecondsLeft(challenge, 11000)).toBe(0);
  });
  it("adds custom targets selected for blocking and rejects duplicate or empty names", () => {
    const target = createBlockerTarget(" example.com ", [], "custom");
    expect(target).toEqual({ id: "custom", name: "example.com", mark: "EX", limit: 15, enabled: true });
    expect(createBlockerTarget("  ", [], "empty")).toBeNull();
    expect(createBlockerTarget("EXAMPLE.COM", target ? [target] : [], "duplicate")).toBeNull();
  });
  it("persists custom targets, lockdown, and an active mandatory warning across reloads", () => {
    const target = createBlockerTarget("Gaming", [], "gaming");
    const challenge = startBlockerChallenge("Gaming", 1000);
    saveState({ apps: target ? [target] : [], lockdown: true, blockerChallenge: challenge });
    expect(loadState()?.apps?.[0]?.name).toBe("Gaming");
    expect(loadState()?.lockdown).toBe(true);
    expect(loadState()?.blockerChallenge).toEqual(challenge);
    expect(blockerSecondsLeft(loadState()?.blockerChallenge ?? challenge, 6000)).toBe(5);
  });
});