<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Stagiaire extends Model
{
    protected $guarded = [];
    protected $casts = ['date_debut_stage' => 'date:Y-m-d'];

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }

    public function toFront(): array
    {
        return [
            'id' => $this->id,
            'agent' => [
                'id' => $this->agent?->id,
                'nom' => $this->agent?->nom,
                'prenom' => $this->agent?->prenom,
            ],
            'dateDebutStage' => $this->date_debut_stage?->format('Y-m-d'),
            'superieurHierarchique' => $this->superieur_hierarchique,
            'origineRecrutement' => $this->origine_recrutement,
            'nombreRedoublements' => $this->nombre_redoublements,
            'statut' => $this->statut,
        ];
    }
}