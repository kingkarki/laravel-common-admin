<?php

namespace App\Http\Controllers;

use App\Models\AdminLog;
use App\Models\AdminPasskeySetupToken;
use App\Models\AdminUser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;
use Laravel\Passkeys\Actions\GenerateRegistrationOptions;
use Laravel\Passkeys\Actions\StorePasskey;
use Laravel\Passkeys\Exceptions\InvalidPasskeyException;
use Laravel\Passkeys\Support\WebAuthn;
use Throwable;
use Webauthn\PublicKeyCredential;
use Webauthn\PublicKeyCredentialCreationOptions;

class PasskeySetupController extends Controller
{
    /**
     * Generate a single-use passkey setup link for another admin.
     */
    public function store(Request $request, AdminUser $admin): JsonResponse
    {
        if ($admin->is_inactive) {
            return response()->json([
                'message' => 'Setup links can only be generated for active administrators.',
            ], 422);
        }

        $rawToken = Str::random(64);
        $tokenHash = hash('sha256', $rawToken);

        $token = AdminPasskeySetupToken::create([
            'admin_id' => $admin->getKey(),
            'token_hash' => $tokenHash,
            'created_by' => Auth::id(),
            'expires_at' => now()->addMinutes((int) config('passkeys.setup_ttl_minutes', 30)),
        ]);

        AdminLog::create([
            'status' => 'passkey_setup_link_generated',
            'note' => "Passkey setup link generated for {$admin->email}.",
            'admin_id' => Auth::id(),
        ]);

        return response()->json([
            'url' => route('passkey.setup.show', ['token' => $rawToken]),
            'expires_at' => $token->expires_at->toIso8601String(),
        ], 201);
    }

    /**
     * Show the passkey setup page for a setup-link recipient.
     */
    public function show(string $token): InertiaResponse
    {
        $record = $this->resolveToken($token);

        if (! $record instanceof AdminPasskeySetupToken) {
            return Inertia::render('Passkeys/Setup', [
                'valid' => false,
                'reason' => $record,
                'adminEmail' => null,
                'token' => null,
            ]);
        }

        return Inertia::render('Passkeys/Setup', [
            'valid' => true,
            'reason' => null,
            'adminEmail' => $record->admin->email,
            'token' => $token,
        ]);
    }

    /**
     * Generate WebAuthn registration options for a setup-link recipient.
     */
    public function options(string $token, GenerateRegistrationOptions $generate): JsonResponse
    {
        $record = $this->resolveToken($token);

        if (! $record instanceof AdminPasskeySetupToken) {
            return response()->json(['message' => $this->reasonMessage($record)], 422);
        }

        $options = $generate($record->admin);

        session()->put($this->sessionKey($record), WebAuthn::toJson($options));

        return response()->json([
            'options' => WebAuthn::toBrowserArray($options),
        ]);
    }

    /**
     * Verify the ceremony and store the passkey, invalidating the token.
     */
    public function complete(Request $request, string $token, StorePasskey $store): JsonResponse
    {
        $record = $this->resolveToken($token);

        if (! $record instanceof AdminPasskeySetupToken) {
            return response()->json(['message' => $this->reasonMessage($record)], 422);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'credential' => ['required', 'array'],
            'credential.id' => ['required', 'string'],
            'credential.rawId' => ['required', 'string'],
            'credential.type' => ['required', 'string', 'in:public-key'],
            'credential.response' => ['required', 'array'],
        ]);

        try {
            $credential = WebAuthn::fromJson(
                json_encode($validated['credential']) ?: '{}',
                PublicKeyCredential::class
            );
        } catch (Throwable) {
            return response()->json(['message' => 'Invalid credential format.'], 422);
        }

        $registrationOptions = $this->pullRegistrationOptions($record);

        if (! $registrationOptions instanceof PublicKeyCredentialCreationOptions) {
            return response()->json(['message' => 'Passkey setup session expired. Please reload the page and try again.'], 422);
        }

        try {
            $passkey = $store(
                $record->admin,
                $validated['name'],
                $credential,
                $registrationOptions
            );
        } catch (InvalidPasskeyException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        // Single-use: invalidate immediately after successful registration.
        $record->forceFill(['used_at' => now()])->save();

        AdminLog::create([
            'status' => 'passkey_setup_completed',
            'note' => "Passkey '{$passkey->name}' set up for {$record->admin->email}.",
            'admin_id' => $record->admin->getKey(),
        ]);

        return response()->json([
            'status' => 'passkey-registered',
            'redirect' => route('login'),
        ]);
    }

    /**
     * Resolve a raw setup token to its usable record.
     *
     * @return AdminPasskeySetupToken|string failure reason key
     */
    protected function resolveToken(string $token): AdminPasskeySetupToken|string
    {
        if ($token === '') {
            return 'invalid';
        }

        $record = AdminPasskeySetupToken::query()
            ->with('admin')
            ->where('token_hash', hash('sha256', $token))
            ->first();

        if (! $record instanceof AdminPasskeySetupToken) {
            return 'invalid';
        }

        if ($record->used_at !== null) {
            return 'used';
        }

        if ($record->expires_at->isPast()) {
            return 'expired';
        }

        if (! $record->admin instanceof AdminUser || $record->admin->is_inactive) {
            return 'inactive';
        }

        return $record;
    }

    protected function reasonMessage(string $reason): string
    {
        return match ($reason) {
            'used' => 'This setup link has already been used.',
            'expired' => 'This setup link has expired. Please ask an administrator for a new one.',
            'inactive' => 'This administrator account is no longer active.',
            default => 'This setup link is invalid.',
        };
    }

    protected function sessionKey(AdminPasskeySetupToken $record): string
    {
        return 'passkey.setup_registration_options.'.$record->token_hash;
    }

    protected function pullRegistrationOptions(AdminPasskeySetupToken $record): ?PublicKeyCredentialCreationOptions
    {
        $serialized = session()->pull($this->sessionKey($record));

        if (! is_string($serialized) || $serialized === '') {
            return null;
        }

        try {
            return WebAuthn::fromJson($serialized, PublicKeyCredentialCreationOptions::class);
        } catch (Throwable) {
            return null;
        }
    }
}
