export type AppLanguage = "en" | "ru";

export const roastTriggers = ["LIMIT_EXCEEDED", "TAMPER_ATTEMPT"] as const;
export type RoastTrigger = (typeof roastTriggers)[number];

export const roastCopy = {
  en: {
    title: "Already breaking? Are you really that weak?",
    subtitle: "Fingers itching to scroll? Your phone owns you right now.",
    button: "Accept the Truth & Lock In",
    escape: "Be a Weakling (Disable Protection)",
    shameTitle: "Surrender logged.",
    shameBody: "Protection disabled. The feed won this round.",
    triggerLabel: {
      LIMIT_EXCEEDED: "Daily limit exceeded",
      TAMPER_ATTEMPT: "Tamper attempt blocked",
    },
  },
  ru: {
    title: "Сдался так быстро? Ты реально настолько слабый?",
    subtitle: "Пальцы зачесались полистать ленту? Телефон управляет тобой, а не ты им.",
    button: "Принять правду и заблокировать",
    escape: "Быть слабаком (Отключить контроль)",
    shameTitle: "Капитуляция записана.",
    shameBody: "Защита отключена. Лента победила в этом раунде.",
    triggerLabel: {
      LIMIT_EXCEEDED: "Дневной лимит исчерпан",
      TAMPER_ATTEMPT: "Попытка вмешательства заблокирована",
    },
  },
} as const satisfies Record<AppLanguage, {
  title: string;
  subtitle: string;
  button: string;
  escape: string;
  shameTitle: string;
  shameBody: string;
  triggerLabel: Record<RoastTrigger, string>;
}>;

export const roastPhrases = {
  en: ["Giving up already?", "Weakness taking over?", "Seriously? More scroll time?", "Discipline fails right here."],
  ru: ["Опять сдаёшься?", "Слабость снова берет верх?", "Серьёзно? Еще 15 минут в соцсетях?", "Дисциплина ломается прямо сейчас."],
} as const satisfies Record<AppLanguage, readonly string[]>;

export const praisePhrases = {
  en: ["Respect! Blocking time increased", "Stay hard! Solid discipline", "Building real focus.", "Less digital garbage, more real progress."],
  ru: ["Красава! Время блокировки увеличено", "Респект за дисциплину!", "Характер ковётся здесь.", "Минус время на мусор — плюс к делу."],
} as const satisfies Record<AppLanguage, readonly string[]>;

export function pickPhrase(list: readonly string[], index: number) {
  return list[((index % list.length) + list.length) % list.length];
}

/** Longer blocking earns praise; shortening blocking triggers a roast. */
export function classifyLimitChange(from: number, to: number): "roast" | "praise" | "none" {
  if (to > from) return "praise";
  if (to < from) return "roast";
  return "none";
}

export function getRoastCopy(language: AppLanguage) {
  return roastCopy[language];
}