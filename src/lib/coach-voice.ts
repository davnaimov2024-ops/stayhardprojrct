import { disciplineCopy, type CoachMood } from "./discipline";
import { pickPhrase, type AppLanguage } from "./roast-mode";

export function voiceSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

export function stopCoachVoice() {
  if (voiceSupported()) window.speechSynthesis.cancel();
}

/** Called from user interactions, not rendering, to respect browser audio policies. */
export function speakCoach(enabled: boolean, language: AppLanguage, mood: CoachMood, index: number) {
  if (!enabled || !voiceSupported()) return;
  try {
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(pickPhrase(disciplineCopy[language].quotes[mood], index));
    utterance.lang = language === "ru" ? "ru-RU" : "en-US";
    const voices = synth.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith(language));
    const voice = voices.find((item) => item.localService) ?? voices[0];
    if (voice) utterance.voice = voice;
    utterance.rate = mood === "roast" ? 1.18 : mood === "praise" ? 1.1 : 1;
    utterance.pitch = mood === "normal" ? 1 : 1.15;
    utterance.volume = 1;
    synth.cancel();
    synth.speak(utterance);
  } catch {
    // Missing voices or restricted audio must not interrupt app controls.
  }
}