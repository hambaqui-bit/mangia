# Black Queen

Independent routes; no changes to the homepage, menu, ordering or reservations.

- `/black-queen`: read-only TV display. Plays the latest supplied video, `IMG_2187 2.mov` (11.48 seconds), muted and looped. Fullscreen requires a click in a compatible browser.
- TV composition: edge-to-edge video with only Black Queen and the live number overlaid. Controls disappear after 3.5 seconds without interaction and return with pointer, touch, keyboard or focus. Stale availability still shows `--`, never a fabricated count. Landscape screens use a dedicated 1920x1080 crop from the original 4K source; portrait screens keep the vertical web version. No pricing or additional names are overlaid.
- `/black-queen/control`: password-protected control. Subtract or add one, save an exact quantity from 0 to 999, or return to 30 with confirmation. Increasing beyond 30 is allowed.
- `/api/black-queen`: uncached state, authentication and changes.

## Local Preview

Set these variables in the ignored `.env.local` file, then run `npm run dev`:

```dotenv
BLACK_QUEEN_PASSWORD=<a unique password of at least 12 characters>
BLACK_QUEEN_SESSION_SECRET=<a random secret of at least 32 characters>
```

Only development uses a persistent, locked file in the operating system's temporary directory. Optionally choose a file with `BLACK_QUEEN_LOCAL_FILE`. Do not delete its `.lock` directory while the server is running. A terminated process can leave a lock; stop the server before removing that lock.

This is a local preview, NOT shared internet storage. Localhost links do not work on televisions or phones outside the Mac. Do not advertise the preview count as actual availability.

## Production Prerequisite

The Vercel Upstash integration creates `KV_REST_API_URL` and `KV_REST_API_TOKEN` automatically. The equivalent `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` names are also supported. Configure server-only credentials in the existing Vercel project:

```dotenv
UPSTASH_REDIS_REST_URL=<Redis HTTPS REST endpoint>
UPSTASH_REDIS_REST_TOKEN=<write-capable Redis REST token>
BLACK_QUEEN_PASSWORD=<a unique password of at least 12 characters>
BLACK_QUEEN_SESSION_SECRET=<optional dedicated random secret of at least 32 characters>
```

Redis REST command semantics: https://upstash.com/docs/redis/features/restapi

Do not prefix these variables with NEXT_PUBLIC_. Do not commit credentials. Set production variables before deploying. Production deliberately refuses file or in-memory storage. Do not use a read-only Redis token. Without a dedicated session secret, the server derives a domain-separated signing key using HMAC-SHA256 over the control password with the server-only Redis token. Changing either credential invalidates existing sessions. The owner must enter the production control password; do not publish a test password.

The initial count is 30; it never resets automatically by date, restart or refresh. Changes persist under `mangia:black-queen:v1`. The visual capacity grows if the owner increases availability above 30; reset returns count and capacity to 30. Change availability only to match the actual stock. This is manual tracking, not an integration with Fudo or a payment system.

TVs poll every 5 seconds. If no verified response arrives for 20 seconds, the number is hidden instead of presenting stale availability. A TV with an error never assumes stock is 30. Cookies are HttpOnly and SameSite=Strict; writes require a matching Origin and an authenticated signed session. Login is limited to 10 attempts per address per 15 minutes. Rotate the session secret to invalidate all sessions. Redis Lua atomically compares revisions and deduplicates operation IDs for 24 hours, preventing conflicting or repeated requests from decrementing twice.

The original videos are unchanged. The latest web copies are H.264/MP4 at 1920x1080 for landscape TVs and 720x1280 for portrait devices, without audio, GPS, or original metadata. `poster-tv.jpg` comes from the latest supplied video, at 4 seconds. The earlier video assets remain untouched for older deployments.

## Verification

```sh
node --experimental-strip-types --test tests/black-queen.test.mjs
# With the local dev server running (test changes are reset to 30):
BLACK_QUEEN_TEST_URL=http://127.0.0.1:3003 node --env-file=.env.local --test tests/black-queen-api.test.mjs
npm run lint
npm run build -- --webpack
```

Before launch, test on the actual TV Box browsers and from the phone: sign in, sell once, verify every TV updates, correct the sale, check zero-stock and offline states, then explicitly initialize the real quantity. No promotion prices or dates were invented.
