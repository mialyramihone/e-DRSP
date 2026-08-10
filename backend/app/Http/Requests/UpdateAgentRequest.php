<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAgentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // Géographique
            'region' => ['nullable', 'string', 'max:255'],
            'district' => ['nullable', 'string', 'max:255'],
            'commune' => ['nullable', 'string', 'max:255'],
            'nom_formation_sanitaire' => ['nullable', 'string', 'max:255'],
            'type_formation_sanitaire' => ['nullable', 'string', 'max:255'],
            'service' => ['nullable', 'string', 'max:255'],

            // Personnel
            'nom' => ['sometimes', 'required', 'string', 'max:255'],
            'prenom' => ['sometimes', 'required', 'string', 'max:255'],
            'genre' => ['nullable', Rule::in(['M', 'F'])],
            'date_naissance' => ['nullable', 'date', 'before_or_equal:today'],
            'lieu_naissance' => ['nullable', 'string', 'max:255'],
            'nationalite' => ['nullable', 'string', 'max:255'],
            'situation_matrimoniale' => ['nullable', 'string', 'max:255'],

            // Coordonnées
            'adresse' => ['nullable', 'string', 'max:500'],
            'telephone' => [
                'nullable',
                'string',
                'regex:/^0(32|33|34|38|39)\s?\d{2}\s?\d{3}\s?\d{2}$/'
            ],

            'email' => ['nullable', 'email', 'max:255'],

            // CIN
            'cin_numero' => [
                'nullable',
                'string',
                'regex:/^[0-9\s]{12,15}$/'
            ],

            'cin_date' => [
                'nullable',
                'date',
                'before_or_equal:today'
            ],

            'cin_lieu' => [
                'nullable',
                'string',
                'max:255'
            ],

            // Duplicata
            'a_duplicata' => [
                'nullable',
                'boolean'
            ],

            'duplicata_numero' => [
                'nullable',
                'required_if:a_duplicata,true',
                'string',
                'regex:/^[0-9\s]{12,15}$/'
            ],

            'duplicata_date' => [
                'nullable',
                'date',
                'before_or_equal:today'
            ],

            'duplicata_lieu' => [
                'nullable',
                'string',
                'max:255'
            ],

            // Administratif
            'matricule' => ['nullable', 'string', 'max:50'],
            'statut_administratif' => ['nullable', 'string', 'max:255'],
            'corps' => ['nullable', 'string', 'max:255'],
            'date_entree_administration' => ['nullable', 'date'],

            // Professionnel
            'categorie_fonction' => ['nullable', 'string', 'max:255'],
            'specialite' => ['nullable', 'string', 'max:255'],
            'fonction' => ['nullable', 'string', 'max:255'],
            'categorie' => ['nullable', 'string', 'max:255'],
            'classe' => ['nullable', 'string', 'max:255'],
            'echelon' => ['nullable', 'string', 'max:10'],
            'date_effet' => ['nullable', 'date'],
            'date_complementaire' => ['nullable', 'date'],
            'derniere_distinction' => ['nullable', 'string', 'max:255'],
            'date_obtention' => ['nullable', 'date'],

            // Observations
            'observations' => ['nullable', 'string'],
        ];
    }

    public function messages(): array
    {
        return [
            'nom.required' => 'Le nom est requis.',
            'prenom.required' => 'Le prénom est requis.',

            'date_naissance.before_or_equal' => 'La date ne peut pas être dans le futur.',
            'cin_date.before_or_equal' => 'La date ne peut pas être dans le futur.',

            'telephone.regex' => 'Format attendu : 034 12 345 67.',

            'cin_numero.regex' => 'Le CIN doit contenir 12 chiffres.',
            'duplicata_numero.regex' => 'Le numéro doit contenir 12 chiffres.',

            'email.email' => 'Adresse email invalide.',
        ];
    }
}