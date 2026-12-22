<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the app as a mobile-first single-page dashboard with local React state persisted to browser localStorage via src/lib/storage.ts; hydrate after mount to avoid SSR mismatches.
- Keep Roast Mode trigger types, rotating roast/praise phrases and localization in its domain module, with fullscreen presentation isolated in a reusable overlay component.
- Keep service-worker registration disabled to preserve the requested cache-free experience.
- Keep coach localization, journal validation and streak progression in the browser-safe discipline domain module, with reusable coach and rank views, so rules are shared by UI, persistence and tests.
- Keep the coach silent with no audio adapters or playback handlers, as requested.
- Keep detox timing and validation in a browser-safe domain module and use a persisted deadline rather than decrementing stored seconds, so reloads and background tabs retain accurate time; completed focus hours supplement progress but never replace clean-day rank thresholds.
- Snapshot No Mercy into each detox session and share its deadline guard across abort and progress reset; lock mode changes during sessions so UI actions and reloads cannot bypass early-cancellation protection.
- Keep blocker target validation and cooldown rules in a browser-safe domain module, sharing the existing app list and lockdown state; persist active warning deadlines and isolate their mandatory fullscreen presentation so reload cannot bypass the challenge. The web blocker applies only to interactions inside the web app, never external device traffic.
- Real on-device blocking lives in the native Android app under android/ (Kotlin, no third-party deps): an accessibility service counts daily foreground time per target app and sends the user home past the limit, during night hours, or out of YouTube Shorts / Instagram Reels. Rules may be tightened at any time; loosening them requires the five-minute settings-lock wait. GitHub Actions builds the APK and publishes it as the latest release; every build is signed with the same key so updates install over the old app. Workout rules and reminder timing live in the Android-free Program.kt and are unit-tested; screen tests render PNGs that CI attaches to the release as screens.zip. All Iron Coach lines live in Coach.kt; they contain profanity for personal use and must be cleaned up before a public release.
