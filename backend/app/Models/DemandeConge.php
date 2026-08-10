<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class DemandeConge extends Model
{
    use SoftDeletes;

    protected $table = 'demandes_conges';

    protected $fillable = [
        'agent_id',
        'type',
        'categorie',
        'date_debut',
        'date_fin',
        'nombre_jours',
        'option_cumule',
        'domaine_education',
        'lieu_cure',
        'evenement_familial',
        'motif',
        'statut',
        'motif_refus',
        'notifier_directeur',
        'traite_par_id',
        'traite_le',
    ];

    protected $casts = [
        'date_debut' => 'date',
        'date_fin' => 'date',
        'nombre_jours' => 'float',
        'option_cumule' => 'boolean',
        'notifier_directeur' => 'boolean',
        'traite_le' => 'datetime',
    ];

    public function agent()
    {
        return $this->belongsTo(Agent::class);
    }

    public function traitePar()
    {
        return $this->belongsTo(Agent::class, 'traite_par_id');
    }
}