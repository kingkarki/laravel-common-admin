<?php

use App\Models\AdminUser;
use App\Models\Setting;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Log\Events\MessageLogged;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function (): void {
    $this->withoutVite();
    Setting::create(['key' => 'password_login_enabled', 'value' => '1']);
});

function givePasskey(AdminUser $admin): string
{
    return (string) $admin->passkeys()->create([
        'name' => 'Laptop',
        'credential_id' => 'credential-'.$admin->id,
        'credential' => [],
    ])->id;
}

function disablePasswordLogin(): void
{
    Setting::where('key', 'password_login_enabled')->update(['value' => '0']);
}

// ---------------------------------------------------------------------------
// Login and dashboard
// ---------------------------------------------------------------------------

test('guests are sent to the login page', function () {
    $this->get('/')->assertRedirect('/login');
    $this->get('/admin-users')->assertRedirect('/login');
    $this->get('/settings')->assertRedirect('/login');
});

test('the login page reflects the password login setting', function () {
    $this->get('/login')->assertInertia(fn (Assert $page) => $page
        ->component('Auth/Login')
        ->where('passwordLoginEnabled', true));

    disablePasswordLogin();

    $this->get('/login')->assertInertia(fn (Assert $page) => $page->where('passwordLoginEnabled', false));
});

test('password login lands on the dashboard', function () {
    $admin = AdminUser::factory()->create();

    $this->post('/login', ['email' => $admin->email, 'password' => 'password'])->assertRedirect('/');

    $this->assertAuthenticatedAs($admin, 'admin');
    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page->component('Dashboard'));
    expect($admin->fresh()->last_login)->not->toBeNull();
});

test('password login is rejected by the server when it is disabled', function () {
    $admin = AdminUser::factory()->create();
    disablePasswordLogin();

    $this->post('/login', ['email' => $admin->email, 'password' => 'password'])
        ->assertSessionHasErrors('email');

    $this->assertGuest('admin');
});

test('inactive admins cannot log in', function () {
    $admin = AdminUser::factory()->inactive()->create();

    $this->post('/login', ['email' => $admin->email, 'password' => 'password'])
        ->assertSessionHasErrors('email');

    $this->assertGuest('admin');
});

// ---------------------------------------------------------------------------
// Admin users
// ---------------------------------------------------------------------------

test('an admin can create, list, update and delete admin users', function () {
    $me = AdminUser::factory()->create();
    $this->actingAs($me, 'admin');

    $this->post('/admin-users', [
        'email' => 'new@example.com',
        'password' => 'secret-pass-123',
        'password_confirmation' => 'secret-pass-123',
        'admin_type' => 'super_admin',
    ])->assertRedirect('/admin-users');

    $created = AdminUser::where('email', 'new@example.com')->firstOrFail();
    expect(Hash::check('secret-pass-123', $created->password))->toBeTrue()
        ->and($created->added_by)->toBe($me->id);

    $this->get('/admin-users?search=new@')->assertInertia(fn (Assert $page) => $page
        ->component('AdminUsers/Index')
        ->has('adminUsers.data', 1));

    $this->put("/admin-users/{$created->id}", [
        'email' => 'renamed@example.com',
        'admin_type' => 'super_admin',
        'is_inactive' => true,
    ])->assertRedirect('/admin-users');

    $created->refresh();
    expect($created->email)->toBe('renamed@example.com')
        ->and($created->is_inactive)->toBeTrue()
        ->and(Hash::check('secret-pass-123', $created->password))->toBeTrue()
        ->and($created->modified_by)->toBe($me->id);

    $this->patch("/admin-users/{$created->id}/status", ['is_inactive' => false])->assertRedirect();
    expect($created->fresh()->is_inactive)->toBeFalse();

    $this->delete("/admin-users/{$created->id}")->assertRedirect('/admin-users');
    expect(AdminUser::find($created->id))->toBeNull();
});

test('the create and edit pages render', function () {
    $me = AdminUser::factory()->create();
    $this->actingAs($me, 'admin');

    $this->get('/admin-users/create')->assertInertia(fn (Assert $page) => $page->component('AdminUsers/Create'));
    $this->get("/admin-users/{$me->id}/edit")->assertInertia(fn (Assert $page) => $page
        ->component('AdminUsers/Edit')
        ->where('adminUser.email', $me->email)
        ->missing('adminUser.password')
        ->where('passwordLoginEnabled', true));
});

test('creating an admin never writes the password to the log', function () {
    $logged = [];
    Event::listen(MessageLogged::class, function (MessageLogged $event) use (&$logged): void {
        $logged[] = $event->message.json_encode($event->context);
    });
    $this->actingAs(AdminUser::factory()->create(), 'admin');

    $this->post('/admin-users', [
        'email' => 'quiet@example.com',
        'password' => 'secret-pass-123',
        'password_confirmation' => 'secret-pass-123',
        'admin_type' => 'super_admin',
    ])->assertRedirect('/admin-users');

    expect(implode('', $logged))->not->toContain('secret-pass-123');
});

test('an admin cannot delete themselves', function () {
    $me = AdminUser::factory()->create();
    $this->actingAs($me, 'admin');

    $this->delete("/admin-users/{$me->id}")->assertSessionHasErrors('admin');

    expect(AdminUser::find($me->id))->not->toBeNull();
});

