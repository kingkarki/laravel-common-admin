<?php

use App\Http\Middleware\ExtendRememberedSession;
use App\Models\AdminUser;
use App\Models\Setting;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

beforeEach(function (): void {
    $this->withoutVite();
    Setting::create(['key' => 'password_login_enabled', 'value' => '1']);
});

function createLoginAdmin(): AdminUser
{
    return AdminUser::create([
        'email' => 'admin@test.com',
        'password' => Hash::make('password'),
        'admin_type' => 'super_admin',
        'is_inactive' => 0,
    ]);
}

function assertExpiresInSevenDays($cookie): void
{
    expect($cookie)->not->toBeNull();

    $expires = $cookie->getExpiresTime();
    $sevenDays = now()->addMinutes(ExtendRememberedSession::lifetimeMinutes())->timestamp;

    expect($expires)->toBeGreaterThan(now()->addDays(6)->timestamp)
        ->and($expires)->toBeLessThanOrEqual($sevenDays + 5);
}

test('login without remember me does not set a remember cookie', function () {
    createLoginAdmin();

    $response = $this->post('/login', [
        'email' => 'admin@test.com',
        'password' => 'password',
        'remember' => false,
    ]);

    $this->assertAuthenticated('admin');
    $response->assertCookieMissing(Auth::guard('admin')->getRecallerName());
});

test('login with remember me sets a seven day remember cookie', function () {
    createLoginAdmin();

    $response = $this->post('/login', [
        'email' => 'admin@test.com',
        'password' => 'password',
        'remember' => true,
    ]);

    $this->assertAuthenticated('admin');

    $recallerName = Auth::guard('admin')->getRecallerName();
    $response->assertCookie($recallerName);
    assertExpiresInSevenDays($response->getCookie($recallerName));
});

test('a visit three days later still authenticates and slides the session another seven days', function () {
    createLoginAdmin();

    $login = $this->post('/login', [
        'email' => 'admin@test.com',
        'password' => 'password',
        'remember' => true,
    ]);
    $recallerName = Auth::guard('admin')->getRecallerName();
    $recaller = $login->getCookie($recallerName);
    $originalRememberExpiry = $recaller->getExpiresTime();

    $this->flushSession();
    Auth::forgetGuards();

    $this->travel(3)->days();

    expect($originalRememberExpiry)->toBeGreaterThan(now()->timestamp);

    $visit = $this->withCookie($recallerName, $recaller->getValue())
        ->get(route('admin.home'));

    $this->assertAuthenticated('admin');

    $sessionCookie = collect($visit->headers->getCookies())
        ->first(fn ($cookie) => $cookie->getName() === config('session.cookie'));
    $rememberCookie = collect($visit->headers->getCookies())
        ->last(fn ($cookie) => $cookie->getName() === $recallerName);

    assertExpiresInSevenDays($sessionCookie);
    assertExpiresInSevenDays($rememberCookie);
    expect($rememberCookie->getExpiresTime())->toBeGreaterThan($originalRememberExpiry);
});

test('remember me would have expired in the browser after eight days without a visit', function () {
    createLoginAdmin();

    $login = $this->post('/login', [
        'email' => 'admin@test.com',
        'password' => 'password',
        'remember' => true,
    ]);
    $expires = $login->getCookie(Auth::guard('admin')->getRecallerName())->getExpiresTime();

    $this->travel(8)->days();

    expect($expires)->toBeLessThan(now()->timestamp);
});
