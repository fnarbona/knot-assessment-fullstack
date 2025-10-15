<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Contact extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'first_name',
        'last_name',
        'email',
        'phone',
    ];

    /**
     * Get the history records for the contact.
     */
    public function histories(): HasMany
    {
        return $this->hasMany(ContactHistory::class);
    }

    /**
     * Get the real-time events associated with the contact.
     */
    public function events(): HasMany
    {
        return $this->hasMany(ContactEvent::class);
    }
}
