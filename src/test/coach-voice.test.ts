import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { speakCoach, stopCoachVoice } from "@/lib/coach-voice";
import { loadState, saveState } from "@/lib/storage";

const speak = vi.fn();
const cancel = vi.fn();
class MockUtterance {
  lang = ""; rate = 1; pitch = 1; volume = 1;
  constructor(public text: string) {}
}
beforeEach(() => {
  vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
  vi.stubGlobal("speechSynthesis", { speak, cancel, getVoices: () => [] });
  vi.clearAllMocks();
});
afterEach(() => vi.unstubAllGlobals());

describe("Coach voice", () => {
  it("never speaks while muted", () => {
    speakCoach(false, "en", "roast", 0);
    expect(speak).not.toHaveBeenCalled();
  });
  it("speaks an intense English roast", () => {
    speakCoach(true, "en", "roast", 0);
    expect(speak).toHaveBeenCalledWith(expect.objectContaining({ text: "You're really gonna bench yourself for TikTok?", lang: "en-US", rate: 1.18, pitch: 1.15 }));
  });
  it("speaks Russian praise in Russian", () => {
    speakCoach(true, "ru", "praise", 0);
    expect(speak).toHaveBeenCalledWith(expect.objectContaining({ text: "БУДЬ ЖЁСТКИМ! Вот так строится дисциплина!", lang: "ru-RU", rate: 1.1, pitch: 1.15 }));
  });
  it("cancels active speech when muted", () => {
    stopCoachVoice();
    expect(cancel).toHaveBeenCalledOnce();
  });
  it("persists both enabled and disabled preferences", () => {
    saveState({ voiceSound: true });
    expect(loadState()?.voiceSound).toBe(true);
    saveState({ voiceSound: false });
    expect(loadState()?.voiceSound).toBe(false);
  });
  it("does not break controls on unsupported browsers", () => {
    vi.stubGlobal("SpeechSynthesisUtterance", undefined);
    expect(() => speakCoach(true, "en", "roast", 0)).not.toThrow();
    expect(speak).not.toHaveBeenCalled();
  });
});