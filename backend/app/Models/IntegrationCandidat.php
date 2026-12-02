<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class IntegrationCandidat extends Model
{
    protected $guarded = [];

    protected $casts = [
        'poste_budgetaire_disponible' => 'boolean',
        'date_naissance' => 'date:Y-m-d',
        'date_effet' => 'date:Y-m-d',
        'date_engagement' => 'date:Y-m-d',
        'avenants' => 'array',
        'renouvellements' => 'array',
        'pieces' => 'array',
    ];

    public function toFront(): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'prenom' => $this->prenom,
            'cin' => $this->cin,
            'dateNaissance' => $this->date_naissance?->format('Y-m-d'),
            'posteActuel' => $this->poste_actuel,
            'departementEmployeur' => $this->departement_employeur,
            'ancienneteAnnees' => $this->anciennete_annees,
            'dateEngagement' => $this->date_engagement?->format('Y-m-d'),
            'referenceEngagement' => $this->reference_engagement,
            'avenants' => $this->avenants ?? [],
            'renouvellements' => $this->renouvellements ?? [],
            'pieces' => $this->pieces ?? [],
            'posteBudgetaireDisponible' => $this->poste_budgetaire_disponible,
            'referencePoste' => $this->reference_poste,
            'justificationBesoin' => $this->justification_besoin,
            'statut' => $this->statut,
            'corps' => $this->corps,
            'cadreEchelle' => $this->cadre_echelle,
            'classe' => $this->classe,
            'echelon' => $this->echelon,
            'dateEffet' => $this->date_effet?->format('Y-m-d'),
            'referenceArrete' => $this->reference_arrete,
            'motifRejet' => $this->motif_rejet,
        ];
    }
}