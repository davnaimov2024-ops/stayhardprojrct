export type AppLanguage = "en" | "ru";

export const roastTriggers = ["LIMIT_EXCEEDED", "TAMPER_ATTEMPT"] as const;
export type RoastTrigger = (typeof roastTriggers)[number];

export const roastCopy = {
  en: {
    title: "Already breaking? Are you really that weak?",
    subtitle: "Fingers itching to scroll? Your phone owns you right now.",
    button: "Accept the Truth & Lock In",
    triggerLabel: {
      LIMIT_EXCEEDED: "Daily limit exceeded",
      TAMPER_ATTEMPT: "Tamper attempt blocked",
    },
  },
  ru: {
    title: "Сдался так быстро? Ты реально настолько слабый?",
    subtitle: "Пальцы зачесались полистать ленту? Телефон управляет тобой, а не ты им.",
    button: "Принять правду и заблокировать",
    triggerLabel: {
      LIMIT_EXCEEDED: "Дневной лимит исчерпан",
      TAMPER_ATTEMPT: "Попытка вмешательства заблокирована",
    },
  },
} as const satisfies Record<AppLanguage, {
  title: string;
  subtitle: string;
  button: string;
  triggerLabel: Record<RoastTrigger, string>;
}>;

export function getRoastCopy(language: AppLanguage) {
  return roastCopy[language];
}