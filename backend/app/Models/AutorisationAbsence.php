<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AutorisationAbsence extends Model
{
    protected $fillable = [
        'agent_id', 'date_demande', 'nombre_jours', 'motif',
        'date_depart', 'date_reprise', 'agent_interim_id',
        'statut', 'avis_directeur', 'date_avis_directeur', 'date_signature_directeur',
    ];

    protected $casts = [
        'date_demande' => 'date',
        'date_depart' => 'date',
        'date_reprise' => 'date',
        'nombre_jours' => 'float',
        'date_avis_directeur' => 'datetime',
        'date_signature_directeur' => 'datetime',
    ];

    public function agent()
    {
        return $this->belongsTo(Agent::class);
    }

    public function agentInterim()
    {
        return $this->belongsTo(Agent::class, 'agent_interim_id');
    }
}