<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function index(): Response
    {
        $stored = Setting::pluck('value', 'key');

        return Inertia::render('Settings/Index', [
            'settings' => collect(Setting::DEFINITIONS)
                ->map(fn (array $definition, string $key) => (string) $stored->get($key, $definition['default'])),
        ]);
    }

    public function update(Request $request, string $key): RedirectResponse
    {
        abort_unless(array_key_exists($key, Setting::DEFINITIONS), 404);

        $value = (string) $request->validate(['value' => Setting::DEFINITIONS[$key]['rules']])['value'];

        // Without a passkey of their own, this admin would be locked out at the next login.
        if ($key === Setting::PASSWORD_LOGIN && $value === '0' && ! $request->user()->passkeys()->exists()) {
            throw ValidationException::withMessages([
                'value' => 'Add a passkey to your own account before turning password login off.',
            ]);
        }

        Setting::updateOrCreate(['key' => $key], ['value' => $value]);

        return redirect()->back()->with('success', 'Setting updated successfully.');
    }
}
