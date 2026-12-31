<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CanonicalSeoHeaders
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $canonicalUrl = parse_url((string) config('app.url'));
        $canonicalHost = strtolower((string) ($canonicalUrl['host'] ?? ''));
        $canonicalScheme = app()->isProduction()
            ? 'https'
            : strtolower((string) ($canonicalUrl['scheme'] ?? 'http'));
        $path = $request->getPathInfo();
        $normalizedPath = $path !== '/' ? rtrim($path, '/') : '/';

        if (
            app()->isProduction()
            && $canonicalHost !== ''
            && ! in_array($canonicalHost, ['localhost', '127.0.0.1'], true)
            && (
                strtolower($request->getHost()) !== $canonicalHost
                || $request->getScheme() !== $canonicalScheme
                || $path !== $normalizedPath
            )
        ) {
            $query = $request->getQueryString();
            $target = $canonicalScheme.'://'.$canonicalHost.$normalizedPath.($query ? '?'.$query : '');

            return $this->secureHeaders(
                redirect()->to($target, Response::HTTP_MOVED_PERMANENTLY),
                $request
            );
        }

        return $this->secureHeaders($next($request), $request);
    }

    private function secureHeaders(Response $response, Request $request): Response
    {
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->headers->set('X-Frame-Options', 'SAMEORIGIN');
        $response->headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

        if ($request->is('admin', 'admin/*', 'login', 'login/*', 'test', 'test/*')) {
            $response->headers->set('X-Robots-Tag', 'noindex, nofollow');
        }

        return $response;
    }
}
