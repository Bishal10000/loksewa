<?php

namespace App\Support;

use Carbon\CarbonImmutable;
use Illuminate\Support\Str;

class SeoPageCatalog
{
    /**
     * @var array<string, array<mixed>>
     */
    private array $contentData = [];

    /**
     * Resolve a public or intentionally noindex SPA path into its page data.
     *
     * @return array<string, mixed>|null
     */
    public function resolve(string $path): ?array
    {
        $path = trim($path, '/');

        if ($path === '') {
            return $this->page('home', '/', 'Loksewa Syllabus, Notes and Guides | LokSewa Pathshala', $this->description(
                'Find a Loksewa syllabus, topic-based NaSu notes and practical study guides. Browse materials in English and Nepali, and verify current requirements in official PSC notices.'
            ), [
                'type' => 'home',
                'title' => 'Loksewa syllabus, notes and study guides',
                'intro' => 'Find topic-based NaSu notes, an organized syllabus outline and practical preparation guidance. Confirm current recruitment details with the official Public Service Commission notice.',
                'sections' => [],
                'faqs' => $this->data('site-pages')['faqs'],
            ]);
        }

        if ($path === 'syllabus') {
            return $this->page('syllabus-index', '/syllabus', 'Loksewa Syllabus Outline in English and Nepali | LokSewa', $this->description(
                'Browse the available Loksewa syllabus outline and find topic links for NaSu. Study materials are available for selected topics; verify current instructions in the official PSC notice.'
            ), [
                'type' => 'syllabus-index',
                'title' => 'Loksewa syllabus',
                'intro' => 'Choose an exam preparation page and review the syllabus material currently published on this site.',
                'exams' => $this->data('exam-pages'),
                'sections' => [],
            ]);
        }

        if (preg_match('/^syllabus\/([a-z0-9-]+)$/', $path, $matches) === 1) {
            return $this->syllabusPage($matches[1]);
        }

        if ($path === 'notes') {
            return $this->page('notes-index', '/notes', 'Loksewa Study Notes for Exam Preparation | LokSewa', $this->description(
                'Browse published Loksewa study notes by exam and topic. Open the NaSu collection for bilingual topic reading and knowledge checks, and verify current rules with the official PSC notice.'
            ), [
                'type' => 'notes-index',
                'title' => 'Loksewa study notes',
                'intro' => 'Browse the study notes currently published on LokSewa Pathshala. Resources are supplementary and are not official recruitment notices.',
                'exams' => $this->data('exam-pages'),
                'sections' => [],
            ]);
        }

        if (preg_match('/^notes\/([a-z0-9-]+)$/', $path, $matches) === 1) {
            return $this->notesExamPage($matches[1]);
        }

        if (preg_match('/^notes\/([a-z0-9-]+)\/([a-z0-9-]+)$/', $path, $matches) === 1) {
            return $this->notePage($matches[1], $matches[2]);
        }

        if (preg_match('/^exams\/([a-z0-9-]+)$/', $path, $matches) === 1) {
            return $this->examPage($matches[1]);
        }

        if ($path === 'guides') {
            return $this->page('guides-index', '/guides', 'Loksewa Preparation Guides and Study Tips | LokSewa', $this->description(
                'Read practical Loksewa preparation guides about syllabus planning, study routines and comparing post notices. Confirm current eligibility and exam details with the official PSC.'
            ), [
                'type' => 'guides-index',
                'title' => 'Loksewa study guides',
                'intro' => 'Practical guidance for reading an official syllabus, organizing study and comparing public-service notices.',
                'guides' => $this->data('guides'),
                'sections' => [],
            ]);
        }

        if (preg_match('/^guides\/([a-z0-9-]+)$/', $path, $matches) === 1) {
            return $this->guidePage($matches[1]);
        }

        if (in_array($path, ['about', 'contact', 'privacy'], true)) {
            return $this->infoPage($path);
        }

        if (in_array($path, ['admin/login', 'admin/dashboard'], true)) {
            $title = $path === 'admin/login'
                ? 'LokSewa Pathshala Admin Login | Private Access Page'
                : 'LokSewa Pathshala Admin Dashboard | Private Page';

            return $this->page('admin', '/'.$path, $title.' | LokSewa Pathshala', $this->description(
                'Administrative access for LokSewa Pathshala. This page is not part of the public study resources and is not indexed.'
            ), [
                'type' => 'admin',
                'title' => $title,
                'intro' => 'Administrative access.',
                'sections' => [],
            ], false);
        }

        return null;
    }

