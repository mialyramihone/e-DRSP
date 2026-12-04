<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DossierRetraite extends Model
{
    protected $table = 'dossiers_retraite';

    protected $fillable = [
        'agent_id',
        'type_dossier',
        'situation',
        'date_demande',
        'annees_service_effectif',
        'motif',
        'pieces',
        'statut',
    ];

    protected $casts = [
        'date_demande' => 'date:Y-m-d',
        'annees_service_effectif' => 'integer',
        'pieces' => 'array',
    ];

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }
}

