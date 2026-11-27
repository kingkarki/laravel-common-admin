<?php

namespace Database\Seeders;

use App\Models\AdminUser;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminUserSeeder extends Seeder
{
    /**
     * Create the first admin. An existing admin with the same email is left untouched.
     */
    public function run(): void
    {
        $email = config('app.admin.email');

        if (AdminUser::where('email', $email)->exists()) {
            return;
        }

        $password = config('app.admin.password') ?: Str::password(20, symbols: false);

        AdminUser::create([
            'email' => $email,
            'password' => Hash::make($password),
            'admin_type' => 'super_admin',
        ]);

        $this->command?->info("Admin created: {$email}");

        if (! config('app.admin.password')) {
            $this->command?->warn("Generated password (shown once): {$password}");
        }
    }
}