    /**
     * @return array<int, array{path: string, lastmod: string}>
     */
    public function sitemapEntries(): array
    {
        $paths = [
            '/',
            '/syllabus',
            '/syllabus/nasu',
            '/notes',
            '/notes/nasu',
            '/exams/kharidar',
            '/exams/nasu',
            '/exams/sakha-adhikrit',
            '/guides',
            '/about',
            '/contact',
            '/privacy',
        ];

        foreach ($this->data('notes-index') as $note) {
            if ($note['indexable'] && in_array('nasu', $note['examSlugs'], true)) {
                $paths[] = '/notes/nasu/'.$note['slug'];
            }
        }

        foreach ($this->data('guides') as $guide) {
            $paths[] = '/guides/'.$guide['slug'];
        }

        return collect(array_unique($paths))
            ->map(fn (string $path): array => [
                'path' => $path,
                'lastmod' => $this->lastModifiedFor($path),
            ])
            ->values()
            ->all();
    }

    /**
     * @return array<string, array{title: string, description: string, canonical: string, robots: string}>
     */
    public function clientMetadata(): array
    {
        $paths = array_column($this->sitemapEntries(), 'path');
        $paths = [
            ...$paths,
            '/admin/login',
            '/admin/dashboard',
            '/syllabus/kharidar',
            '/syllabus/sakha-adhikrit',
            '/notes/kharidar',
            '/notes/sakha-adhikrit',
            '/notes/kharidar/geography-of-nepal',
        ];
        foreach ($this->data('notes-index') as $note) {
            if (in_array('nasu', $note['examSlugs'], true)) {
                $paths[] = '/notes/nasu/'.$note['slug'];
            }
        }
        $metadata = [];

        foreach (array_unique($paths) as $path) {
            $page = $this->resolve($path);
            if ($page !== null) {
                $metadata[$path] = [
                    'title' => $page['title'],
                    'description' => $page['description'],
                    'canonical' => $page['canonical'],
                    'robots' => $page['robots'],
                ];
            }
        }

        return $metadata;
    }

    /**
     * @param  array<string, mixed>  $fallback
     * @param  array<int, array{label: string, url?: string}>  $breadcrumbs
     * @return array<string, mixed>
     */
    private function page(string $type, string $path, string $title, string $description, array $fallback, bool $indexable = true, array $breadcrumbs = []): array
    {
        $baseUrl = rtrim((string) config('app.url'), '/');
        $canonical = $baseUrl.$path;
        $description = $this->description($description);
        $ogImagePath = match ($path) {
            '/exams/kharidar' => '/og/kharidar.png',
            '/exams/nasu' => '/og/nasu.png',
            '/exams/sakha-adhikrit' => '/og/sakha-adhikrit.png',
            default => '/og/default.png',
        };
        $jsonLd = $this->jsonLd($type, $title, $description, $canonical, $breadcrumbs, $fallback);

        return [
            'type' => $type,
            'path' => $path,
            'title' => $title,
            'description' => $description,
            'canonical' => $canonical,
            'robots' => $indexable ? 'index, follow' : 'noindex, nofollow',
            'ogImage' => $baseUrl.$ogImagePath,
            'jsonLd' => $jsonLd,
            'breadcrumbs' => $breadcrumbs,
            'fallback' => $fallback,
        ];
    }

    private function syllabusPage(string $slug): ?array
    {
        $exam = $this->find($this->data('exam-pages'), 'slug', $slug);
        if ($exam === null) {
            return null;
        }

        $topics = $slug === 'nasu' ? $this->data('syllabus')['nasu']['topics'] : [];
        $breadcrumbs = [
            ['label' => 'Syllabus', 'url' => '/syllabus'],
            ['label' => $exam['title']],
        ];
        $fallback = [
            'type' => 'syllabus',
            'title' => $exam['title'].' syllabus',
            'intro' => $slug === 'nasu'
                ? 'This outline lists NaSu topics 1.1 through 1.11 with topic-based study notes and knowledge checks. Verify current wording and requirements in the official PSC notice.'
                : 'An official syllabus outline for this exam is not currently published on this site. Check the current Public Service Commission notice for the applicable syllabus and requirements.',
            'topics' => $topics,
            'sections' => [],
            'officialUrl' => 'https://psc.gov.np',
        ];

        $title = match ($slug) {
            'nasu' => 'NaSu Syllabus: Topics 1.1–1.11 | LokSewa Pathshala',
            'kharidar' => 'Kharidar Syllabus Topics and Guide | LokSewa Pathshala',
            default => 'Section Officer Syllabus Guide | LokSewa Pathshala',
        };
        $description = $slug === 'nasu'
            ? 'Review the NaSu syllabus outline from topics 1.1 to 1.11, with links to published notes for selected topics. Verify current wording and requirements in the official PSC notice.'
            : $exam['description'].' Use the current official PSC notice to confirm the applicable syllabus and requirements before planning your preparation.';

        return $this->page('syllabus', '/syllabus/'.$slug, $title, $description, $fallback, $slug === 'nasu', $breadcrumbs);
    }

