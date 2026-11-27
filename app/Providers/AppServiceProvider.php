<?php

namespace App\Providers;

use App\Models\AdminLog;
use App\Models\AdminUser;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Laravel\Passkeys\Events\PasskeyDeleted;
use Laravel\Passkeys\Events\PasskeyRegistered;
use Laravel\Passkeys\Events\PasskeyVerified;
use Laravel\Passkeys\Passkeys;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Passkeys::useUserModel(AdminUser::class);

        // Dedicated rate limiters: the default throttle:6,1 would share a
        // single 6/min bucket per IP across every passkey endpoint (options
        // fetches on each login page load included), locking admins out
        // after ~2 attempts. Brute-forcing a WebAuthn ceremony is
        // cryptographically infeasible, so these limits only stop abuse.
        RateLimiter::for('passkeys', function ($request) {
            return Limit::perMinute(60)->by($request->ip());
        });

        RateLimiter::for('passkey-setup', function ($request) {
            return Limit::perMinute(30)->by($request->ip());
        });

        // Inactive admins must never authenticate via passkey,
        // mirroring the email/password login behaviour.
        Passkeys::authorizeLoginUsing(function ($request, $user): bool {
            return $user instanceof AdminUser && ! $user->is_inactive;
        });

        Event::listen(PasskeyRegistered::class, function (PasskeyRegistered $event): void {
            self::logPasskeyEvent('passkey_added', $event->user, "Passkey '{$event->passkey->name}' added.");
        });

        Event::listen(PasskeyVerified::class, function (PasskeyVerified $event): void {
            if ($event->user instanceof AdminUser) {
                $event->user->forceFill(['last_login' => now()])->saveQuietly();
            }
            self::logPasskeyEvent('passkey_login', $event->user, "Passkey '{$event->passkey->name}' used to sign in.");
        });

        Event::listen(PasskeyDeleted::class, function (PasskeyDeleted $event): void {
            self::logPasskeyEvent('passkey_removed', $event->user, "Passkey '{$event->passkey->name}' revoked.");
        });
    }

    /**
     * Record passkey audit events in the admin log.
     *
     * Only non-sensitive metadata is logged, never tokens or keys.
     */
    protected static function logPasskeyEvent(string $status, mixed $user, string $note): void
    {
        AdminLog::create([
            'status' => $status,
            'note' => $note,
            'admin_id' => $user instanceof AdminUser ? $user->getKey() : null,
        ]);
    }
}
