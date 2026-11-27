<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cookie;
use Symfony\Component\HttpFoundation\Response;

class ExtendRememberedSession
{
    /**
     * Keep remembered logins on a 7-day idle timeout that slides on each visit.
     *
     * Positioned BETWEEN AddQueuedCookies and StartSession (see bootstrap/app.php):
     * - after EncryptCookies, so $request->cookie() is decrypted (queuing the
     *   encrypted blob would double-encrypt and corrupt the recaller);
     * - before StartSession, so session read + session cookie + GC use 7 days;
     * - before AddQueuedCookies response phase, so the refreshed recaller is attached.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $recallerName = Auth::guard('admin')->getRecallerName();
        $minutes = self::lifetimeMinutes();

        if (! $request->cookies->has($recallerName)) {
            // Prevent a short-lived (120m) GC sweep from deleting remembered
            // sessions older than 2h. Short rows lingering until a remembered
            // GC (7d) runs is harmless; deleting remembered rows early is not.
            config(['session.lottery' => [0, 100]]);

            return $next($request);
        }

        config(['session.lifetime' => $minutes]);
        self::syncHandlerLifetime($minutes);

        // Sliding refresh. Runs before AddQueuedCookies response phase so it
        // is picked up; a fresh login/logout queued later (inner) overwrites it.
        // Only refresh well-formed recaller values (id|token|hash).
        $recaller = $request->cookie($recallerName);
        if (is_string($recaller) && substr_count($recaller, '|') === 2) {
            Cookie::unqueue($recallerName);
            Cookie::queue(Cookie::make($recallerName, $recaller, $minutes));
        }

        return $next($request);
    }

    public static function lifetimeMinutes(): int
    {
        return (int) config('auth.guards.admin.remember', 60 * 24 * 7);
    }

    /**
     * Database/file/array handlers capture lifetime at driver resolution.
     * Patch the already-resolved handler so reads use the extended timeout.
     * If not yet resolved, the config change above is enough for creation.
     */
    public static function syncHandlerLifetime(int $minutes): void
    {
        try {
            $store = app('session')->driver();
            $handler = $store->getHandler();
            if (is_object($handler) && property_exists($handler, 'minutes')) {
                $ref = new \ReflectionProperty($handler, 'minutes');
                $ref->setAccessible(true);
                $ref->setValue($handler, $minutes);
            }
        } catch (\Throwable) {
            // Session cookie expiry still slides via config; ignore.
        }
    }
}
