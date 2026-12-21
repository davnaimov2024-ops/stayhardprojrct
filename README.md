# Stay HARD!

> **Настоящий блокировщик для Android** лежит в папке `android/`.
> Скачать APK: https://github.com/davnaimov2024-ops/stayhardprojrct/releases/latest/download/StayHard.apk
> Установка и настройка — в [stayhard_android_blocker.md](stayhard_android_blocker.md).


Create a modern, clean, and aggressive-styled mobile web app dashboard (PWA style) called "StayHard" — a strict anti-dopamine digital detox app designed to forcefully break short-form video addiction (TikTok, Instagram Reels, YouTube Shorts).

The design theme should be "Cyber-Minimalism / Hardcore Discipline": dark mode by default (deep pitch black #0A0A0A backgrounds, neon red or high-contrast white accents, sharp cards, and bold, uncompromising typography).

Please build the foundational UI and state management for the following screens/sections:

1. Dashboard / Overview:

- Big bold counter showing total time saved today (e.g., "1h 45m reclaimed").

- A brutal motivational quote card at the top (e.g., "Stay Hard! Don't let the feed consume your life.").

- Status indicator: "Hard Lockdown: ACTIVE" with a toggle switch.

2. App Blocklist Manager:

- A list of target apps to strictly monitor and force-close (TikTok, Instagram, YouTube Shorts, Twitter/X).

- Toggle switches for each, and a custom app adder.

- A strict daily time limit slider for each app (e.g., set to 15m, 30m, 1h max). 

3. The "Hard Intervention" Trigger Preview (Modal / Full-screen overlay):

- A simulation button: "Preview Hard Intervention Screen". When clicked, it pops up a stark, full-screen black overlay with a massive warning message:

  "TIME IS UP. STAY HARD."

  "You've been forcefully ejected from TikTok. Go do something that matters."

  A countdown timer showing a 15-minute temporary lockout before re-entry is allowed, and a motivational breathing/focus button.

4. Navigation / Bottom Bar:

- Clean, modern tabs: Dashboard, Apps, Stats, Settings.

Make sure the UI components are fully interactive, using Tailwind CSS, Lucide icons, and smooth state transitions so it feels like a real, high-end mobile application.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://stayhardprojrct.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5f2833da-7d36-43a8-b2c4-a49174e6c4c9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
