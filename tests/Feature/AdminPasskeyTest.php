<?php

use App\Models\AdminLog;
use App\Models\AdminPasskeySetupToken;
use App\Models\AdminUser;
use App\Models\Setting;
use CBOR\ByteStringObject;
use CBOR\MapItem;
use CBOR\MapObject;
use CBOR\NegativeIntegerObject;
use CBOR\TextStringObject;
use CBOR\UnsignedIntegerObject;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Passkeys\Actions\GenerateRegistrationOptions;
use Laravel\Passkeys\Actions\GenerateVerificationOptions;
use Laravel\Passkeys\Actions\StorePasskey;
use Laravel\Passkeys\Actions\VerifyPasskey;
use Laravel\Passkeys\Events\PasskeyDeleted;
use Laravel\Passkeys\Events\PasskeyRegistered;
use Laravel\Passkeys\Events\PasskeyVerified;
use Laravel\Passkeys\Passkey;
use Laravel\Passkeys\Support\WebAuthn;

beforeEach(function (): void {
    $this->withoutVite();
    Setting::create(['key' => Setting::PASSWORD_LOGIN, 'value' => '1']);
});

function createPasskeyAdmin(array $attributes = []): AdminUser
{
    return AdminUser::create(array_merge([
        'email' => 'passkey-admin-'.Str::random(8).'@test.com',
        'password' => Hash::make('password'),
        'admin_type' => 'super_admin',
        'is_inactive' => 0,
    ], $attributes));
}

function b64url(string $bytes): string
{
    return rtrim(strtr(base64_encode($bytes), '+/', '-_'), '=');
}

/**
 * Build a structurally valid (but cryptographically fake) attestation
 * credential payload. It deserializes through the package request layer;
 * signature verification itself is mocked away in these tests.
 */
function fakeAttestationPayload(?string $credentialId = null): array
{
    $credentialId ??= random_bytes(32);

    $coseKey = (string) MapObject::create([
        MapItem::create(UnsignedIntegerObject::create(1), UnsignedIntegerObject::create(2)),
        MapItem::create(UnsignedIntegerObject::create(3), NegativeIntegerObject::create(-7)),
        MapItem::create(NegativeIntegerObject::create(-1), UnsignedIntegerObject::create(1)),
        MapItem::create(NegativeIntegerObject::create(-2), ByteStringObject::create(random_bytes(32))),
        MapItem::create(NegativeIntegerObject::create(-3), ByteStringObject::create(random_bytes(32))),
    ]);

    $authData = hash('sha256', 'localhost', true)
        .chr(0x41)
        .pack('N', 0)
        .str_repeat(chr(0), 16)
        .pack('n', strlen($credentialId))
        .$credentialId
        .$coseKey;

    $attestationObject = (string) MapObject::create([
        MapItem::create(TextStringObject::create('fmt'), TextStringObject::create('none')),
        MapItem::create(TextStringObject::create('attStmt'), MapObject::create([])),
        MapItem::create(TextStringObject::create('authData'), ByteStringObject::create($authData)),
    ]);

    return [
        'id' => b64url($credentialId),
        'rawId' => b64url($credentialId),
        'type' => 'public-key',
        'response' => [
            'attestationObject' => b64url($attestationObject),
            'clientDataJSON' => b64url(json_encode([
                'type' => 'webauthn.create',
                'challenge' => b64url(random_bytes(32)),
                'origin' => config('app.url'),
            ])),
        ],
    ];
}

/**
 * Build a structurally valid (but cryptographically fake) assertion
 * credential payload for login attempts.
 */
