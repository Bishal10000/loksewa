<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex, nofollow">
    <meta name="description" content="{{ $seo['description'] }}">
    <title>{{ $seo['title'] }}</title>
    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
        @vite(['resources/js/main.jsx'])
    @endif
</head>
<body class="bg-slate-950">
    <main class="mx-auto max-w-3xl px-4 py-20 text-center text-white">
        <p class="mb-3 text-sm font-semibold text-red-400">404</p>
        <h1 class="mb-4 text-3xl font-bold">Page not found</h1>
        <p class="mb-7 text-slate-300">This page is not available. Browse the published syllabus, notes or study guides.</p>
        <nav aria-label="Available pages" class="flex flex-wrap justify-center gap-4">
            <a href="/" class="text-blue-200 underline">LokSewa Pathshala home</a>
            <a href="/syllabus" class="text-blue-200 underline">Browse syllabus</a>
            <a href="/notes" class="text-blue-200 underline">Browse study notes</a>
            <a href="/guides" class="text-blue-200 underline">Read study guides</a>
        </nav>
    </main>
</body>
</html>
