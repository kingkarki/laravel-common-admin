<?php

namespace App\Http\Controllers;

use App\Models\AdminUser;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AdminUserController extends Controller
{
    /**
     * Display a listing of admin users.
     */
    public function index(Request $request): Response
    {
        $query = AdminUser::query();

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('email', 'like', "%{$search}%")
                    ->orWhere('admin_type', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $status = $request->status;
            if ($status === 'active') {
                $query->where('is_inactive', false);
            } elseif ($status === 'inactive') {
                $query->where('is_inactive', true);
            }
        }

        $perPage = $request->input('per_page', 50);

        $adminUsers = $query->with(['addedBy', 'modifiedBy'])
            ->orderBy('id', 'desc')
            ->paginate($perPage)
            ->appends($request->only(['search', 'status', 'page', 'per_page']));

        return Inertia::render('AdminUsers/Index', [
            'adminUsers' => $adminUsers,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    /**
     * Show the form for creating a new admin user.
     */
    public function create(): Response
    {
        return Inertia::render('AdminUsers/Create');
    }

    /**
     * Store a newly created admin user.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email' => 'required|email|max:191|unique:admin_users,email',
            'password' => 'required|string|min:8|confirmed',
            'admin_type' => 'required|string|max:50',
            'is_inactive' => 'nullable|boolean',
        ]);

        $validated['password'] = Hash::make($validated['password']);
        $validated['is_inactive'] = $request->boolean('is_inactive');
        $validated['added_by'] = $request->user()->id;

        AdminUser::create($validated);

        return redirect()
            ->route('admin_users.index')
            ->with('success', 'Admin user created successfully!');
    }

    /**
     * Show the form for editing the specified admin user.
     */
    public function edit(AdminUser $adminUser): Response
    {
        return Inertia::render('AdminUsers/Edit', [
            'adminUser' => $adminUser,
            'passwordLoginEnabled' => Setting::passwordLoginEnabled(),
            'passkeys' => $adminUser->passkeys()
                ->orderByDesc('created_at')
                ->get(['id', 'name', 'created_at', 'last_used_at']),
        ]);
    }

    /**
     * Update the specified admin user.
     */
    public function update(Request $request, AdminUser $adminUser): RedirectResponse
    {
        $validated = $request->validate([
            'email' => [
                'required',
                'email',
                'max:191',
                Rule::unique('admin_users', 'email')->ignore($adminUser->id),
            ],
            'password' => 'nullable|string|min:8|confirmed',
            'admin_type' => 'required|string|max:50',
            'is_inactive' => 'nullable|boolean',
        ]);

        if (! empty($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }

        $validated['is_inactive'] = $request->boolean('is_inactive');
        $validated['modified_by'] = $request->user()->id;

        $this->preventSelfDeactivation($request, $adminUser, $validated['is_inactive']);

        $adminUser->update($validated);

        return redirect()
            ->route('admin_users.index')
            ->with('success', 'Admin user updated successfully!');
    }

    /**
     * Remove the specified admin user (permanent delete).
     */
    public function destroy(Request $request, AdminUser $adminUser): RedirectResponse
    {
        if ($adminUser->is($request->user())) {
            return redirect()
                ->back()
                ->withErrors(['admin' => 'You cannot delete your own account.']);
        }

        $adminUser->delete();

        return redirect()
            ->route('admin_users.index')
            ->with('success', 'Admin user deleted successfully!');
    }

    /**
     * Update the status of the specified admin user.
     */
    public function updateStatus(Request $request, AdminUser $adminUser): RedirectResponse
    {
        $request->validate([
            'is_inactive' => 'required|boolean',
        ]);

        $isInactive = $request->boolean('is_inactive');

        $this->preventSelfDeactivation($request, $adminUser, $isInactive);

        $adminUser->update([
            'is_inactive' => $isInactive,
            'modified_by' => $request->user()->id,
        ]);

        return redirect()
            ->back()
            ->with('success', 'Status updated successfully!');
    }

    private function preventSelfDeactivation(Request $request, AdminUser $adminUser, bool $isInactive): void
    {
        if ($isInactive && $adminUser->is($request->user())) {
            throw ValidationException::withMessages([
                'is_inactive' => 'You cannot deactivate your own account.',
            ]);
        }
    }
}
