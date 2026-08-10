<?php

namespace App\Http\Requests;

use App\Models\DemandeConge;
use Illuminate\Foundation\Http\FormRequest;

class StoreDemandeCongeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'agent.id' => 'required_without:agent_id|integer|exists:agents,id',
            'agent_id' => 'required_without:agent.id|integer|exists:agents,id',
            'type' => 'required|string|in:' . implode(',', array_keys(DemandeConge::TYPES)),
            'dateDebut' => 'required|date',
            'nombreJours' => 'required|numeric|min:0.5',
            'optionCumule' => 'boolean',
            'domaineEducation' => 'nullable|in:social,civique,syndical',
            'lieuCure' => 'nullable|string|max:255',
            'evenementFamilial' => 'nullable|in:naissance,mariage,deces,maladie_grave',
            'motif' => 'nullable|string|max:2000',
            'notifierDirecteur' => 'boolean',
        ];
    }

    public function normalized(): array
    {
        $data = $this->validated();

        $agentId = $data['agent_id'] ?? $this->input('agent.id');

        $type = $data['type'];
        $optionCumule = $data['optionCumule'] ?? false;

        $jours = DemandeConge::DUREES_FIXES[$type]
            ?? ($type === 'Congé annuel cumulé'
                ? ($optionCumule ? DemandeConge::DUREE_CUMULE_SANS_PERMISSION : DemandeConge::DUREE_CUMULE_AVEC_PERMISSION)
                : $data['nombreJours']);

        return [
            'agent_id' => $agentId,
            'type' => $type,
            'categorie' => DemandeConge::TYPES[$type] ?? null,
            'date_debut' => $data['dateDebut'],
            'nombre_jours' => $jours,
            'option_cumule' => $optionCumule,
            'domaine_education' => $data['domaineEducation'] ?? null,
            'lieu_cure' => $data['lieuCure'] ?? null,
            'evenement_familial' => $data['evenementFamilial'] ?? null,
            'motif' => $data['motif'] ?? null,
            'notifier_directeur' => $data['notifierDirecteur'] ?? true,
        ];
    }
}