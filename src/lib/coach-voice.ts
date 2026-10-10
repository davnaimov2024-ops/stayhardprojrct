import type { CoachMood } from "./discipline";

/** One clip per coach mood; the launch/default clip doubles as the normal state. */
export const COACH_AUDIO: Record<CoachMood, string> = {
  normal: "/audio/boats.mp3",
  roast: "/audio/roast.mp3",
  praise: "/audio/praise.mp3",
};

const elements: Partial<Record<CoachMood, HTMLAudioElement>> = {};

export function voiceSupported() {
  return typeof window !== "undefined" && typeof window.Audio === "function";
}

export function stopCoachVoice() {
  for (const element of Object.values(elements)) {
    if (!element) continue;
    try {
      element.pause();
      element.currentTime = 0;
    } catch {
      // A torn-down element must not interrupt app controls.
    }
  }
}

/** Called from user interactions, not rendering, to respect browser audio policies. */
export function speakCoach(enabled: boolean, mood: CoachMood) {
  if (!enabled || !voiceSupported()) return;
  try {
    let element = elements[mood];
    if (!element) {
      element = new Audio(COACH_AUDIO[mood]);
      elements[mood] = element;
    }
    element.currentTime = 0;
    // Missing/corrupt files or blocked audio must never interrupt app controls.
    void element.play().catch(() => {});
  } catch {
    // No Audio support: stay silent but keep controls working.
  }
}
