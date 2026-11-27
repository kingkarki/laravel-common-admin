<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    /**
     * Create any missing settings without overwriting saved values.
     */
    public function run(): void
    {
        foreach (Setting::DEFINITIONS as $key => $definition) {
            Setting::firstOrCreate(['key' => $key], ['value' => $definition['default']]);
        }
    }
}
