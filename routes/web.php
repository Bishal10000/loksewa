<?php

use App\Http\Controllers\SeoPageController;
use Illuminate\Support\Facades\Route;

Route::get('/robots.txt', [SeoPageController::class, 'robots'])->name('seo.robots');
Route::get('/sitemap.xml', [SeoPageController::class, 'sitemap'])->name('seo.sitemap');
Route::get('/{key}.txt', [SeoPageController::class, 'indexNowKey'])
    ->where('key', '[A-Za-z0-9_-]+')
    ->name('seo.indexnow-key');

Route::get('/{path?}', [SeoPageController::class, 'show'])
    ->where('path', '.*')
    ->name('spa.page');
