<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Agent extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [

        'region',
        'district',
        'commune',
        'nom_formation_sanitaire',
        'type_formation_sanitaire',
        'service',

        'nom',
        'prenom',
        'genre',
        'date_naissance',
        'lieu_naissance',
        'nationalite',
        'situation_matrimoniale',

        'adresse',
        'telephone',
        'email',

        'cin_numero',
        'cin_date',
        'cin_lieu',
        'a_duplicata',
        'duplicata_numero',
        'duplicata_date',
        'duplicata_lieu',

        'matricule',
        'statut_administratif',
        'corps',
        'date_entree_administration',

        'categorie_fonction',
        'specialite',
        'fonction',
        'categorie',
        'classe',
        'echelon',
        'date_effet',
        'date_complementaire',
        'derniere_distinction',
        'date_obtention',

        'observations',
    ];

    protected $casts = [
        'date_naissance' => 'date',
        'cin_date' => 'date',
        'duplicata_date' => 'date',
        'date_entree_administration' => 'date',
        'date_effet' => 'date',
        'date_complementaire' => 'date',
        'date_obtention' => 'date',
        'a_duplicata' => 'boolean',
    ];

    public function getNomCompletAttribute(): string
    {
        return trim("{$this->nom} {$this->prenom}");
    }

    public function demandesConges(): HasMany
    {
        return $this->hasMany(DemandeConge::class);
    }

    public function dossierRetraite(): HasMany
    {
        return $this->hasMany(DossierRetraite::class);
    }
}