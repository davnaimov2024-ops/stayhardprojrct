import { z } from "zod";
import type { AppLanguage } from "./roast-mode";

export type CoachMood = "normal" | "roast" | "praise";
export const reasonSchema = z.string().max(1000).refine((value) => value.trim().length >= 15);
export const journalEntrySchema = z.object({
  id: z.string().min(1).max(100),
  reason: reasonSchema,
  timestamp: z.string().datetime(),
  appName: z.string().min(1).max(100),
});
export type JournalEntry = z.infer<typeof journalEntrySchema>;

export const disciplineCopy = {
  en: {
    voiceSound: "Goggins Voice Sound", voiceOn: "ON", voiceOff: "OFF", voiceUnavailable: "Voice unavailable in this browser",
    coach: "Mini-Goggins Coach", moods: { normal: "Locked in", roast: "No excuses", praise: "Respect earned" },
    quotes: { normal: ["Who's gonna carry the boats?!", "Taking souls today!", "They don't know you son!"], roast: ["You're really gonna bench yourself for TikTok?", "Don't stop when you're tired, stop when you're DONE!"], praise: ["STAY HARD! That's how discipline is built!"] },
    reason: "Why are you giving up right now?", minimum: "15 characters minimum", journal: "Shame Log", empty: "No surrenders. Keep it that way.", level: "Level", days: "clean days", next: "Next rank", max: "Legend status", protection: "Hard Lockdown",
    ranks: ["Couch Potato", "Soul Taker", "Uncommon Mind", "Iron Will", "STAY HARD LEGEND"],
  },
  ru: {
    voiceSound: "Голос Гоггинса", voiceOn: "ВКЛ", voiceOff: "ВЫКЛ", voiceUnavailable: "Голос недоступен в этом браузере",
    coach: "Мини-Гоггинс", moods: { normal: "В строю", roast: "Без оправданий", praise: "Заслужил уважение" },
    quotes: { normal: ["Кто будет тащить лодки?!", "Сегодня забираем души!", "Они тебя не знают, сынок!"], roast: ["Ты правда сдашься ради TikTok?", "Не останавливайся, когда устал. Остановись, когда ЗАКОНЧИЛ!"], praise: ["БУДЬ ЖЁСТКИМ! Вот так строится дисциплина!"] },
    reason: "Почему ты сдаёшься прямо сейчас?", minimum: "Минимум 15 символов", journal: "Дневник Позора", empty: "Ни одной капитуляции. Так держать.", level: "Уровень", days: "дней дисциплины", next: "Следующий ранг", max: "Статус легенды", protection: "Жёсткая блокировка",
    ranks: ["Диванный боец", "Охотник за душами", "Кремень", "Железная воля", "ЛЕГЕНДА"],
  },
} as const;

export function getLevel(days: number, language: AppLanguage) {
  const safeDays = Math.max(0, Math.floor(days));
  const starts = [0, 3, 7, 14, 30];
  const index = starts.findLastIndex((start) => safeDays >= start);
  const start = starts[index] ?? 0;
  const next = starts[index + 1];
  return { level: index + 1, rank: disciplineCopy[language].ranks[index], next, progress: next === undefined ? 100 : Math.min(100, (safeDays - start) / (next - start) * 100) };
}

export function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Credit completed local calendar days; never award a day containing a surrender. */
export function advanceStreak(streak: number, lastDay: string, today: string, lockdown: boolean, eligible: boolean) {
  const elapsed = Math.max(0, Math.round((Date.parse(today) - Date.parse(lastDay)) / 86400000));
  if (!elapsed) return { streak, day: lastDay, eligible };
  return { streak: lockdown ? streak + elapsed - (eligible ? 0 : 1) : 0, day: today, eligible: lockdown };
}