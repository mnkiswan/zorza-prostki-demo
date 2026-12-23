# Zorza · Prostki

Astro static site with Polish copy, GSAP and concept imagery. The demo is intentionally marked noindex. Replace the AI photographs and confirm hours and prices before launch.

## Development

Use Node 24 and run `npm ci`, then `npm run dev`. Edit shared business information in `src/data.ts`. Build with `npm run build`. Cloudflare Pages serves the contents of `dist`.

## Browser checks

Run `npm run build` and serve the build with `python3 -m http.server 4340 -d dist`. In a second terminal run `npm test`. Set CHROMIUM_PATH if Chromium is installed outside /usr/bin/chromium. The scripts save diagnostic screenshots under /tmp.

Each browser test accepts a base URL including the final slash. For example, `node tour-test.mjs https://zorza-prostki-demo.pages.dev/` checks full playback and reduced-motion opt-in, pausing, resuming and taking control. Run `node gallery-test.mjs https://zorza-prostki-demo.pages.dev/` to check image navigation, focus restoration and chapter returns.

To check the layout manually, compare portrait and landscape, reduced motion, the three business pages and the homepage with ?tour=1. Confirm that the contact information is legible without triggering an external phone or email action.
