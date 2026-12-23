# Zorza · Prostki

Astro static site with Polish copy, GSAP and concept imagery. The demo is intentionally marked noindex. Replace the AI photographs and confirm hours and prices before launch.

## Development

Use Node 24 and run `npm ci`, then `npm run dev`. Edit shared business information in `src/data.ts`. Build with `npm run build`. Cloudflare Pages serves the contents of `dist`.

## Browser checks

Run `npm run build` and serve the build with `python3 -m http.server 4340 -d dist`. In a second terminal run `npm test`. Set CHROMIUM_PATH if Chromium is installed outside /usr/bin/chromium. The scripts save diagnostic screenshots under /tmp.

Each browser test accepts a base URL including the final slash. For example, `node tour-test.mjs https://zorza-prostki-demo.pages.dev/` checks full playback and reduced-motion opt-in, pausing, resuming and taking control. Run `node gallery-test.mjs https://zorza-prostki-demo.pages.dev/` to check image navigation, focus restoration and chapter returns.

To check the layout manually, compare portrait and landscape, reduced motion, the three business pages and the homepage with ?tour=1. Confirm that the contact information is legible without triggering an external phone or email action.

## Client preview

The standard build contains only the public concept imagery. For private review, set ZORZA_PHOTOS to the external folder of approved WebP files and ZORZA_KEY to a random 32-byte key encoded as base64url. Keep both inputs outside this public repository. Run npm run build:preview and deploy dist. The /preview/ route uses AES-GCM encrypted photos. The viewing link ends in /preview/#view=KEY and must only be shared privately. The key is stored in sessionStorage for navigation and removed from the address bar. Anyone with the original link can view and save the pictures. Do not put the link in issues or logs. A subsequent plain build will omit the preview. Older deployment URLs and any copies may still exist.

Run node preview-test.mjs with ZORZA_KEY set and a base URL including its trailing slash to verify locked and unlocked states.

## Visitor features

The interactive triptych and the three four-frame stories use AI concept sheets in public/story*.webp. The pictures are illustrative. Gallery images in the private presentation are labeled separately. Edit story copy in src/Story.astro. The Warsaw time indicators in src/Visit.astro reflect standard hours only. Keep them in sync with src/data.ts.

Stay estimates and the prefilled email link are in src/Stay.astro. Verify rates against https://zorza-prostki.pl/noclegi/ceny/ before changing them. These calculations do not reserve inventory or transmit information. The experience-test.mjs browser test checks three nights spanning a daylight saving change, room price ranges, and navigation into each photo story.

## Scroll albums

The three homepage albums use nine frames each. Public images come from concept sheets. For private review only, archive IDs 100, 101, 104, 110, 132 and 133 come from the linked Google Hotels listing. IDs 151, 153, 154, 156 and 158 come from the linked Tripadvisor listing. Other archive IDs come from Zorza's website. These are references, with no public reuse license assumed. Keep the photographs and invitation outside Git.

Run `node scroll-test.mjs http://127.0.0.1:4399/` against a served build to check forward and reverse scroll, captions and manual navigation at two viewport sizes. The optional tour lasts 179 seconds.

## Visitor guide and owner handoff

The primary site is Polish. The short travel guides at /plan/pl/, /plan/en/ and /plan/de/ summarize the visit in three languages. /przyjecia/ prepares an email draft. Both enquiries require the guest to send the message and Zorza to confirm. No live availability is implied.

Run node scripts/editor.mjs to create the local Polish editor Zorza-editor.html from src/offer.json. It never sends data. Review the exported offer.json, replace src/offer.json, rebuild and test before deploying. Photos are illustrative. Confirm all named dishes, rates, amenities, allergens, room types and event capacity before launch. The official room overview and accommodation detail pages disagree about inventory. Check guestbook permissions before publishing any review excerpts or customer photos.

Keep noindex on demos. Set the production social image origin in src/Meta.astro, verify structured data, clear photo rights and replace concept images before launch. Refresh opening hours in src/data.ts, src/Visit.astro, src/Meta.astro and the visitor guides together.

Run node visitor-test.mjs with the base URL ending in a slash. Set AXE to a local axe.min.js path to include automated accessibility checks. The test simulates a request and does not send email.
