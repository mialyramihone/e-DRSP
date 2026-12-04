<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AlerteRetraite extends Model
{
    protected $table = 'alertes_retraite';

    protected $fillable = [
        'agent_id',
        'type',
        'severite',
        'message',
        'meta',
        'lue_le',
    ];

    protected $casts = [
        'meta' => 'array',
        'lue_le' => 'datetime',
    ];

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }
}