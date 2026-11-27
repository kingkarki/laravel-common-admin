<?php

use App\Http\Controllers\AdminPasskeyController;
use App\Http\Controllers\AdminUserController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\PasskeySetupController;
use App\Http\Controllers\SettingController;
use App\Models\Setting;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware(['guest'])->group(function () {
    Route::get('/login', function () {
        return Inertia::render('Auth/Login', [
            'passwordLoginEnabled' => Setting::passwordLoginEnabled(),
        ]);
    })->name('login');

    Route::post('/login', [LoginController::class, 'login']);

    // Passkey setup links are single-use bearer tokens: the token itself
    // identifies the admin being enrolled. Rate limited like login.
    Route::middleware('throttle:passkey-setup')->group(function () {
        Route::get('/passkey/setup/{token}', [PasskeySetupController::class, 'show'])->name('passkey.setup.show');
        Route::get('/passkey/setup/{token}/options', [PasskeySetupController::class, 'options'])->name('passkey.setup.options');
        Route::post('/passkey/setup/{token}', [PasskeySetupController::class, 'complete'])->name('passkey.setup.complete');
    });
});

Route::post('/logout', [LoginController::class, 'logout'])->name('logout');

Route::middleware(['auth'])->group(function () {
    Route::inertia('/', 'Dashboard')->name('admin.home');

    Route::resource('admin-users', AdminUserController::class)
        ->except(['show'])
        ->parameters(['admin-users' => 'adminUser'])
        ->names('admin_users');
    Route::patch('admin-users/{adminUser}/status', [AdminUserController::class, 'updateStatus'])->name('admin_users.status');

    // Passkey management for any admin (mirrors open admin-management model).
    Route::post('admin-users/{admin}/passkey-setup-link', [PasskeySetupController::class, 'store'])->name('admin_users.passkey-setup-link');
    Route::delete('admin-users/{admin}/passkeys/{adminPasskey}', [AdminPasskeyController::class, 'destroy'])->name('admin_users.passkeys.destroy');

    Route::get('settings', [SettingController::class, 'index'])->name('settings.index');
    Route::patch('settings/{key}', [SettingController::class, 'update'])->name('settings.update');
});
