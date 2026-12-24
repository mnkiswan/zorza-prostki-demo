# Zorza · private photographic edition

The real-photography branch is a separate review build. Main retains the public concept site. All photos in this branch are served as encrypted WebP files. No original photos or access keys belong in Git. The site requires HTTPS or localhost for Web Crypto.

The private archive has 66 distinct photo files from Zorza’s website, Google Hotels and Tripadvisor. Four bread photographs are illustrative photographs from the bakery page, including stock images. They do not establish where the baking took place. Menu and lodging photos show the venue and are not evidence of a specific dish or numbered cottage. Confirm rights and current accuracy with the owner before commercial use. Refer to the separately supplied source register.

## Rebuilding

Use Node 24 and npm ci. Set ZORZA_PHOTOS to the external directory of numbered JPEG files and ZORZA_KEY to a private 32-byte base64url key. Run npm run build and serve dist on localhost. Supply the invitation fragment #view= followed by the key once per browser tab. Anyone holding the invitation can view the photographs. Never include the key in a path, log, repository or public link. Deploy only as a preview branch.

Run node archive-test.mjs with a URL ending in / and the same environment key to check image loading, page switches and gallery keyboard navigation. The test writes local screenshots to /tmp. The build rejects unassigned image tags or leftover concept image references. The original main-branch tests assume the public demo without a gate.

Photo ordering and Polish captions are in src/photos.ts. To prepare rate changes use node scripts/editor.mjs and export the revised offer to src/offer.json before rebuilding. Verify all rates and service information with the owner.

## Demonstration inbox

The preview branch has an isolated Cloudflare KV binding named ZORZA_DEMO. Only anonymous test fields are stored for 24 hours. No email, customer contact details or inventory changes are supported. A private invitation permits test creation only. The separate staff invitation permits listing and marking entries as read. KV propagation can take a minute. This is not a production booking service.

With the photo build complete, set STAFF_KEY to a separate random 32-byte hex secret and run node scripts/inbox.mjs with ZORZA_KEY still set. Publish the output dist/_worker.js as the Pages Worker bundle only, excluding it from the static asset manifest. Never serve the Worker source as a static file. Use a preview branch with the ZORZA_DEMO binding, never main. The staff link is /skrzynka/ with a fragment parameter named staff. Never commit or publish invitations. Test with node demo-test.mjs followed by the preview URL with trailing slash. This creates three synthetic requests.

Before taking real bookings, confirm the owner's provider, recipient, policies, customer-data handling, real-time availability integration and routing. Obtain publication rights separately. Do not enable personal data collection in this test inbox.
