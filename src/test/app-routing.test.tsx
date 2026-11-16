import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { classifyLimitChange, getRoastCopy, roastTriggers } from "@/lib/roast-mode";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

describe("Roast Mode", () => {
  it("serves the exact English reality-check", () => {
    expect(getRoastCopy("en")).toEqual({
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
    });
  });

  it("serves the exact Russian reality-check", () => {
    expect(getRoastCopy("ru")).toEqual({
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
    });
  });

  it("supports only the two strict trigger scenarios", () => {
    expect(roastTriggers).toEqual(["LIMIT_EXCEEDED", "TAMPER_ATTEMPT"]);
  });
});



describe("Limit changes", () => {
  it("praises when increasing blocking time from 15 to 45 minutes", () => expect(classifyLimitChange(15, 45)).toBe("praise"));
  it("roasts when decreasing blocking time from 45 to 15 minutes", () => expect(classifyLimitChange(45, 15)).toBe("roast"));
  it("does nothing when unchanged", () => expect(classifyLimitChange(30, 30)).toBe("none"));
});
