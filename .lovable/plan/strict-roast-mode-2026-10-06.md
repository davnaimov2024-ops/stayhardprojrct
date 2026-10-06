# Strict Roast Mode

## Goal
Make Roast Mode a blocking, fullscreen intervention that appears only for a limit breach or an attempt to weaken protection, with exact English and Russian content.

## Changes
- Extract a reusable `RoastOverlay` that accepts `LIMIT_EXCEEDED` or `TAMPER_ATTEMPT`, the active language, and the permitted acknowledgement action.
- Replace the current general-purpose preview/reason flow with strict trigger handling.
- Treat the Hard Intervention simulation as the explicit limit-exceeded path, including forced ejection and the lockout countdown.
- Trigger tamper protection when opening Settings, disabling Hard Lockdown, increasing an app limit, or disabling a monitored app.
- Keep ordinary navigation and within-limit behavior free of Roast overlays.
- Preserve the Settings language selector and Roast Mode toggle while removing any preview-only Roast trigger.
- Add focused tests for exact RU/EN localized content and both supported trigger types.

## Technical details
- Keep all state local to the existing single-page app.
- Put localized copy and trigger types in the Roast Mode module, and render the overlay through a separate component.
- Continue using the existing semantic color tokens, typography, buttons, and motion utilities.