    private function notesExamPage(string $slug): ?array
    {
        $exam = $this->find($this->data('exam-pages'), 'slug', $slug);
        if ($exam === null) {
            return null;
        }

        $notes = array_values(array_filter(
            $this->data('notes-index'),
            fn (array $note): bool => in_array($slug, $note['examSlugs'], true)
        ));
        $indexable = $slug === 'nasu' && count(array_filter($notes, fn (array $note): bool => $note['indexable'])) > 0;
        $breadcrumbs = [
            ['label' => 'Study notes', 'url' => '/notes'],
            ['label' => $exam['title']],
        ];

        return $this->page(
            'notes-exam',
            '/notes/'.$slug,
            match ($slug) {
                'nasu' => 'NaSu Study Notes and Quizzes for Loksewa | LokSewa',
                'kharidar' => 'Kharidar Study Notes and Resources | LokSewa Pathshala',
                default => 'Section Officer Study Resources and Notes | LokSewa',
            },
            $slug === 'nasu'
                ? 'Read published NaSu topic notes and use interactive knowledge checks for revision. Topics are linked by subject; confirm the latest syllabus in the official PSC notice.'
                : 'Browse study materials currently listed for '.$exam['title'].'. Some topics do not yet have published notes. Verify current requirements in the official PSC notice.',
            [
                'type' => 'notes-exam',
                'title' => $exam['title'].' study notes',
                'intro' => $slug === 'nasu'
                    ? 'Open the published topic notes below. Each available note is a study aid; check the official syllabus to make sure your preparation covers every required topic.'
                    : 'Study notes for this exam are not currently published here. Check the official PSC notice for current syllabus details.',
                'notes' => $notes,
                'sections' => [],
            ],
            $indexable,
            $breadcrumbs
        );
    }

    private function notePage(string $examSlug, string $noteSlug): ?array
    {
        $note = $this->find($this->data('notes-index'), 'slug', $noteSlug, fn (array $item): bool => in_array($examSlug, $item['examSlugs'], true));
        if ($note === null) {
            return null;
        }

        $exam = $this->find($this->data('exam-pages'), 'slug', $examSlug);
        if ($exam === null) {
            return null;
        }

        $rawContent = null;
        if ($note['sourceFile'] !== null) {
            $rawContent = file_get_contents(resource_path('js/data/study-content/'.$note['sourceFile']));
        }

        $breadcrumbs = [
            ['label' => 'Syllabus', 'url' => '/syllabus'],
            ['label' => $exam['title'].' syllabus', 'url' => '/syllabus/'.$examSlug],
            ['label' => $exam['title'].' study notes', 'url' => '/notes/'.$examSlug],
            ['label' => $note['title']],
        ];

        return $this->page(
            'note',
            '/notes/'.$examSlug.'/'.$noteSlug,
            $this->noteTitle($note['title'], $examSlug),
            $note['indexable']
                ? 'Read '.$note['title'].' as a topic-based NaSu study note with bilingual explanations, structured revision and an interactive knowledge check. Confirm current requirements in the official PSC notice.'
                : 'This study-note page is listed for '.$exam['title'].', but note content is not currently published. Review the current syllabus and requirements in the official PSC notice.',
            [
                'type' => 'note',
                'title' => $note['title'],
                'intro' => $note['indexable']
                    ? 'Topic-based study notes and revision material for NaSu preparation. Verify time-sensitive details against official sources.'
                    : 'Study material for this topic is not currently published on this page.',
                'rawContent' => $rawContent,
                'sections' => [],
            ],
            $note['indexable'],
            $breadcrumbs
        );
    }

