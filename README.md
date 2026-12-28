# Afterdial

A static, pre-rendered Vite, React, TypeScript and Tailwind site with one Cloudflare Pages Function for signups. Use Node 22.23.2 or a compatible current LTS.

## Local preview

- `npm ci` installs from the lockfile. Run `npm run dev` to preview the site.
- `npm run typecheck`, `npm test` and `npm run build` validate types, exercise the waitlist and transcript, and generate `dist/`.
- `npm run preview` serves the production HTML. Vite alone does not execute Pages Functions. An unavailable endpoint produces the error state.
- After building, run `npm run qa` for pre-launch or `npm run qa -- --live` for the live build. The test starts a local preview, mocks signup requests, and saves screenshots to `.qa/`. It uses installed Edge in headless mode. Set `BROWSER_CHANNEL=chrome` to use installed Chrome.

## Cloudflare Pages

1. Set the build command to `npm run build` and the output to `dist`. Deploy from the project root so Pages can discover `functions/api/waitlist.ts`. Keep raw assets and QA captures private.
2. Set `SITE_URL` to the public HTTPS origin for canonical and social links. It defaults to `CF_PAGES_URL`, then `https://afterdial-web.pages.dev`.
3. In the Pages dashboard, open Settings → Bindings → Add → KV namespace. Name the binding `WAITLIST_KV`, select a private namespace, and redeploy. Use a separate namespace for previews. Only `/api/waitlist` invokes the function. Consider rate limiting that path before promoting the link.
4. POST JSON `{"email":"person@example.org"}` to `/api/waitlist` (1,024 bytes maximum). The function trims and lowercases the email, then stores `{ email, createdAt }` under `waitlist:<email>`. Both keys and values contain personal data. An existing record returns 200 without a rewrite. KV is eventually consistent, so simultaneous requests can race. A missing or unavailable binding returns 503. The function only collects addresses. Arrange the launch email separately and delete the list when it is no longer needed. Align the privacy notice with this collection before public signup.
5. To use a different provider, change `WAITLIST_ENDPOINT` in `src/config/site.ts`. The endpoint should accept JSON, support the site's origin, and return a successful HTTP status only after storage. The form handles 204 and JSON success responses.
6. Supply confirmed HTTPS Instagram and TikTok profile URLs in `SOCIAL`. Empty and placeholder links stay hidden. Overview, Privacy, Terms and Support are local HTML entries with shared navigation and metadata in vite.config.ts. Keep the policy text synchronized with approved revisions.
7. Once the listing is publicly reachable, set `APP_LIVE` to `true` and rebuild. Verify the QR on a second phone and the Smart App Banner on eligible iPhone Safari. The same flag disables new waitlist writes.

## Artwork and media

The optimized files in `public/` are enough to build. `npm run media` regenerates the portraits, crops, app icons and video from the original files in `assets-raw/` using FFmpeg and sharp. `npm run social` creates the 1200 × 630 social preview using local fonts and the existing icon and landscape.

The transcript and featured quote share `src/config/transcript.ts`. Vite serves the WebVTT locally and emits it during builds. The MP4 URL is assigned only by a play gesture.

Add approved same-subject portraits to `public/media/prashu-50.webp` or `public/media/prashu-90.webp`. Restart the dev server or rebuild to enable available choices. Match the framing of the 576 × 976 poster. The Challenge Card is a web rendering of the light design, with the original selfie. It contains no audio.
