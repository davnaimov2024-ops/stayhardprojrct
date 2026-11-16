import { z } from "zod";

export const DETOX_SECONDS = 7200;
export const detoxSessionSchema = z.object({ startedAt: z.number().nonnegative(), endsAt: z.number().nonnegative(), noMercy: z.boolean().optional() }).refine((s) => s.endsAt - s.startedAt === DETOX_SECONDS * 1000);
export type DetoxSession = z.infer<typeof detoxSessionSchema>;
export type DetoxStatus = "idle" | "active" | "aborted" | "completed";
export const detoxCopy = {
  // Session rules stay fixed until the deadline, independently of the saved preference.
  en: { title: "Hard Detox & Lock-In", start: "START HARD DETOX", abort: "ABORT DETOX", active: "LOCKED IN", idle: "NO FEED. NO EXCUSES.", aborted: "WEAKNESS DETECTED", completed: "MISSION COMPLETE", remaining: "remaining", elapsed: "clean hours", progress: "Detox progress", details: "Rank progress", quote: { idle: "THEY DON'T KNOW YOU SON!", active: "THE FEED IS WEAKNESS", aborted: "WEAKNESS DETECTED. GET BACK IN THE FIGHT.", completed: "STAY HARD!" } },
  ru: { title: "Жёсткий детокс", start: "НАЧАТЬ ЖЁСТКИЙ ДЕТОКС", abort: "ПРЕРВАТЬ ДЕТОКС", active: "В СТРОЮ", idle: "БЕЗ ЛЕНТЫ. БЕЗ ОПРАВДАНИЙ.", aborted: "ОБНАРУЖЕНА СЛАБОСТЬ", completed: "МИССИЯ ВЫПОЛНЕНА", remaining: "осталось", elapsed: "часов дисциплины", progress: "Прогресс детокса", details: "Прогресс ранга", quote: { idle: "ОНИ ТЕБЯ НЕ ЗНАЮТ, СЫНОК!", active: "ЛЕНТА — ЭТО СЛАБОСТЬ", aborted: "ОБНАРУЖЕНА СЛАБОСТЬ. ВЕРНИСЬ В БОЙ.", completed: "БУДЬ ЖЁСТКИМ!" } },
} as const;

export const noMercyCopy = {
  en: { mode: "No Mercy", commitment: "No early abort. Two hours means two hours.", locked: "ABORT LOCKED", resetLocked: "Progress reset locked until detox ends." },
  ru: { mode: "Без пощады", commitment: "Без досрочной отмены. Два часа — значит два часа.", locked: "ОТМЕНА ЗАБЛОКИРОВАНА", resetLocked: "Сброс прогресса недоступен до конца детокса." },
} as const;

export function startDetox(now: number, noMercy = false): DetoxSession { return { startedAt: now, endsAt: now + DETOX_SECONDS * 1000, noMercy }; }
export function isDetoxCancellationLocked(session: DetoxSession | null, now: number) {
  return session?.noMercy === true && now < session.endsAt;
}
export function detoxClock(session: DetoxSession | null, now: number) {
  const remaining = session ? Math.max(0, Math.min(DETOX_SECONDS, Math.ceil((session.endsAt - now) / 1000))) : DETOX_SECONDS;
  return { remaining, elapsed: session ? DETOX_SECONDS - remaining : 0, progress: session ? (DETOX_SECONDS - remaining) / DETOX_SECONDS * 100 : 0, complete: session !== null && remaining === 0 };
}
export function rankProgress(streak: number, next: number | undefined, start: number, cleanSeconds: number) {
  return next === undefined ? 100 : Math.min(100, Math.max(0, (streak - start + cleanSeconds / 86400) / (next - start) * 100));
}