# firesandladders.tayloriellos.co.uk

Separate Firebase Hosting site in the same project as the main website.

## Changing the site

- Facts, cards, modes, ranks and FAQs: `src/data.mjs`
- Page layout and copy: `src/build.mjs`
- Styles and scripts: `public/styles.css`, `public/site.js` (animations, boards, cards, wheel), `public/game.js` (web game), `public/consent.js` (cookie banner)

After any change run `node firesandladders-site/src/build.mjs`. It rebuilds the HTML, `sitemap.xml` and `llms.txt`, and version-stamps the styles and scripts. Don't edit the HTML in `public/` by hand: the next build overwrites it. When the game changes, update `VERSION` and `UPDATED` in `src/data.mjs`.

Artwork and clips in `public/images` and `public/video` come from the iOS app (`FiresAndLadders` repo), captured with its debug-only `-shot` screenshot mode.

`/play` and the home page share `webGame()` in `build.mjs` and `public/game.js`. The printable PDFs come from `src/printables.mjs`: run it, then rebuild. It repeats the ladder, fire and chance squares from `game.js`, so change both together.

App Store links carry a campaign name (`web_` plus where the button is), which shows installs by source in App Store Connect > Analytics > Acquisition > Campaigns. The QR code on the printables opens `/get`, a redirect in `firebase.json`, so its destination can change after sheets are printed.

## Android testers

`/android` (the sign-up form) and `/tester` (each tester's own page, opened from our emails) use `public/testers.js`. It calls the functions in the `FiresAndLadders` repo, `firebase/`, where the admin page and the emails are too. Deploy those first: without them the form can't work.

## Publishing

Pushing to main does not publish this site. After pushing, run the "Deploy Fires and Ladders site" workflow from the Actions tab.

The press kit zip and `public/images/share.jpg` (the link-preview image, 1200×630) are made by hand, so refresh them when the art or facts change, then rebuild.
