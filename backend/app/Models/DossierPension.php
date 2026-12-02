<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DossierPension extends Model
{
    protected $table = 'dossiers_pension';

    protected $fillable = [
        'agent_id',
        'regime',
        'date_demande',
        'annees_service_effectif',
        'motif',
        'statut',
        'date_effet',
        'reference_arrete',
        'dernier_salaire',
        'mois_indemnite',
        'indemnite',
    ];

    protected $casts = [
        'date_demande' => 'date',
        'date_effet' => 'date',
        'dernier_salaire' => 'decimal:2',
        'indemnite' => 'decimal:2',
    ];

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }
}