function fakeAssertionPayload(string $credentialId): array
{
    // Assertion fields are decoded with a padding-sensitive decoder,
    // except clientDataJSON which requires unpadded input. The
    // authenticator data is deterministic so its flags never claim
    // extensions that are not present.
    $padded = fn (string $bytes): string => strtr(base64_encode($bytes), '+/', '-_');
    $authData = str_repeat(chr(0), 32).chr(0x01).pack('N', 1);

    return [
        'id' => $credentialId,
        'rawId' => $credentialId,
        'type' => 'public-key',
        'response' => [
            'authenticatorData' => $padded($authData),
            'clientDataJSON' => b64url(json_encode([
                'type' => 'webauthn.get',
                'challenge' => b64url(random_bytes(32)),
                'origin' => config('app.url'),
            ])),
            'signature' => $padded(random_bytes(64)),
        ],
    ];
}

function seedPasskey(AdminUser $admin, string $name = 'MacBook Pro'): Passkey
{
    return $admin->passkeys()->create([
        'name' => $name,
        'credential_id' => b64url(random_bytes(32)),
        'credential' => [],
    ]);
}

function mockStorePasskeyCreatingRow(): void
{
    test()->mock(StorePasskey::class, function ($mock) {
        $mock->shouldReceive('__invoke')->andReturnUsing(
            fn ($user, string $name) => $user->passkeys()->create([
                'name' => $name,
                'credential_id' => b64url(random_bytes(32)),
                'credential' => [],
            ])
        );
    });
}

function makeSetupToken(AdminUser $admin, array $overrides = []): array
{
    $raw = Str::random(64);

    $record = AdminPasskeySetupToken::create(array_merge([
        'admin_id' => $admin->getKey(),
        'token_hash' => hash('sha256', $raw),
        'created_by' => null,
        'expires_at' => now()->addMinutes(30),
    ], $overrides));

    return [$raw, $record];
}

// ---------------------------------------------------------------------------
// Setup-link generation
// ---------------------------------------------------------------------------

test('guests cannot generate a passkey setup link', function () {
    $admin = createPasskeyAdmin();

    $this->postJson("/admin-users/{$admin->id}/passkey-setup-link")
        ->assertUnauthorized();
});

test('authenticated admin can generate a setup link storing only a token hash', function () {
    $me = createPasskeyAdmin();
    $target = createPasskeyAdmin();
    $this->actingAs($me, 'admin');

    $response = $this->postJson("/admin-users/{$target->id}/passkey-setup-link")
        ->assertCreated()
        ->assertJsonStructure(['url', 'expires_at']);

    $raw = Str::after($response->json('url'), '/passkey/setup/');

    expect(AdminPasskeySetupToken::where('token_hash', hash('sha256', $raw))->exists())->toBeTrue()
        ->and(AdminPasskeySetupToken::where('token_hash', $raw)->exists())->toBeFalse();

    $record = AdminPasskeySetupToken::where('admin_id', $target->id)->first();
    expect($record->created_by)->toBe($me->id)
        ->and($record->used_at)->toBeNull();

    expect(AdminLog::where('status', 'passkey_setup_link_generated')->exists())->toBeTrue();
});

test('setup links cannot be generated for inactive admins', function () {
    $me = createPasskeyAdmin();
    $target = createPasskeyAdmin(['is_inactive' => 1]);
    $this->actingAs($me, 'admin');

    $this->postJson("/admin-users/{$target->id}/passkey-setup-link")
        ->assertUnprocessable();
});

// ---------------------------------------------------------------------------
// Setup page + enrollment
// ---------------------------------------------------------------------------

test('setup page shows the target admin for a valid token', function () {
    $target = createPasskeyAdmin();
    [$raw] = makeSetupToken($target);

    $this->get("/passkey/setup/{$raw}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Passkeys/Setup')
            ->where('valid', true)
            ->where('adminEmail', $target->email));
});

