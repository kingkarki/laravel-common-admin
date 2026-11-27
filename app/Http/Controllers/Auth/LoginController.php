<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Middleware\ExtendRememberedSession;
use App\Models\AdminUser;
use App\Models\Setting;
use Illuminate\Foundation\Auth\AuthenticatesUsers;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class LoginController extends Controller
{
    use AuthenticatesUsers;

    protected $redirectTo = '/';

    public function __construct()
    {
        $this->middleware('guest:admin')->except('logout');
        $this->middleware('auth:admin')->only('logout');
    }

    protected function guard()
    {
        return Auth::guard('admin');
    }

    protected function attemptLogin(Request $request)
    {
        // The login page hides the form when this is off; reject direct posts too.
        if (! Setting::passwordLoginEnabled()) {
            return false;
        }

        $credentials = $this->credentials($request);
        $credentials['email'] = $request->email;

        // Check if admin is inactive
        $admin = AdminUser::where('email', $request->email)->first();
        if ($admin && $admin->is_inactive) {
            // Set a flag to show custom error in sendFailedLoginResponse
            session(['admin_inactive' => true]);

            return false;
        }

        $remember = $request->boolean('remember');

        if ($remember) {
            $minutes = ExtendRememberedSession::lifetimeMinutes();
            config(['session.lifetime' => $minutes]);
            ExtendRememberedSession::syncHandlerLifetime($minutes);
        }

        return $this->guard()->attempt(
            $credentials,
            $remember
        );
    }

    protected function authenticated(Request $request, $user): void
    {
        $user->forceFill(['last_login' => now()])->saveQuietly();
    }

    protected function sendFailedLoginResponse(Request $request)
    {
        if (! Setting::passwordLoginEnabled()) {
            return back()->withErrors([
                'email' => 'Password login is disabled. Sign in with a passkey.',
            ]);
        }

        if (session('admin_inactive')) {
            session()->forget('admin_inactive');

            return back()->withErrors([
                'email' => 'Your account is inactive. Please contact the super admin.',
            ]);
        }

        return back()->withErrors([
            'email' => 'Invalid credentials or account inactive/deleted.',
        ]);
    }
}
