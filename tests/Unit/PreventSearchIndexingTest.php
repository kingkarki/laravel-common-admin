<?php

use App\Http\Middleware\PreventSearchIndexing;
use Illuminate\Http\Request;

test('sets x-robots-tag so crawlers do not index responses', function () {
    $response = (new PreventSearchIndexing)->handle(
        Request::create('/'),
        fn () => response('ok'),
    );

    expect($response->headers->get('X-Robots-Tag'))
        ->toBe('noindex, nofollow, noarchive, nosnippet, noimageindex, noai, noimageai');
});
