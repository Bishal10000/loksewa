<?php

namespace App\Console\Commands;

use App\Support\SeoPageCatalog;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;

class SeoIndexNow extends Command
{
    protected $signature = 'seo:indexnow';

    protected $description = 'Submit the public sitemap URLs to IndexNow';

    public function handle(SeoPageCatalog $catalog): int
    {
        $key = (string) config('seo.indexnow.key');
        if ($key === '') {
            $this->info('IndexNow was skipped because INDEXNOW_KEY is not configured.');

            return self::SUCCESS;
        }

        $baseUrl = rtrim((string) config('app.url'), '/');
        $host = parse_url($baseUrl, PHP_URL_HOST);
        if (! is_string($host) || $host === '') {
            $this->error('APP_URL must contain a valid host before submitting IndexNow URLs.');

            return self::FAILURE;
        }

        $urlList = array_map(
            fn (array $entry): string => $baseUrl.$entry['path'],
            $catalog->sitemapEntries()
        );

        Http::connectTimeout(3)
            ->timeout(15)
            ->post('https://api.indexnow.org/indexnow', [
                'host' => $host,
                'key' => $key,
                'keyLocation' => $baseUrl.'/'.config('seo.indexnow.key_file'),
                'urlList' => $urlList,
            ])
            ->throw();

        $this->info('Submitted '.count($urlList).' sitemap URLs to IndexNow.');

        return self::SUCCESS;
    }
}
