# SEO checklist

## Deployment configuration

- [x] On Render, set `APP_URL` to `https://loksewa.qzz.io` and redeploy.
- [ ] If using Google Analytics, set `GA_MEASUREMENT_ID`; leave it unset to load no analytics.
- [ ] Add Google and Bing verification values with `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` after signing in to their webmaster tools.
- [x] `INDEXNOW_KEY` is configured on Render and deployed. Keep its value only in Render; never commit it.
- [ ] Verify the key file at `https://loksewa.qzz.io/<INDEXNOW_KEY>.txt` and run `php artisan seo:indexnow` after deployment. Render Shell is unavailable on the current free compute plan, so run the command in a secure environment with `INDEXNOW_KEY` supplied through the process environment. `INDEXNOW_KEY_FILE` defaults to `INDEXNOW_KEY`.

## Search engines

- [ ] Add `https://loksewa.qzz.io` to Google Search Console as a URL-prefix property. The current browser session was signed out.
- [ ] Verify the property using `GOOGLE_SITE_VERIFICATION`, submit `https://loksewa.qzz.io/sitemap.xml`, and inspect the home page and the main exam pages.
- [ ] Add the site to Bing Webmaster Tools, import from Search Console where available, configure verification, and run `php artisan seo:indexnow` after deployments that change public pages. The current browser session was signed out.

## Ongoing content and outreach

- [ ] Share useful pages in Loksewa and study communities only when relevant; do not use unsolicited or misleading promotion.
- [ ] Keep adding original study material and verify changing requirements against the official Public Service Commission website, https://psc.gov.np.
- [ ] Review the sitemap and page metadata after adding or removing public routes.
