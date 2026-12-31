# SEO checklist

## Deployment configuration

- [ ] On Render, set `APP_URL` to `https://loksewa.qzz.io` and redeploy.
- [ ] If using Google Analytics, set `GA_MEASUREMENT_ID`; leave it unset to load no analytics.
- [ ] Add Google and Bing verification values with `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` when available.
- [ ] For IndexNow, set `INDEXNOW_KEY` and optionally `INDEXNOW_KEY_FILE`, deploy, then run `php artisan seo:indexnow`.

## Search engines

- [ ] Add `https://loksewa.qzz.io` to Google Search Console as a URL-prefix property.
- [ ] Verify the property using `GOOGLE_SITE_VERIFICATION`, submit `https://loksewa.qzz.io/sitemap.xml`, and inspect the home page and the main exam pages.
- [ ] Add the site to Bing Webmaster Tools, import from Search Console where available, configure IndexNow, then run `php artisan seo:indexnow` after deployments that change public pages.

## Ongoing content and outreach

- [ ] Share useful pages in Loksewa and study communities only when relevant; do not use unsolicited or misleading promotion.
- [ ] Keep adding original study material and verify changing requirements against the official Public Service Commission website, https://psc.gov.np.
- [ ] Review the sitemap and page metadata after adding or removing public routes.
