import { z } from "zod";

export const BLOCKER_WAIT_SECONDS = 10;
export const blockerTargetSchema = z.object({
  id: z.string().min(1).max(100), name: z.string().min(1).max(100),
  mark: z.string().max(100), limit: z.number().int().min(5).max(60), enabled: z.boolean(),
});
export type BlockerTarget = z.infer<typeof blockerTargetSchema>;
export const blockerChallengeSchema = z.object({ targetName: z.string().min(1).max(100), endsAt: z.number().int().nonnegative() });
export type BlockerChallenge = z.infer<typeof blockerChallengeSchema>;

export function isTargetBlocked(lockdown: boolean, target: Pick<BlockerTarget, "enabled">) {
  return lockdown && target.enabled;
}
export function startBlockerChallenge(targetName: string, now: number): BlockerChallenge {
  return { targetName, endsAt: now + BLOCKER_WAIT_SECONDS * 1000 };
}
export function blockerSecondsLeft(challenge: BlockerChallenge, now: number) {
  return Math.max(0, Math.ceil((challenge.endsAt - now) / 1000));
}
export function createBlockerTarget(name: string, targets: BlockerTarget[], id: string): BlockerTarget | null {
  const parsed = z.string().trim().min(1).max(100).safeParse(name);
  if (!parsed.success || targets.length >= 200 || targets.some((target) => target.name.toLowerCase() === parsed.data.toLowerCase())) return null;
  return { id, name: parsed.data, mark: parsed.data.slice(0, 2).toUpperCase(), limit: 15, enabled: true };
}

export const blockerCopy = {
  en: {
    title: "App & Website Blocker", master: "Hardcore Lockdown", selected: "selected", locked: "Locked", available: "Unblocked",
    manage: "Manage targets", add: "Add target", placeholder: "App or website…", duplicate: "Enter a unique app or website name.",
    scope: "StayHard targets only · No device-wide blocking", open: "Access", toggle: "Block",
    warning: "STAY HARD", denied: "ACCESS DENIED", quote: "THE FEED IS WEAKNESS. YOUR FOCUS IS NOT NEGOTIABLE.",
    wait: "Discipline cooldown", return: "Back to focus", retained: "Target stays blocked. Lockdown stays active.", ready: "Cooldown complete",
  },
  ru: {
    title: "Блокировка приложений и сайтов", master: "Жёсткая блокировка", selected: "выбрано", locked: "Заблокировано", available: "Без блокировки",
    manage: "Управлять целями", add: "Добавить цель", placeholder: "Приложение или сайт…", duplicate: "Введите уникальное название приложения или сайта.",
    scope: "Только внутри StayHard · Не блокирует устройство", open: "Открыть", toggle: "Блокировать",
    warning: "БУДЬ ЖЁСТКИМ", denied: "ДОСТУП ЗАПРЕЩЁН", quote: "ЛЕНТА — СЛАБОСТЬ. ТВОЙ ФОКУС НЕ ОБСУЖДАЕТСЯ.",
    wait: "Пауза дисциплины", return: "Вернуться к делу", retained: "Цель заблокирована. Защита остаётся активной.", ready: "Пауза завершена",
  },
} as const;