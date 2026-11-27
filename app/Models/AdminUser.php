<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Passkeys\Contracts\PasskeyUser;
use Laravel\Passkeys\Passkey;
use Laravel\Passkeys\PasskeyAuthenticatable;
use Laravel\Passkeys\Passkeys;

class AdminUser extends Authenticatable implements PasskeyUser
{
    use HasFactory, Notifiable, PasskeyAuthenticatable;

    protected $guarded = ['id'];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'is_inactive' => 'boolean',
        'last_login' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the passkeys associated with the admin.
     *
     * The foreign key is pinned to user_id: the package migration creates
     * user_id, while the trait default would resolve to admin_user_id.
     *
     * @return HasMany<Passkey, $this>
     */
    public function passkeys(): HasMany
    {
        return $this->hasMany(Passkeys::passkeyModel(), 'user_id');
    }

    /**
     * Get the admin who added this user
     */
    public function addedBy(): BelongsTo
    {
        return $this->belongsTo(AdminUser::class, 'added_by');
    }

    /**
     * Get the admin who last modified this user
     */
    public function modifiedBy(): BelongsTo
    {
        return $this->belongsTo(AdminUser::class, 'modified_by');
    }
}
