<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DossierAvancement extends Model
{
    protected $table = 'dossiers_avancement';
    protected $guarded = [];

    public const TYPES = ['echelon', 'classe', 'reclassement', 'rasm_bonification'];

    public const MAX_ECHELONS = [
        'Deuxième classe' => 3,
        'Première classe' => 3,
        'Principalat' => 3,
        'Classe exceptionnelle' => 2,
    ];

    public const DETAIL_KEYS = [
        'nouvelEchelon', 'nouvelleClasse', 'ancienIndice', 'nouvelIndice',
        'typeBonification', 'dureeBonificationMois',
    ];

    protected $casts = [
        'automatique' => 'boolean',
        'date_demande' => 'date:Y-m-d',
        'date_effet' => 'date:Y-m-d',
        'pieces' => 'array',
        'details' => 'array',
    ];

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }

    public function toFront(): array
    {
        return array_merge([
            'id' => $this->id,
            'agent' => [
                'id' => $this->agent?->id,
                'nom' => $this->agent?->nom,
                'prenom' => $this->agent?->prenom,
            ],
            'typeDossier' => $this->type_dossier,
            'statut' => $this->statut,
            'automatique' => $this->automatique,
            'dateDemande' => $this->date_demande?->format('Y-m-d'),
            'dateEffet' => $this->date_effet?->format('Y-m-d'),
            'referenceArrete' => $this->reference_arrete,
            'observations' => $this->observations,
            'motifRejet' => $this->motif_rejet,
            'pieces' => $this->pieces ?? [],
        ], $this->details ?? []);
    }
}