test('an admin cannot deactivate themselves', function () {
    $me = AdminUser::factory()->create();
    $this->actingAs($me, 'admin');

    $this->patch("/admin-users/{$me->id}/status", ['is_inactive' => true])
        ->assertSessionHasErrors('is_inactive');

    $this->put("/admin-users/{$me->id}", [
        'email' => $me->email,
        'admin_type' => 'super_admin',
        'is_inactive' => true,
    ])->assertSessionHasErrors('is_inactive');

    expect($me->fresh()->is_inactive)->toBeFalse();
});

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

test('the settings page shows every known setting', function () {
    Setting::create(['key' => 'admin_email', 'value' => 'owner@example.com']);
    $this->actingAs(AdminUser::factory()->create(), 'admin');

    $this->get('/settings')->assertInertia(fn (Assert $page) => $page
        ->component('Settings/Index')
        ->where('settings.password_login_enabled', '1')
        ->where('settings.admin_email', 'owner@example.com')
        ->where('settings.bcc_email', ''));
});

test('email settings can be saved and cleared', function () {
    $this->actingAs(AdminUser::factory()->create(), 'admin');

    $this->patch('/settings/bcc_email', ['value' => 'copy@example.com'])->assertSessionHasNoErrors();
    expect(Setting::where('key', 'bcc_email')->value('value'))->toBe('copy@example.com');

    $this->patch('/settings/bcc_email', ['value' => ''])->assertSessionHasNoErrors();
    expect(Setting::where('key', 'bcc_email')->value('value'))->toBe('');
});

test('settings reject bad values and unknown keys', function () {
    $this->actingAs(AdminUser::factory()->create(), 'admin');

    $this->patch('/settings/admin_email', ['value' => 'not-an-email'])->assertSessionHasErrors('value');
    $this->patch('/settings/password_login_enabled', ['value' => 'yes'])->assertSessionHasErrors('value');
    $this->patch('/settings/anything_else', ['value' => 'x'])->assertNotFound();

    expect(Setting::where('key', 'anything_else')->exists())->toBeFalse();
});

test('password login cannot be disabled by an admin without a passkey', function () {
    $this->actingAs(AdminUser::factory()->create(), 'admin');

    $this->patch('/settings/password_login_enabled', ['value' => '0'])->assertSessionHasErrors('value');

    expect(Setting::passwordLoginEnabled())->toBeTrue();
});

test('password login can be disabled by an admin with a passkey', function () {
    $me = AdminUser::factory()->create();
    givePasskey($me);
    $this->actingAs($me, 'admin');

    $this->patch('/settings/password_login_enabled', ['value' => '0'])->assertSessionHasNoErrors();

    expect(Setting::passwordLoginEnabled())->toBeFalse();
});

test('the last usable passkey cannot be revoked while password login is disabled', function () {
    $me = AdminUser::factory()->create();
    $passkey = givePasskey($me);
    $inactive = AdminUser::factory()->inactive()->create();
    givePasskey($inactive);
    disablePasswordLogin();
    $this->actingAs($me, 'admin');

    $this->delete("/admin-users/{$me->id}/passkeys/{$passkey}")->assertSessionHasErrors('passkey');

    expect($me->passkeys()->count())->toBe(1);
});

// ---------------------------------------------------------------------------
// Scope and seeding
// ---------------------------------------------------------------------------

test('pages outside the admin panel do not exist', function (string $path) {
    $this->actingAs(AdminUser::factory()->create(), 'admin');

    $this->get($path)->assertNotFound();
})->with(['/register', '/users', '/events', '/chat', '/feedback', '/configuration/admin-access']);

test('seeding creates the default settings and the configured admin', function () {
    Setting::query()->delete();
    config(['app.admin.email' => 'owner@example.com', 'app.admin.password' => 'seeded-pass-123']);

    $this->seed(DatabaseSeeder::class);
    $this->seed(DatabaseSeeder::class);

    $admin = AdminUser::sole();
    expect($admin->email)->toBe('owner@example.com')
        ->and(Hash::check('seeded-pass-123', $admin->password))->toBeTrue()
        ->and(Setting::passwordLoginEnabled())->toBeTrue()
        ->and(Setting::count())->toBe(3);
});

test('seeding without a password never uses a guessable one', function () {
    config(['app.admin.email' => 'owner@example.com', 'app.admin.password' => null]);

    $this->artisan('db:seed')->expectsOutputToContain('Generated password')->assertSuccessful();

    expect(Hash::check('', AdminUser::sole()->password))->toBeFalse();
});

test('blank passkey environment values fall back to the app url', function () {
    $_ENV['WEBAUTHN_RP_ID'] = $_SERVER['WEBAUTHN_RP_ID'] = '';
    $_ENV['WEBAUTHN_ORIGIN'] = $_SERVER['WEBAUTHN_ORIGIN'] = '';
    config(['app.url' => 'https://admin.example.test/']);

    $passkeys = require config_path('passkeys.php');

    expect($passkeys['relying_party_id'])->toBe('admin.example.test')
        ->and($passkeys['allowed_origins'])->toBe(['https://admin.example.test']);

    unset($_ENV['WEBAUTHN_RP_ID'], $_SERVER['WEBAUTHN_RP_ID'], $_ENV['WEBAUTHN_ORIGIN'], $_SERVER['WEBAUTHN_ORIGIN']);
});
