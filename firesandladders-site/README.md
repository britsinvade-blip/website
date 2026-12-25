# firesandladders.tayloriellos.co.uk

Separate Firebase Hosting site in the same project as the main website.

## Changing the site

- Facts, cards, modes, ranks and FAQs: `src/data.mjs`
- Page layout and copy: `src/build.mjs`
- Styles and scripts: `public/styles.css`, `public/site.js` (animations, boards, cards, wheel), `public/game.js` (web game), `public/consent.js` (cookie banner)

After any change run `node firesandladders-site/src/build.mjs`. It rebuilds the HTML, `sitemap.xml` and `llms.txt`, and version-stamps the styles and scripts. Don't edit the HTML in `public/` by hand: the next build overwrites it. When the game changes, update `VERSION` and `UPDATED` in `src/data.mjs`.

Artwork and clips in `public/images` and `public/video` come from the iOS app (`FiresAndLadders` repo), captured with its debug-only `-shot` screenshot mode.

## Publishing

Pushing to main does not publish this site. After pushing, run the "Deploy Fires and Ladders site" workflow from the Actions tab.

The press kit zip and `public/images/share.jpg` (the link-preview image, 1200×630) are made by hand, so refresh them when the art or facts change, then rebuild.
