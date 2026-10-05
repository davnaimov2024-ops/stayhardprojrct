export type AppLanguage = "en" | "ru";

export const roastQuotes: Record<AppLanguage, readonly string[]> = {
  en: [
    "Already breaking? Are you really that weak, or do you enjoy wasting your potential?",
    "Ticked off by a timer? Your phone owns you right now.",
  ],
  ru: [
    "Сдался так быстро? Ты реально настолько слабый или просто решил слить свою жизнь в унитаз?",
    "Пальцы зачесались полистать ленту? Телефон управляет тобой, а не ты им.",
  ],
};

export function getRoast(language: AppLanguage, index = 0) {
  const quotes = roastQuotes[language];
  return quotes[index % quotes.length];
}