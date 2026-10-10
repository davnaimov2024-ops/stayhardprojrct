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
- Offline mode is guarded by a single registrar in src/lib/pwa.ts and vite-plugin-pwa generateSW; it never registers in dev/preview to avoid stale caches.
- Keep coach localization, journal validation and streak progression in the browser-safe discipline domain module, with reusable coach and rank views, so rules are shared by UI, persistence and tests.
- Keep coach audio clips (public/audio: roast/praise/boats) behind a browser-safe audio adapter invoked by user actions, never coach rendering, to respect autoplay policies and avoid duplicate playback.
