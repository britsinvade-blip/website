# firesandladders.tayloriellos.co.uk

Separate Firebase Hosting site in the same project as the main website. Plain static files in `public/`.

## Going live (once)

1. Create the site: `firebase hosting:sites:create firesandladders-tayloriellos --project <project-id>`
   (if the name is taken, pick another and change `site` in `firebase.json`).
2. Push to main, then run the "Deploy Fires and Ladders site" workflow from the Actions tab.
3. Firebase console > Hosting > that site > Add custom domain: `firesandladders.tayloriellos.co.uk`.
4. Add the DNS record Firebase shows at the domain's DNS provider (Host: `firesandladders`).
5. When https://firesandladders.tayloriellos.co.uk loads:
   - in the root `firebase.json`, 301 `/firesandladders` and `/firesandladders.html` to the new site, and update the root sitemap and links;
   - cookie consent is handled by `public/consent.js` (the free Cookiebot plan covers only the main domain);
   - submit the sitemap in Google Search Console.
