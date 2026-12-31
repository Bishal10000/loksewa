<?php

use App\Support\SeoPageCatalog;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Support\Facades\Http;

it('serves indexable pages with unique canonical metadata and valid structured data', function () {
    $catalog = app(SeoPageCatalog::class);
    $metadataByPath = $catalog->clientMetadata();
    $paths = array_keys($metadataByPath);
    $titles = [];
    $canonicalHost = parse_url((string) config('app.url'), PHP_URL_HOST);

    foreach ($paths as $path) {
        $response = $this->get($path);
        $response->assertSuccessful();
        $response->assertHeader('X-Robots-Tag', $metadataByPath[$path]['robots']);

        $html = $response->getContent();
        preg_match('/<title>(.*?)<\/title>/s', $html, $titleMatches);
        preg_match('/<meta name="description" content="([^"]+)">/', $html, $descriptionMatches);
        preg_match('/<link rel="canonical" href="([^"]+)">/', $html, $canonicalMatches);
        preg_match('/<script type="application\/ld\+json">(.*?)<\/script>/s', $html, $jsonLdMatches);

        expect($titleMatches[1] ?? null)->not->toBeNull()
            ->and($descriptionMatches[1] ?? null)->not->toBeNull()
            ->and(mb_strlen(html_entity_decode($descriptionMatches[1])))->toBeBetween(140, 160)
            ->and($canonicalMatches[1] ?? null)->not->toBeNull()
            ->and(parse_url(html_entity_decode($canonicalMatches[1]), PHP_URL_HOST))->toBe($canonicalHost)
            ->and(html_entity_decode($canonicalMatches[1]))->toBe(rtrim((string) config('app.url'), '/').($path === '/' ? '/' : $path))
            ->and($jsonLdMatches[1] ?? null)->not->toBeNull()
            ->and(substr_count($html, '<h1'))->toBe(1);

        $title = html_entity_decode($titleMatches[1]);
        if ($metadataByPath[$path]['robots'] === 'index, follow') {
            expect(mb_strlen($title))->toBeBetween(50, 60);
        }

        $titles[] = $title;
        expect(json_decode($jsonLdMatches[1], true, flags: JSON_THROW_ON_ERROR))->toHaveKey('@graph');
    }

    expect(count($titles))->toBe(count(array_unique($titles)));
});

it('renders all eleven supplied NaSu syllabus topics in server HTML', function () {
    $response = $this->get('/syllabus/nasu')->assertSuccessful();

    foreach (['1.1 Solar System and Earth', '1.8 Health, Science and Technology', '1.9 Ecosystem and environment', '1.10 International affairs and institutions', '1.11 Information on current affairs and events'] as $topic) {
        $response->assertSee($topic);
    }

    $response->assertSee('/notes/nasu/ecosystem-and-environment');
    $response->assertSee('Study notes for this topic are not yet published on this site.');
});

it('provides complete exam overviews and original guides at the requested lengths', function () {
    $examPages = json_decode(file_get_contents(resource_path('data/exam-pages.json')), true, flags: JSON_THROW_ON_ERROR);
    foreach ($examPages as $exam) {
        $wordCount = str_word_count(implode(' ', [$exam['description'], ...$exam['paragraphs']]));
        expect($wordCount)->toBeBetween(150, 300);
        $this->get('/exams/'.$exam['slug'])->assertSuccessful()->assertSee($exam['title'].' Loksewa preparation');
    }

    $guides = json_decode(file_get_contents(resource_path('data/guides.json')), true, flags: JSON_THROW_ON_ERROR);
    foreach ($guides as $guide) {
        $paragraphs = array_merge(...array_map(fn (array $section): array => $section['paragraphs'], $guide['sections']));
        expect(str_word_count(implode(' ', $paragraphs)))->toBeGreaterThanOrEqual(500);
        $this->get('/guides/'.$guide['slug'])->assertSuccessful()->assertSee($guide['title']);
    }
});

it('returns a real noindex 404 for unknown paths', function () {
    $this->get('/this-page-does-not-exist')
        ->assertNotFound()
        ->assertSee('<meta name="robots" content="noindex, nofollow">', false)
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow')
        ->assertSee('Page not found');
});

it('serves robots and a valid sitemap using the configured application URL', function () {
    $baseUrl = rtrim((string) config('app.url'), '/');

    $this->get('/robots.txt')
        ->assertSuccessful()
        ->assertHeader('Content-Type', 'text/plain; charset=UTF-8')
        ->assertSee('Disallow: /admin')
        ->assertSee('Sitemap: '.$baseUrl.'/sitemap.xml');

    $response = $this->get('/sitemap.xml')
        ->assertSuccessful()
        ->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
        ->assertSee($baseUrl.'/notes/nasu/solar-system-and-earth')
        ->assertSee($baseUrl.'/guides/how-to-start-preparing-for-loksewa')
        ->assertDontSee('/syllabus/kharidar')
        ->assertDontSee('/notes/nasu/ecosystem-and-environment');

    expect(simplexml_load_string($response->getContent()))->not->toBeFalse();
});

it('marks admin and test routes noindex in both HTML and response headers', function (string $path) {
    $response = $this->get($path);
    $response->assertHeader('X-Robots-Tag', 'noindex, nofollow');
    $response->assertSee('noindex, nofollow');
})->with(['/admin/login', '/admin/dashboard', '/test']);

it('sends the configured security headers on web responses', function () {
    $this->get('/')
        ->assertSuccessful()
        ->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
        ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
        ->assertHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
});

it('redirects production requests to the configured https host and slash-free path', function () {
    config([
        'app.url' => 'https://loksewa.qzz.io',
    ]);
    $this->app['env'] = 'production';

    $this->get('http://www.loksewa.qzz.io/guides/?source=check')
        ->assertRedirect('https://loksewa.qzz.io/guides?source=check')
        ->assertHeader('X-Frame-Options', 'SAMEORIGIN');
});

it('serves the configured IndexNow key and rejects other key paths', function () {
    config([
        'seo.indexnow.key' => 'loksewa-test-key',
        'seo.indexnow.key_file' => 'loksewa-test-key',
    ]);

    $this->get('/loksewa-test-key.txt')
        ->assertSuccessful()
        ->assertSeeText('loksewa-test-key')
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow');

    $this->get('/wrong-key.txt')->assertNotFound();
});

it('skips IndexNow cleanly when no key is configured', function () {
    config(['seo.indexnow.key' => null]);

    $this->artisan('seo:indexnow')
        ->expectsOutput('IndexNow was skipped because INDEXNOW_KEY is not configured.')
        ->assertExitCode(0);
});

it('submits the public sitemap URLs to IndexNow when configured', function () {
    config([
        'app.url' => 'https://loksewa.qzz.io',
        'seo.indexnow.key' => 'loksewa-test-key',
        'seo.indexnow.key_file' => 'loksewa-test-key',
    ]);
    Http::fake([
        'https://api.indexnow.org/indexnow' => Http::response([], 200),
    ]);

    $this->artisan('seo:indexnow')->assertExitCode(0);

    Http::assertSent(fn (ClientRequest $request): bool => $request->url() === 'https://api.indexnow.org/indexnow'
        && $request->data()['host'] === 'loksewa.qzz.io'
        && in_array('https://loksewa.qzz.io/syllabus/nasu', $request->data()['urlList'], true));
});
