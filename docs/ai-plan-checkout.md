# AI Plan landing and direct QRIS checkout

Authority: `Orvix-id/gateway` PR #44, commit `744f2ca`, `docs/ai-plan-checkout.md`.
Commercial data: `src/data/pricing.ts`. Slug `ai-plan` matches gateway migration/catalogue;
daily reset `00.00 WIB` matches `plans.service.ts` (Asia/Jakarta day).

## Environment and release setup

- Set `VITE_GATEWAY_URL` at build time. Empty/invalid config disables checkout; there is no production fallback.
- Production candidate **https://gateway.orvix.id** requires founder confirmation in Vercel. This task does not configure or deploy production.
- `VITE_META_PIXEL_ID=4302084656749999` is public configuration. Empty means no script/events. Never put CAPI tokens in client env. Astro exposes `VITE_*` through `vite.envPrefix` in `astro.config.mjs`.
- Preview must have its **actual origin** explicitly added to gateway `ORVIX_ID_PREVIEW_ORIGINS`; no Vercel wildcard. Actual origin reported by the Vercel bot on [frontend PR #6](https://github.com/algonacci/orvix-id/pull/6#issuecomment-6423048597): `https://orvix-id-git-feat-ai-plan-landing-checkout-algonaccis-projects.vercel.app`. Vercel reported Ready for implementation commit `6fe38cc`. Gateway allowlist configuration is still pending; no live checkout request was made.
- Gateway rollout/migration and platform PR #35 return-path handling are coordinated release prerequisites.
- Real payment, inbox delivery, Meta Test Events/CAPI dedup, and live custom-provider compatibility require founder-authorized validation before ads. All verification here uses mocks.

## Contract and behavior

POST `{email, attribution}` expects 201; errors 400/429/503 have safe copy. Repeated POST may return the same ID/QR and a fresh secret; every response replaces storage. GET and resend use `X-Checkout-Secret`, never query parameters. Fetch omits credentials and referrer, disables cache, and has a timeout. No sessions or tokens are accepted.

Session storage retains only checkoutId, checkoutSecret, qrisPayload, amountIdr, expiresAt, emailMasked. It clears on fulfilled/expired/invalid secret. Fulfilled credentials live in component memory for resend (202). Missing/corrupt storage and GET 404 offer reopening with the same email. Storage failure leaves payment usable with a keep-open warning.

Polling is single-flight, about 3s while visible, with delayed retries on network/rate-limit errors and abort on unmount. `paid` continues polling and says activating. Server status is authoritative: local QR expiry hides QR but continues reconciliation, so a payment racing the deadline is not declared unpaid. The gateway can keep reporting `pending` for minutes after expiry (measured on production, 23 Dec 2026), while a new POST already returns a fresh checkout and QR. So once a successful check at least 30 seconds after expiry still says `pending`, the UI shows the expired view with "Buat QR baru". Polling continues until the buyer clicks it, so a late `paid` or `fulfilled` still wins. A failed check never unlocks the button. `failed` directs to support and explains retained wallet funds. Refresh restores pending payment and rechecks server status.

On phones the pending view scrolls to the QR and helps the buyer pay from the same device (`src/lib/qrisImage.ts`). iOS opens the share sheet so the PNG reaches Photos, Android browsers download it, and Android in-app browsers (Instagram, Facebook, other WebViews) get screenshot steps without a button because they drop blob downloads. A failed save also falls back to screenshot steps. The PNG prints the amount and payment deadline. Desktop keeps the scan flow. Share sheet and download behavior are tested with emulated user agents only, not on real devices.

Pixel loads only on `/ai-plan`, excludes automation/bots/prerender, disables autoConfig, and removes query/fragment before loading Meta (attribution already captured). PageView + ViewContent on load; InitiateCheckout on QR creation; Purchase only fulfilled with purchaseEventId as exact eventID. Checkout-level event markers prevent duplicates across refresh. No ID means no browser Purchase, leaving CAPI. Raw email is never sent in URLs, storage, or Pixel parameters. Attribution allows only campaign/click fields and `_fbc`/`_fbp`; URL parameters win, otherwise the `orvix_attr` cookie supplies them; HTTPS source URL excludes query/fragment. IP/UA belong to the server.

## Reproducible verification

```sh
bun install --frozen-lockfile
bun run build
bun run test
bun run lint
bun run check
bun run test:checkout
```

Browser tests start a local Astro dev server with a `.invalid` mock gateway, intercept all API/Meta traffic, and block other external requests. No public mock route or live payment is used. Browser path comes from `PRERENDER_CHROME_PATH` or the native detection in `scripts/browser.mjs`.

Screenshots are generated at `docs/screenshots/ai-plan/` for 390px mobile and desktop: form, QR, paid, fulfilled, expired, failed, invalid secret (404), missing secret. `360-qr-{android,iphone,instagram}.png` show the same-phone payment view. The checked-in images use fictitious emails and non-payable QR data. Reproduce with `bun run test:checkout`.
