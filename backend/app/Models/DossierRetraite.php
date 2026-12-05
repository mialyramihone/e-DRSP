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

        'date_effet',
        'reference_arrete',
        'dernier_salaire',
        'mois_indemnite',
        'indemnite_estimee',
    ];

    protected $casts = [
        'date_demande' => 'date:Y-m-d',
        'date_effet' => 'date:Y-m-d',
        'annees_service_effectif' => 'integer',
        'pieces' => 'array',
        'dernier_salaire' => 'decimal:2',
        'mois_indemnite' => 'integer',
        'indemnite_estimee' => 'decimal:2',
    ];

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class, 'agent_id');
    }
}
