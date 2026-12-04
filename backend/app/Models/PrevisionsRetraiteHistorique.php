<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PrevisionsRetraiteHistorique extends Model
{
    protected $table = 'previsions_retraite_historique';

    protected $fillable = [
        'agent_id',
        'payload',
        'cause',
        'user_id',
        'calculee_le',
    ];

    protected $casts = [
        'payload' => 'array',
        'calculee_le' => 'datetime',
    ];

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
