<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#080C14">
    <meta name="description" content="{{ $seo['description'] }}">
    <meta name="robots" content="{{ $seo['robots'] }}">
    <link rel="canonical" href="{{ $seo['canonical'] }}">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="manifest" href="/site.webmanifest">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Noto+Sans+Devanagari:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <title>{{ $seo['title'] }}</title>

    <meta property="og:type" content="{{ in_array($seo['type'], ['note', 'guide'], true) ? 'article' : 'website' }}">
    <meta property="og:title" content="{{ $seo['title'] }}">
    <meta property="og:description" content="{{ $seo['description'] }}">
    <meta property="og:url" content="{{ $seo['canonical'] }}">
    <meta property="og:image" content="{{ $seo['ogImage'] }}">
    <meta property="og:locale" content="en_US">
    <meta property="og:locale:alternate" content="ne_NP">
    <meta property="og:site_name" content="LokSewa Pathshala">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{{ $seo['title'] }}">
    <meta name="twitter:description" content="{{ $seo['description'] }}">
    <meta name="twitter:image" content="{{ $seo['ogImage'] }}">

    @if ($googleVerification)
        <meta name="google-site-verification" content="{{ $googleVerification }}">
    @endif
    @if ($bingVerification)
        <meta name="msvalidate.01" content="{{ $bingVerification }}">
    @endif

    <script type="application/ld+json">@json($seo['jsonLd'], JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_AMP | JSON_HEX_QUOT)</script>

    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
        @vite(['resources/js/main.jsx'])
    @endif
