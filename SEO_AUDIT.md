# SEO audit

## Before this change

- The React app already used `BrowserRouter`, so routes were real paths rather than hash URLs.
- Laravel served the same app shell with HTTP 200 for every unmatched GET path, including nonexistent routes.
- The Blade shell used a single generic title and description and did not output route-specific canonical, social or structured-data metadata.
- The app root was empty in the initial HTML response, leaving syllabus topics, notes and internal links dependent on JavaScript.
- The checked-in `robots.txt` and `sitemap.xml` were static and contained a hard-coded host and a short, stale URL list.
- The NaSu syllabus data ended at topic 1.8. No public guide index, individual exam landing pages, FAQ or contact/privacy pages were routed.
- The measured Vite entry JavaScript was 311.51 kB (95.67 kB gzip). The old `loksewa-pathshala/` Next.js app is not the Laravel Vite entry and is left untouched.

## Changes in this branch

- Kept BrowserRouter paths and added a Laravel route resolver that serves route-specific metadata and meaningful server HTML, with a genuine 404 for unknown paths.
- Added canonical, robots, Open Graph, Twitter, Organization/WebSite, LearningResource/Article and visible-page breadcrumb metadata. Home FAQ schema matches the visible FAQ.
- Added shared JSON content for the 11-topic NaSu syllabus, exam pages, study guides, FAQ and site information. Notes continue to use their existing source text files.
- Added the three requested exam landing pages, three original preparation guides, About, Contact and Privacy pages. Empty or unavailable syllabus/note pages are marked noindex rather than presented as complete material.
- Added dynamic `robots.txt` and `sitemap.xml`, optional IndexNow key verification and `seo:indexnow`, configurable verification and analytics hooks, security/canonical middleware, a branded favicon/manifest and Open Graph images.
- Added route-level React lazy loading and semantic navigation. Public exam cards no longer display unverified paper, vacancy or salary claims.

## Deployment note

This work is local to branch `seo/launch`. It has not been pushed or deployed. Set `APP_URL` on Render and complete the manual actions in [SEO_CHECKLIST.md](./SEO_CHECKLIST.md) before treating indexing or production behavior as verified.