    private function examPage(string $slug): ?array
    {
        $exam = $this->find($this->data('exam-pages'), 'slug', $slug);
        if ($exam === null) {
            return null;
        }

        $breadcrumbs = [['label' => $exam['title']]];

        return $this->page(
            'exam',
            '/exams/'.$slug,
            match ($slug) {
                'kharidar' => 'Kharidar Loksewa Preparation Guide | LokSewa Pathshala',
                'nasu' => 'NaSu Loksewa Preparation Guide | LokSewa Pathshala',
                default => 'Section Officer Exam Overview and Study Guide | LokSewa',
            },
            $exam['description'],
            [
                'type' => 'exam',
                'title' => $exam['title'].' Loksewa preparation',
                'intro' => $exam['description'],
                'paragraphs' => $exam['paragraphs'],
                'sections' => [],
                'exam' => $exam,
            ],
            true,
            $breadcrumbs
        );
    }

    private function guidePage(string $slug): ?array
    {
        $guide = $this->find($this->data('guides'), 'slug', $slug);
        if ($guide === null) {
            return null;
        }

        $breadcrumbs = [
            ['label' => 'Study guides', 'url' => '/guides'],
            ['label' => $guide['title']],
        ];
        $title = match ($slug) {
            'how-to-start-preparing-for-loksewa' => 'How to Start Loksewa Preparation | LokSewa Pathshala',
            'how-to-read-a-loksewa-syllabus' => 'How to Read a Loksewa Syllabus | LokSewa Pathshala',
            default => 'Kharidar, NaSu and Section Officer Overview | LokSewa',
        };

        return $this->page('guide', '/guides/'.$slug, $title, $guide['description'], [
            'type' => 'guide',
            'title' => $guide['title'],
            'intro' => $guide['description'],
            'sections' => $guide['sections'],
            'related' => $guide['related'],
        ], true, $breadcrumbs);
    }

    private function infoPage(string $slug): array
    {
        $content = $this->data('site-pages')[$slug];
        $titles = [
            'about' => 'About LokSewa Pathshala | Independent Study Resource',
            'contact' => 'Contact LokSewa Pathshala | Site Information and Support',
            'privacy' => 'LokSewa Pathshala Privacy Policy | Visitor Information',
        ];
        $breadcrumbs = [['label' => $content['title']]];

        return $this->page('info', '/'.$slug, $titles[$slug], $content['description'], [
            'type' => 'info',
            'title' => $content['title'],
            'intro' => $content['paragraphs'][0],
            'paragraphs' => array_slice($content['paragraphs'], 1),
            'sections' => [],
        ], true, $breadcrumbs);
    }

    /**
     * @param  array<int, array{label: string, url?: string}>  $breadcrumbs
     * @param  array<string, mixed>  $fallback
     * @return array<int, array<string, mixed>>
     */
    private function jsonLd(string $type, string $title, string $description, string $canonical, array $breadcrumbs, array $fallback): array
    {
        $graph = [
            [
                '@type' => 'Organization',
                '@id' => rtrim((string) config('app.url'), '/').'/#organization',
                'name' => 'LokSewa Pathshala',
                'url' => rtrim((string) config('app.url'), '/'),
                'logo' => rtrim((string) config('app.url'), '/').'/favicon.svg',
            ],
            [
                '@type' => 'WebSite',
                '@id' => rtrim((string) config('app.url'), '/').'/#website',
                'name' => 'LokSewa Pathshala',
                'url' => rtrim((string) config('app.url'), '/'),
                'inLanguage' => ['en', 'ne'],
                'publisher' => ['@id' => rtrim((string) config('app.url'), '/').'/#organization'],
            ],
        ];

        if (in_array($type, ['note', 'syllabus', 'exam', 'guide'], true)) {
            $graph[] = [
                '@type' => $type === 'guide' ? 'Article' : 'LearningResource',
                'headline' => $fallback['title'] ?? $title,
                'description' => $description,
                'url' => $canonical,
                'inLanguage' => ['en', 'ne'],
                'isAccessibleForFree' => true,
                'publisher' => ['@id' => rtrim((string) config('app.url'), '/').'/#organization'],
            ];
        }

        if ($type === 'home') {
            $graph[] = [
                '@type' => 'FAQPage',
                'mainEntity' => array_map(
                    fn (array $faq): array => [
                        '@type' => 'Question',
                        'name' => $faq['question'],
                        'acceptedAnswer' => ['@type' => 'Answer', 'text' => $faq['answer']],
                    ],
                    $fallback['faqs']
                ),
            ];
        }

        if ($breadcrumbs !== []) {
            $items = [[
                '@type' => 'ListItem',
                'position' => 1,
                'name' => 'Home',
                'item' => rtrim((string) config('app.url'), '/').'/',
            ]];
            foreach ($breadcrumbs as $breadcrumb) {
                $items[] = [
                    '@type' => 'ListItem',
                    'position' => count($items) + 1,
                    'name' => $breadcrumb['label'],
                    ...(isset($breadcrumb['url'])
                        ? ['item' => rtrim((string) config('app.url'), '/').$breadcrumb['url']]
                        : []),
                ];
            }
            $graph[] = ['@type' => 'BreadcrumbList', 'itemListElement' => $items];
        }

        return ['@context' => 'https://schema.org', '@graph' => $graph];
    }

