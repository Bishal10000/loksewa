<?php

return [
    'google_site_verification' => env('GOOGLE_SITE_VERIFICATION'),
    'bing_site_verification' => env('BING_SITE_VERIFICATION'),
    'analytics_id' => env('GA_MEASUREMENT_ID'),
    'indexnow' => [
        'key' => env('INDEXNOW_KEY'),
        'key_file' => env('INDEXNOW_KEY_FILE', env('INDEXNOW_KEY')),
    ],
];