</head>
<body class="bg-slate-950">
    <div id="root">
        <main class="seo-server-content">
            @if (!empty($seo['breadcrumbs']))
                <nav aria-label="Breadcrumb">
                    <ol>
                        <li><a href="/">Home</a></li>
                        @foreach ($seo['breadcrumbs'] as $breadcrumb)
                            <li>
                                @if (!empty($breadcrumb['url']))
                                    <a href="{{ $breadcrumb['url'] }}">{{ $breadcrumb['label'] }}</a>
                                @else
                                    <span aria-current="page">{{ $breadcrumb['label'] }}</span>
                                @endif
                            </li>
                        @endforeach
                    </ol>
                </nav>
            @endif

            <h1>{{ $fallback['title'] }}</h1>
            <p>{{ $fallback['intro'] }}</p>

            @if ($fallback['type'] === 'home')
                <nav aria-label="Main study resources">
                    <ul>
                        <li><a href="/syllabus">Browse the available Loksewa syllabus</a></li>
                        <li><a href="/notes/nasu">Read published NaSu topic notes</a></li>
                        <li><a href="/guides">Read Loksewa preparation guides</a></li>
                    </ul>
                </nav>
                <section aria-labelledby="server-exams">
                    <h2 id="server-exams">Exam preparation pages</h2>
                    <ul>
                        <li><a href="/exams/kharidar">Kharidar preparation overview</a></li>
                        <li><a href="/exams/nasu">Nayab Subba (NaSu) preparation overview</a></li>
                        <li><a href="/exams/sakha-adhikrit">Section Officer preparation overview</a></li>
                    </ul>
                </section>
                <section aria-labelledby="server-faq">
                    <h2 id="server-faq">Frequently asked questions</h2>
                    @foreach ($fallback['faqs'] as $faq)
                        <article>
                            <h3>{{ $faq['question'] }}</h3>
                            <p>{{ $faq['answer'] }}</p>
                        </article>
                    @endforeach
                </section>
            @elseif ($fallback['type'] === 'syllabus-index')
                <section aria-labelledby="server-syllabi">
                    <h2 id="server-syllabi">Available exam pages</h2>
                    <ul>
                        @foreach ($fallback['exams'] as $exam)
                            <li>
                                <a href="/syllabus/{{ $exam['slug'] }}">{{ $exam['title'] }} syllabus page</a>
                                <span lang="ne"> — {{ $exam['nameNepali'] }}</span>
                            </li>
                        @endforeach
                    </ul>
                </section>
            @elseif ($fallback['type'] === 'syllabus')
                @if (count($fallback['topics']) > 0)
                    <ol>
                        @foreach ($fallback['topics'] as $topic)
                            <li>
                                <h2>{{ $topic['id'] }} {{ $topic['title'] }}</h2>
                                @if (!empty($topic['subtopics']))
                                    <ul>
                                        @foreach ($topic['subtopics'] as $subtopic)
                                            <li>{{ $subtopic }}</li>
                                        @endforeach
                                    </ul>
                                @endif
                                @if (!empty($topic['noteUrl']) && !empty($topic['notePublished']))
                                    <a href="{{ $topic['noteUrl'] }}">Read {{ $topic['title'] }} study notes</a>
                                @elseif (!empty($topic['noteUrl']))
                                    <a href="{{ $topic['noteUrl'] }}">Topic page — study notes not yet published</a>
                                    <p>Study notes for this topic are not yet published on this site.</p>
                                @else
                                    <p>Study notes for this topic are not yet published on this site.</p>
                                @endif
                            </li>
                        @endforeach
                    </ol>
                @else
                    <p><a href="{{ $fallback['officialUrl'] }}">Check the official Public Service Commission website</a> for the current syllabus.</p>
                @endif
            @elseif ($fallback['type'] === 'notes-index' || $fallback['type'] === 'notes-exam')
                <section aria-labelledby="server-notes">
                    <h2 id="server-notes">{{ $fallback['type'] === 'notes-index' ? 'Browse by exam' : 'Published topic notes' }}</h2>
                    <ul>
                        @if ($fallback['type'] === 'notes-index')
                            @foreach ($fallback['exams'] as $exam)
                                <li><a href="/notes/{{ $exam['slug'] }}">{{ $exam['title'] }} study notes</a></li>
                            @endforeach
                        @else
                            @foreach ($fallback['notes'] as $note)
                                <li>
                                    @if ($note['indexable'])
                                        <a href="/notes/{{ $note['examSlugs'][0] }}/{{ $note['slug'] }}">{{ $note['title'] }} study notes</a>
                                    @else
                                        {{ $note['title'] }} — content is not currently published.
                                    @endif
                                </li>
                            @endforeach
                        @endif
                    </ul>
                </section>
            @elseif ($fallback['type'] === 'note' && $fallback['rawContent'])
                <section aria-labelledby="server-note-content">
                    <h2 id="server-note-content">Study note content</h2>
                    <pre class="seo-note-content">{{ $fallback['rawContent'] }}</pre>
                </section>
            @elseif ($fallback['type'] === 'exam')
                <section aria-label="Preparation overview">
                    @foreach ($fallback['paragraphs'] as $paragraph)
                        <p>{{ $paragraph }}</p>
                    @endforeach
                </section>
                <nav aria-label="Related exam resources">
                    <ul>
                        <li><a href="/syllabus/{{ $fallback['exam']['slug'] }}">View the {{ $fallback['exam']['title'] }} syllabus page</a></li>
                        <li><a href="/notes/{{ $fallback['exam']['slug'] }}">Browse {{ $fallback['exam']['title'] }} study notes</a></li>
                    </ul>
                </nav>
            @elseif ($fallback['type'] === 'guides-index')
                <section aria-labelledby="server-guides">
                    <h2 id="server-guides">Preparation guides</h2>
                    <ul>
                        @foreach ($fallback['guides'] as $guide)
                            <li>
                                <a href="/guides/{{ $guide['slug'] }}">{{ $guide['title'] }}</a>
                                <p>{{ $guide['description'] }}</p>
                            </li>
                        @endforeach
                    </ul>
                </section>
            @elseif ($fallback['type'] === 'guide')
                @foreach ($fallback['sections'] as $section)
                    <section>
                        <h2>{{ $section['heading'] }}</h2>
                        @foreach ($section['paragraphs'] as $paragraph)
                            @php
                                $paragraphParts = preg_split('/(\[[^\]]+\]\([^)]+\))/', $paragraph, -1, PREG_SPLIT_DELIM_CAPTURE);
                            @endphp
                            <p>
                                @foreach ($paragraphParts as $part)
                                    @if (preg_match('/^\[([^\]]+)\]\(([^)]+)\)$/', $part, $linkMatch))
                                        <a href="{{ $linkMatch[2] }}">{{ $linkMatch[1] }}</a>
                                    @else
                                        {{ $part }}
                                    @endif
                                @endforeach
                            </p>
                        @endforeach
                    </section>
                @endforeach
                <section aria-labelledby="server-related">
                    <h2 id="server-related">Related resources</h2>
                    <ul>
                        @foreach ($fallback['related'] as $item)
                            <li><a href="{{ $item['url'] }}">{{ $item['label'] }}</a></li>
                        @endforeach
                    </ul>
                    <p>Verify current requirements and syllabus details at <a href="https://psc.gov.np">the official Public Service Commission website</a>.</p>
                </section>
            @elseif ($fallback['type'] === 'info')
                @foreach ($fallback['paragraphs'] as $paragraph)
                    <p>{{ $paragraph }}</p>
                @endforeach
            @endif
        </main>
    </div>
    <script>window.__LOKSEWA_SEO__ = @js($seoMap);</script>
    @if ($analyticsId && $seo['robots'] === 'index, follow')
        <script async src="https://www.googletagmanager.com/gtag/js?id={{ urlencode($analyticsId) }}"></script>
        <script>
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', @js($analyticsId));
        </script>
    @endif
</body>
</html>