    private function noteTitle(string $noteTitle, string $examSlug): string
    {
        preg_match('/^(\d+\.\d+)\s+(.*)$/', $noteTitle, $matches);

        if (count($matches) !== 3) {
            return $examSlug === 'kharidar'
                ? 'Kharidar Geography of Nepal Study Notes | LokSewa'
                : 'Loksewa Study Notes and Revision | LokSewa Pathshala';
        }

        return match ($matches[1]) {
            '1.3' => 'NaSu 1.3 Geography of Nepal Study Notes | LokSewa Pathshala',
            '1.4' => 'NaSu 1.4 World History Exam Study Notes | LokSewa Pathshala',
            '1.5' => 'NaSu 1.5 History of Nepal Study Notes | LokSewa Pathshala',
            '1.6' => 'NaSu 1.6 Social and Cultural Notes | LokSewa Pathshala',
            '1.8' => 'NaSu 1.8 Health, Science and Technology Notes | LokSewa',
            '1.9' => 'NaSu 1.9 Ecosystem and Environment Notes | LokSewa',
            '1.10' => 'NaSu 1.10 International Affairs and Institutions | LokSewa',
            '1.11' => 'NaSu 1.11 Current Affairs Study Notes | LokSewa Pathshala',
            default => 'NaSu '.$matches[1].' '.$matches[2].' Study Notes | LokSewa',
        };
    }

    private function description(string $description): string
    {
        $description = Str::squish($description);
        $minimumLength = 140;
        $maximumLength = 160;
        $suffix = ' Review related study links and verify current details in the official PSC notice.';

        if (mb_strlen($description) < $minimumLength) {
            $description = rtrim($description, '.').' '.$suffix;
        }

        if (mb_strlen($description) <= $maximumLength) {
            return $description;
        }

        $description = mb_substr($description, 0, $maximumLength - 1);
        $description = preg_replace('/\s+\S*$/u', '', $description) ?? $description;

        return rtrim($description, ' ,;:-').'…';
    }

    /**
     * @param  array<int, array<string, mixed>>  $items
     * @return array<string, mixed>|null
     */
    private function find(array $items, string $field, string $value, ?callable $filter = null): ?array
    {
        foreach ($items as $item) {
            if ($item[$field] === $value && ($filter === null || $filter($item))) {
                return $item;
            }
        }

        return null;
    }

    /**
     * @return array<mixed>
     */
    private function data(string $name): array
    {
        if (array_key_exists($name, $this->contentData)) {
            return $this->contentData[$name];
        }

        $path = resource_path('data/'.$name.'.json');
        $contents = file_get_contents($path);

        if ($contents === false) {
            throw new \RuntimeException("Could not read SEO content file: {$path}");
        }

        $this->contentData[$name] = json_decode($contents, true, flags: JSON_THROW_ON_ERROR);

        return $this->contentData[$name];
    }

    private function lastModifiedFor(string $path): string
    {
        $sourcePaths = [
            resource_path('data/syllabus.json'),
            resource_path('data/notes-index.json'),
            resource_path('data/exam-pages.json'),
            resource_path('data/guides.json'),
            resource_path('data/site-pages.json'),
        ];

        if (preg_match('#^/notes/nasu/([a-z0-9-]+)$#', $path, $matches) === 1) {
            $note = $this->find($this->data('notes-index'), 'slug', $matches[1]);
            if ($note && $note['sourceFile']) {
                $sourcePaths[] = resource_path('js/data/study-content/'.$note['sourceFile']);
            }
        }

        $latest = max(array_map('filemtime', $sourcePaths));

        return CarbonImmutable::createFromTimestamp($latest)->toDateString();
    }
}