test('setup page rejects invalid, expired, used tokens and inactive admins', function () {
    $this->get('/passkey/setup/does-not-exist')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('valid', false)
            ->where('reason', 'invalid'));

    $target = createPasskeyAdmin();

    [$expiredRaw] = makeSetupToken($target, ['expires_at' => now()->subMinute()]);
    $this->get("/passkey/setup/{$expiredRaw}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('valid', false)->where('reason', 'expired'));

    [$usedRaw] = makeSetupToken($target, ['used_at' => now()]);
    $this->get("/passkey/setup/{$usedRaw}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('valid', false)->where('reason', 'used'));

    $inactive = createPasskeyAdmin(['is_inactive' => 1]);
    [$inactiveRaw] = makeSetupToken($inactive);
    $this->get("/passkey/setup/{$inactiveRaw}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('valid', false)->where('reason', 'inactive'));
});

test('setup completion enrolls the correct admin and invalidates the token', function () {
    $target = createPasskeyAdmin();
    $other = createPasskeyAdmin();
    [$raw, $record] = makeSetupToken($target);
    mockStorePasskeyCreatingRow();

    $options = app(GenerateRegistrationOptions::class)($target);

    $this->withSession([
        'passkey.setup_registration_options.'.hash('sha256', $raw) => WebAuthn::toJson($options),
    ])->postJson("/passkey/setup/{$raw}", [
        'name' => 'iPhone',
        'credential' => fakeAttestationPayload(),
    ])->assertOk()->assertJsonPath('status', 'passkey-registered');

    $passkey = Passkey::where('user_id', $target->id)->first();
    expect($passkey)->not->toBeNull()
        ->and($passkey->name)->toBe('iPhone')
        ->and(Passkey::where('user_id', $other->id)->exists())->toBeFalse();

    expect($record->fresh()->used_at)->not->toBeNull();

    // Single-use: the same token must now fail everywhere.
    $this->postJson("/passkey/setup/{$raw}", [
        'name' => 'Second',
        'credential' => fakeAttestationPayload(),
    ])->assertUnprocessable();

    $this->get("/passkey/setup/{$raw}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('valid', false)->where('reason', 'used'));

    expect(AdminLog::where('status', 'passkey_setup_completed')->exists())->toBeTrue();
});

test('setup completion fails without registration options in session', function () {
    $target = createPasskeyAdmin();
    [$raw] = makeSetupToken($target);
    mockStorePasskeyCreatingRow();

    $this->postJson("/passkey/setup/{$raw}", [
        'name' => 'iPhone',
        'credential' => fakeAttestationPayload(),
    ])->assertUnprocessable();
});

// ---------------------------------------------------------------------------
// Self registration + management
// ---------------------------------------------------------------------------

test('authenticated admin can register a passkey for their own account', function () {
    $admin = createPasskeyAdmin();
    $this->actingAs($admin, 'admin');
    mockStorePasskeyCreatingRow();

    $options = app(GenerateRegistrationOptions::class)($admin);

    $this->withSession(['passkey.registration_options' => WebAuthn::toJson($options)])
        ->postJson('/user/passkeys', [
            'name' => 'MacBook Pro',
            'credential' => fakeAttestationPayload(),
        ])->assertOk()->assertJsonPath('status', 'passkey-registered');

    expect($admin->passkeys()->count())->toBe(1)
        ->and($admin->passkeys()->first()->name)->toBe('MacBook Pro');
});

test('multiple passkeys can be registered per admin', function () {
    $admin = createPasskeyAdmin();
    seedPasskey($admin, 'MacBook Pro');
    seedPasskey($admin, 'iPhone');

    expect($admin->passkeys()->count())->toBe(2);
});

test('guests cannot register passkeys', function () {
    $this->postJson('/user/passkeys', ['name' => 'X'])->assertUnauthorized();
});

test('admin can revoke another admin passkey and it is audited', function () {
    $me = createPasskeyAdmin();
    $target = createPasskeyAdmin();
    $passkey = seedPasskey($target);
    $this->actingAs($me, 'admin');

    $this->delete("/admin-users/{$target->id}/passkeys/{$passkey->id}")
        ->assertRedirect();

    expect(Passkey::find($passkey->id))->toBeNull()
        ->and(AdminLog::where('status', 'passkey_removed')->exists())->toBeTrue();
});

test('revoking an unknown passkey fails cleanly', function () {
    $me = createPasskeyAdmin();
    $target = createPasskeyAdmin();
    $this->actingAs($me, 'admin');

    $this->delete("/admin-users/{$target->id}/passkeys/999999")
        ->assertRedirect()
        ->assertSessionHasErrors('passkey');
});

// ---------------------------------------------------------------------------
// Passkey login (admin guard)
// ---------------------------------------------------------------------------

test('valid passkey logs in the correct admin', function () {
    $admin = createPasskeyAdmin();
    $other = createPasskeyAdmin();
    $passkey = seedPasskey($admin);

    $this->mock(VerifyPasskey::class, fn ($mock) => $mock
        ->shouldReceive('__invoke')->andReturn($passkey));

    $options = app(GenerateVerificationOptions::class)();

    $this->withSession(['passkey.verification_options' => WebAuthn::toJson($options)])
        ->postJson('/passkeys/login', [
            'credential' => fakeAssertionPayload($passkey->credential_id),
        ])->assertOk();

    $this->assertAuthenticatedAs($admin, 'admin');
    expect(auth('admin')->user()->is($other))->toBeFalse();
});

test('passkey login fails for inactive admins', function () {
    $admin = createPasskeyAdmin(['is_inactive' => 1]);
    $passkey = seedPasskey($admin);

    $this->mock(VerifyPasskey::class, fn ($mock) => $mock
        ->shouldReceive('__invoke')->andReturn($passkey));

    $options = app(GenerateVerificationOptions::class)();

    $this->withSession(['passkey.verification_options' => WebAuthn::toJson($options)])
        ->postJson('/passkeys/login', [
            'credential' => fakeAssertionPayload($passkey->credential_id),
        ])->assertUnprocessable();

    $this->assertGuest('admin');
});

test('passkey login fails without verification options in session', function () {
    $this->postJson('/passkeys/login', [
        'credential' => fakeAssertionPayload(b64url(random_bytes(32))),
    ])->assertUnprocessable();

    $this->assertGuest('admin');
});

test('repeated passkey requests under normal use are not throttled', function () {
    $admin = createPasskeyAdmin();
    $passkey = seedPasskey($admin);

    $this->mock(VerifyPasskey::class, fn ($mock) => $mock
        ->shouldReceive('__invoke')->andReturn($passkey));

    // Autofill fetches options on every login page load.
    for ($i = 0; $i < 10; $i++) {
        $this->getJson('/passkeys/login/options')->assertOk();
    }

    // Several consecutive login attempts must not hit "Too Many Attempts".
    for ($i = 0; $i < 8; $i++) {
        Auth::guard('admin')->logout();
        $this->flushSession();
        Auth::forgetGuards();

        $options = app(GenerateVerificationOptions::class)();

        $this->withSession(['passkey.verification_options' => WebAuthn::toJson($options)])
            ->postJson('/passkeys/login', [
                'credential' => fakeAssertionPayload($passkey->credential_id),
            ])->assertOk();
    }
});

// ---------------------------------------------------------------------------
// Audit events
// ---------------------------------------------------------------------------

test('passkey lifecycle events are audit logged without sensitive data', function () {
    $admin = createPasskeyAdmin();
    $passkey = seedPasskey($admin);

    PasskeyRegistered::dispatch($admin, $passkey);
    PasskeyVerified::dispatch($admin, $passkey);
    PasskeyDeleted::dispatch($admin, $passkey);

    $statuses = AdminLog::query()->pluck('status')->all();

    expect($statuses)->toContain('passkey_added')
        ->and($statuses)->toContain('passkey_login')
        ->and($statuses)->toContain('passkey_removed');

    $notes = AdminLog::query()->pluck('note')->implode(' ');
    expect($notes)->not->toContain('private')
        ->and(json_encode(AdminLog::query()->pluck('note')->all()))->not->toContain('token_hash');
});

// ---------------------------------------------------------------------------
// Real ceremony: nothing mocked, so a broken WebAuthn upgrade fails here
// ---------------------------------------------------------------------------

test('a passkey signed by a software authenticator can be registered and used to sign in', function () {
    $admin = createPasskeyAdmin();
    $key = openssl_pkey_new(['private_key_type' => OPENSSL_KEYTYPE_EC, 'curve_name' => 'prime256v1']);
    $point = openssl_pkey_get_details($key)['ec'];
    $credentialId = random_bytes(32);
    $rpIdHash = hash('sha256', config('passkeys.relying_party_id'), true);
    $clientData = fn (string $type, string $challenge): string => json_encode([
        'type' => $type,
        'challenge' => $challenge,
        'origin' => config('passkeys.allowed_origins')[0],
    ], JSON_UNESCAPED_SLASHES);
    $credential = fn (array $response): array => [
        'id' => b64url($credentialId),
        'rawId' => b64url($credentialId),
        'type' => 'public-key',
        'response' => $response,
    ];

    // Register.
    $this->actingAs($admin, 'admin');
    $registration = $this->getJson('/user/passkeys/options')->assertOk()->json('options');

    $coseKey = (string) MapObject::create([
        MapItem::create(UnsignedIntegerObject::create(1), UnsignedIntegerObject::create(2)),
        MapItem::create(UnsignedIntegerObject::create(3), NegativeIntegerObject::create(-7)),
        MapItem::create(NegativeIntegerObject::create(-1), UnsignedIntegerObject::create(1)),
        MapItem::create(NegativeIntegerObject::create(-2), ByteStringObject::create(str_pad($point['x'], 32, "\0", STR_PAD_LEFT))),
        MapItem::create(NegativeIntegerObject::create(-3), ByteStringObject::create(str_pad($point['y'], 32, "\0", STR_PAD_LEFT))),
    ]);
    // Flags 0x45: user present, user verified, credential data attached.
    $attestedData = $rpIdHash.chr(0x45).pack('N', 0).str_repeat("\0", 16).pack('n', 32).$credentialId.$coseKey;

    $this->postJson('/user/passkeys', [
        'name' => 'Software key',
        'credential' => $credential([
            'clientDataJSON' => b64url($clientData('webauthn.create', $registration['challenge'])),
            'attestationObject' => b64url((string) MapObject::create([
                MapItem::create(TextStringObject::create('fmt'), TextStringObject::create('none')),
                MapItem::create(TextStringObject::create('attStmt'), MapObject::create([])),
                MapItem::create(TextStringObject::create('authData'), ByteStringObject::create($attestedData)),
            ])),
        ]),
    ])->assertOk();

    Auth::guard('admin')->logout();
    $this->assertGuest('admin');

    // Sign in. Assertion fields use padded base64url, except clientDataJSON.
    $padded = fn (string $bytes): string => strtr(base64_encode($bytes), '+/', '-_');
    $assert = function (callable $sign) use ($rpIdHash, $clientData, $credential, $padded) {
        $login = $this->getJson('/passkeys/login/options')->assertOk()->json('options');
        $authData = $rpIdHash.chr(0x05).pack('N', 1);
        $json = $clientData('webauthn.get', $login['challenge']);

        return $this->postJson('/passkeys/login', ['credential' => $credential([
            'authenticatorData' => $padded($authData),
            'clientDataJSON' => b64url($json),
            'signature' => $padded($sign($authData.hash('sha256', $json, true))),
        ])]);
    };

    $signedBy = fn (OpenSSLAsymmetricKey $signingKey) => function (string $data) use ($signingKey): string {
        openssl_sign($data, $signature, $signingKey, OPENSSL_ALGO_SHA256);

        return $signature;
    };
    $otherKey = openssl_pkey_new(['private_key_type' => OPENSSL_KEYTYPE_EC, 'curve_name' => 'prime256v1']);

    // Only "refused" is asserted: laravel/passkeys currently answers a bad signature with a 500.
    expect($assert($signedBy($otherKey))->isSuccessful())->toBeFalse();
    $this->assertGuest('admin');

    $assert($signedBy($key))->assertOk();
    $this->assertAuthenticatedAs($admin, 'admin');
});
