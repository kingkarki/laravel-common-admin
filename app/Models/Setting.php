<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    public const PASSWORD_LOGIN = 'password_login_enabled';

    /**
     * Every setting the panel knows about, with its default value and validation rule.
     * To add a setting: add it here, give it a label in pages/Settings/Index.tsx,
     * then run `php artisan db:seed`.
     */
    public const DEFINITIONS = [
        self::PASSWORD_LOGIN => ['default' => '1', 'rules' => 'required|in:0,1'],
        'admin_email' => ['default' => '', 'rules' => 'nullable|email|max:191'],
        'bcc_email' => ['default' => '', 'rules' => 'nullable|email|max:191'],
    ];

    public $timestamps = false;

    protected $guarded = ['id'];

    public static function passwordLoginEnabled(): bool
    {
        return static::where('key', self::PASSWORD_LOGIN)->value('value') === '1';
    }
}
