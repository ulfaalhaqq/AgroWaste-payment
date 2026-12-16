<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Withdrawal extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $guarded = [];

    protected $appends = ['transfer_proof_url'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function getTransferProofUrlAttribute(): ?string
    {
        if (!$this->transfer_proof_path) {
            return null;
        }

        return asset('storage/' . ltrim($this->transfer_proof_path, '/'));
    }
}