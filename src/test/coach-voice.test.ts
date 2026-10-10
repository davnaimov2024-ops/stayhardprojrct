import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COACH_AUDIO, speakCoach, stopCoachVoice } from "@/lib/coach-voice";
import { loadState, saveState } from "@/lib/storage";

const played: string[] = [];
const paused: string[] = [];
class MockAudio {
  src: string;
  currentTime = 0;
  play = vi.fn(() => {
    played.push(this.src);
    return Promise.resolve();
  });
  pause = vi.fn(() => {
    paused.push(this.src);
  });
  constructor(src: string) {
    this.src = src;
  }
}

beforeEach(() => {
  vi.stubGlobal("Audio", MockAudio);
  played.length = 0;
  paused.length = 0;
  vi.clearAllMocks();
});
afterEach(() => vi.unstubAllGlobals());

describe("Coach voice", () => {
  it("never plays audio while muted", () => {
    speakCoach(false, "roast");
    speakCoach(false, "praise");
    expect(played).toEqual([]);
  });
  it("plays the roast clip for roast mode", () => {
    speakCoach(true, "roast");
    expect(played).toEqual([COACH_AUDIO.roast]);
    expect(COACH_AUDIO.roast).toBe("/audio/roast.mp3");
  });
  it("plays the praise clip for praise mode", () => {
    speakCoach(true, "praise");
    expect(played).toEqual([COACH_AUDIO.praise]);
    expect(COACH_AUDIO.praise).toBe("/audio/praise.mp3");
  });
  it("plays the launch/boats clip as the default state", () => {
    speakCoach(true, "normal");
    expect(played).toEqual(["/audio/boats.mp3"]);
  });
  it("swallows a missing audio file instead of crashing", () => {
    vi.stubGlobal(
      "Audio",
      class {
        src: string;
        currentTime = 0;
        play = () => Promise.reject(new Error("missing file"));
        pause = vi.fn();
        constructor(src: string) {
          this.src = src;
        }
      },
    );
    expect(() => speakCoach(true, "roast")).not.toThrow();
  });
  it("stops active playback", () => {
    speakCoach(true, "roast");
    stopCoachVoice();
    expect(paused).toEqual(["/audio/roast.mp3"]);
  });
  it("persists both enabled and disabled preferences", () => {
    saveState({ voiceSound: true });
    expect(loadState()?.voiceSound).toBe(true);
    saveState({ voiceSound: false });
    expect(loadState()?.voiceSound).toBe(false);
  });
  it("does not break controls on unsupported browsers", () => {
    vi.stubGlobal("Audio", undefined);
    expect(() => speakCoach(true, "roast")).not.toThrow();
    expect(played).toEqual([]);
  });
});
