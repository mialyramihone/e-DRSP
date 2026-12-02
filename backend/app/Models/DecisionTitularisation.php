<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DecisionTitularisation extends Model
{
    protected $guarded = [];
    protected $casts = ['date_decision' => 'date:Y-m-d'];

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
            'typeDecision' => $this->type_decision,
            'dateDecision' => $this->date_decision?->format('Y-m-d'),
            'avisCAP' => $this->avis_cap,
            'motifRedoublement' => $this->motif_redoublement,
            'ancienSuperieur' => $this->ancien_superieur,
            'nouveauSuperieur' => $this->nouveau_superieur,
        ];
    }
}