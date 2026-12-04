<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PrevisionRetraite extends Model
{
    protected $table = 'previsions_retraite';

    protected $fillable = [
        'agent_id',
        'date_limite_age',
        'date_anciennete',
        'date_proportionnelle',
        'compensateur_applicable',
        'date_previsionnelle',
        'scenario_retenu',
        'phase',
        'jours_restants',
        'score_fiabilite',
        'raisons',
        'anomalies',
        'snapshot_donnees',
        'empreinte_donnees',
        'calculee_le',
    ];

    protected $casts = [
        'date_limite_age' => 'date:Y-m-d',
        'date_anciennete' => 'date:Y-m-d',
        'date_proportionnelle' => 'date:Y-m-d',
        'date_previsionnelle' => 'date:Y-m-d',
        'compensateur_applicable' => 'boolean',
        'jours_restants' => 'integer',
        'score_fiabilite' => 'integer',
        'raisons' => 'array',
        'anomalies' => 'array',
        'snapshot_donnees' => 'array',
        'calculee_le' => 'datetime',
    ];

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }
}

