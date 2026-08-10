<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DemandeCongeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'agent' => [
                'id' => $this->agent->id,
                'nom' => $this->agent->nom,
                'prenom' => $this->agent->prenom,
            ],
            'type' => $this->type,
            'categorie' => $this->categorie,
            'dateDebut' => $this->date_debut?->format('Y-m-d'),
            'dateFin' => $this->date_fin?->toISOString(),
            'nombreJours' => (float) $this->nombre_jours,
            'optionCumule' => $this->option_cumule,
            'domaineEducation' => $this->domaine_education,
            'lieuCure' => $this->lieu_cure,
            'evenementFamilial' => $this->evenement_familial,
            'motif' => $this->motif,
            'statut' => $this->statut,
            'motifRefus' => $this->motif_refus,
            'notifierDirecteur' => $this->notifier_directeur,
            'traitePar' => $this->when($this->traitePar, fn () => [
                'id' => $this->traitePar->id,
                'nom' => $this->traitePar->nom,
                'prenom' => $this->traitePar->prenom,
            ]),
            'traiteLe' => $this->traite_le?->toISOString(),
            'createdAt' => $this->created_at?->toISOString(),
        ];
    }
}