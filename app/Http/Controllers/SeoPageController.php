<?php

namespace App\Http\Controllers;

use App\Support\SeoPageCatalog;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class SeoPageController
{
    public function show(Request $request, SeoPageCatalog $catalog, string $path = ''): SymfonyResponse
    {
        $page = $catalog->resolve($path);

        if ($page === null) {
            $seo = [
                'title' => 'Page not found | LokSewa Pathshala',
                'description' => 'This page is not available. Browse the published Loksewa syllabus, notes and study guides on LokSewa Pathshala.',
                'robots' => 'noindex, nofollow',
                'canonical' => rtrim((string) config('app.url'), '/').$request->getPathInfo(),
            ];

            return response()
                ->view('errors.404', compact('seo'), Response::HTTP_NOT_FOUND)
                ->header('X-Robots-Tag', 'noindex, nofollow');
        }

        return response()
            ->view('app', [
                'seo' => $page,
                'fallback' => $page['fallback'],
                'seoMap' => $catalog->clientMetadata(),
                'analyticsId' => config('seo.analytics_id'),
                'googleVerification' => config('seo.google_site_verification'),
                'bingVerification' => config('seo.bing_site_verification'),
            ])
            ->header('X-Robots-Tag', $page['robots']);
    }

    public function robots(): SymfonyResponse
    {
        $content = implode("\n", [
            'User-agent: *',
            'Allow: /',
            'Disallow: /admin',
            'Disallow: /api',
            'Disallow: /login',
            'Disallow: /test',
            'Sitemap: '.rtrim((string) config('app.url'), '/').'/sitemap.xml',
            '',
        ]);

        return response($content)
            ->header('Content-Type', 'text/plain; charset=UTF-8')
            ->header('Cache-Control', 'public, max-age=10800');
    }

    public function sitemap(SeoPageCatalog $catalog): SymfonyResponse
    {
        return response()
            ->view('seo.sitemap', [
                'entries' => $catalog->sitemapEntries(),
                'baseUrl' => rtrim((string) config('app.url'), '/'),
            ])
            ->header('Content-Type', 'application/xml; charset=UTF-8')
            ->header('Cache-Control', 'public, max-age=10800');
    }

    public function indexNowKey(string $key): SymfonyResponse
    {
        $expectedKey = (string) config('seo.indexnow.key');

        if ($expectedKey === '' || ! hash_equals($expectedKey, $key)) {
            return response('Not Found', Response::HTTP_NOT_FOUND)
                ->header('Content-Type', 'text/plain; charset=UTF-8')
                ->header('X-Robots-Tag', 'noindex, nofollow');
        }

        return response($expectedKey)
            ->header('Content-Type', 'text/plain; charset=UTF-8')
            ->header('X-Robots-Tag', 'noindex, nofollow');
    }
}
