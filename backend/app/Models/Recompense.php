<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Recompense extends Model
{
    protected $table = 'recompenses';

    protected $fillable = [
        'agent_id',
        'type_recompense',
        'service_exceptionnel',
        'date_proposition',
        'propose_par',
        'statut',
        'reference_arrete',
        'date_arrete',
        'nomination_ordre_national',
    ];

    protected $casts = [
        'date_proposition' => 'date',
        'date_arrete' => 'date',
        'nomination_ordre_national' => 'boolean',
    ];

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }
}