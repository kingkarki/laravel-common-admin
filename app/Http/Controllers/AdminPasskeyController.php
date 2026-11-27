<?php

namespace App\Http\Controllers;

use App\Models\AdminUser;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Laravel\Passkeys\Actions\DeletePasskey;
use Laravel\Passkeys\Passkey;
use Laravel\Passkeys\Passkeys;

class AdminPasskeyController extends Controller
{
    /**
     * Revoke a passkey belonging to the given admin.
     *
     * Any authenticated admin may revoke passkeys, mirroring the existing
     * open admin-management model.
     */
    public function destroy(AdminUser $admin, string $adminPasskey, DeletePasskey $delete): RedirectResponse
    {
        /** @var Passkey|null $record */
        $record = Passkeys::passkeyModel()::query()
            ->where('id', $adminPasskey)
            ->where('user_id', $admin->getKey())
            ->first();

        if (! $record instanceof Passkey) {
            return redirect()
                ->back()
                ->withErrors(['passkey' => 'Passkey not found for this administrator.']);
        }

        // With password login off, removing the last active admin's passkey would lock everyone out.
        if (! Setting::passwordLoginEnabled() && ! $this->anotherUsablePasskeyExists($record)) {
            return redirect()
                ->back()
                ->withErrors(['passkey' => 'This is the only passkey that can sign in. Turn password login on before revoking it.']);
        }

        $delete($admin, $record);

        return redirect()
            ->back()
            ->with('success', 'Passkey revoked successfully.');
    }

    private function anotherUsablePasskeyExists(Passkey $passkey): bool
    {
        return Passkeys::passkeyModel()::query()
            ->whereKeyNot($passkey->getKey())
            ->whereIn('user_id', AdminUser::where('is_inactive', false)->select('id'))
            ->exists();
    }
}
