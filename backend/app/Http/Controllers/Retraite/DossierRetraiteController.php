<?php

namespace App\Http\Controllers\Retraite;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\DossierRetraite;
use Illuminate\Validation\Rule;

class DossierRetraiteController extends Controller
{
     public function index()
    {
        $dossiers = DossierRetraite::with('agent')
            ->latest()
            ->get()
            ->map(fn ($dossier) => $this->formatDossier($dossier));

        return response()->json([
            'data' => $dossiers,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'agent_id' => ['required', 'exists:agents,id'],
            'typeDossier' => [
                'required',
                Rule::in([
                    'limite_age',
                    'anticipee',
                    'office_sante',
                    'releve_services',
                ]),
            ],
            'situation' => [
                'nullable',
                Rule::in(['retraite', 'decede']),
            ],
            'dateDemande' => ['required', 'date'],
            'anneesServiceEffectif' => ['nullable', 'integer', 'min:0', 'max:65535'],
            'motif' => ['nullable', 'string'],
            'pieces' => ['nullable', 'array'],
            'pieces.*' => ['string', 'max:100'],
        ]);

        $dossier = DossierRetraite::create([
            'agent_id' => $validated['agent_id'],
            'type_dossier' => $validated['typeDossier'],
            'situation' => $validated['situation'] ?? null,
            'date_demande' => $validated['dateDemande'],
            'annees_service_effectif' => $validated['anneesServiceEffectif'] ?? null,
            'motif' => $validated['motif'] ?? null,
            'pieces' => $validated['pieces'] ?? [],
            'statut' => 'En instruction',
        ]);

        $dossier->load('agent');

        return response()->json([
            'message' => 'Dossier de retraite enregistré avec succès.',
            'data' => $this->formatDossier($dossier),
        ], 201);
    }

    private function formatDossier(DossierRetraite $dossier): array
    {
        return [
            'id' => $dossier->id,
            'agent_id' => $dossier->agent_id,
            'agent' => $dossier->agent,
            'typeDossier' => $dossier->type_dossier,
            'situation' => $dossier->situation,
            'dateDemande' => $dossier->date_demande?->format('Y-m-d'),
            'anneesServiceEffectif' => $dossier->annees_service_effectif,
            'motif' => $dossier->motif,
            'pieces' => $dossier->pieces ?? [],
            'statut' => $dossier->statut,
            'created_at' => $dossier->created_at,
            'updated_at' => $dossier->updated_at,
        ];
    }

}
