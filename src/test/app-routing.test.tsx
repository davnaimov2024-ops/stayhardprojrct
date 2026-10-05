import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { getRoast } from "@/lib/roast-mode";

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
  it("serves the requested English reality-check", () => {
    expect(getRoast("en", 0)).toBe(
      "Already breaking? Are you really that weak, or do you enjoy wasting your potential?",
    );
  });

  it("serves the requested Russian reality-check", () => {
    expect(getRoast("ru", 1)).toBe(
      "Пальцы зачесались полистать ленту? Телефон управляет тобой, а не ты им.",
    );
  });
});
