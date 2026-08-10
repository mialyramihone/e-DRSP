<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AgentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,

            'region' => $this->region,
            'district' => $this->district,
            'commune' => $this->commune,
            'nomFormationSanitaire' => $this->nom_formation_sanitaire,
            'typeFormationSanitaire' => $this->type_formation_sanitaire,
            'service' => $this->service,

            'nom' => $this->nom,
            'prenom' => $this->prenom,
            'nomComplet' => $this->nom_complet,
            'genre' => $this->genre,
            'dateNaissance' => optional($this->date_naissance)->toDateString(),
            'lieuNaissance' => $this->lieu_naissance,
            'nationalite' => $this->nationalite,
            'situationMatrimoniale' => $this->situation_matrimoniale,

            'adresse' => $this->adresse,
            'telephone' => $this->telephone,
            'email' => $this->email,

            'cinNumero' => $this->cin_numero,
            'cinDate' => optional($this->cin_date)->toDateString(),
            'cinLieu' => $this->cin_lieu,

            'aDuplicata' => (bool) $this->a_duplicata,
            'duplicataNumero' => $this->duplicata_numero,
            'duplicataDate' => optional($this->duplicata_date)->toDateString(),
            'duplicataLieu' => $this->duplicata_lieu,

            'matricule' => $this->matricule,
            'statutAdministratif' => $this->statut_administratif,
            'corps' => $this->corps,
            'dateEntreeAdmin' => optional($this->date_entree_administration)->toDateString(),

            'categorieFonction' => $this->categorie_fonction,
            'specialite' => $this->specialite,
            'fonction' => $this->fonction,
            'categorie' => $this->categorie,
            'classe' => $this->classe,
            'echelon' => $this->echelon,
            'dateEffet' => optional($this->date_effet)->toDateString(),
            'dateComplementaire' => optional($this->date_complementaire)->toDateString(),
            'derniereDistinction' => $this->derniere_distinction,
            'dateObtention' => optional($this->date_obtention)->toDateString(),

            'observations' => $this->observations,

            'createdAt' => $this->created_at,
            'updatedAt' => $this->updated_at,
        ];
    }
}