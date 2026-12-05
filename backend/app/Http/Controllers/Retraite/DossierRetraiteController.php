<?php

namespace App\Http\Controllers\Retraite;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\DossierRetraite;
use Illuminate\Validation\Rule;

class DossierRetraiteController extends Controller
{
    // Récupérer tous les dossiers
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

    // Récupérer uniquement les dossiers en instruction
    public function enInstruction()
    {
        $dossiers = DossierRetraite::with('agent')
            ->where('statut', 'En instruction')
            ->latest()
            ->get()
            ->map(fn ($dossier) => $this->formatDossier($dossier));

        return response()->json([
            'data' => $dossiers,
            'total' => $dossiers->count(),
        ]);
    }

    // Créer un dossier de retraite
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
            'anneesServiceEffectif' => [
                'nullable',
                'integer',
                'min:0',
                'max:65535',
            ],
            'motif' => ['nullable', 'string'],
            'pieces' => ['nullable', 'array'],
            'pieces.*' => ['string', 'max:100'],
        ]);

        $dossier = DossierRetraite::create([
            'agent_id' => $validated['agent_id'],
            'type_dossier' => $validated['typeDossier'],
            'situation' => $validated['situation'] ?? null,
            'date_demande' => $validated['dateDemande'],
            'annees_service_effectif' =>
                $validated['anneesServiceEffectif'] ?? null,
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

    // Admettre un dossier à la retraite
    public function admettre(Request $request, $id)
    {
        $dossier = DossierRetraite::findOrFail($id);

        if ($dossier->statut !== 'En instruction') {
            return response()->json([
                'message' => 'Ce dossier n’est plus en instruction.',
            ], 422);
        }

        $validated = $request->validate([
            'dateEffet' => ['required', 'date'],
            'referenceArrete' => ['required', 'string', 'max:255'],
            'dernierSalaire' => ['required', 'numeric', 'min:0'],
            'moisIndemnite' => ['required', 'integer', 'min:0', 'max:12'],
        ]);

        $indemnite = (float) $validated['dernierSalaire']
            * (int) $validated['moisIndemnite'];

        $dossier->update([
            'date_effet' => $validated['dateEffet'],
            'reference_arrete' => $validated['referenceArrete'],
            'dernier_salaire' => $validated['dernierSalaire'],
            'mois_indemnite' => $validated['moisIndemnite'],
            'indemnite_estimee' => $indemnite,
            'statut' => 'Admis à la retraite',
        ]);

        $dossier->load('agent');

        return response()->json([
            'message' => 'Admission à la retraite enregistrée avec succès.',
            'data' => $this->formatDossier($dossier),
        ]);
    }

    // Formater les données d'un dossier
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

            // Informations d'admission
            'dateEffet' => $dossier->date_effet?->format('Y-m-d'),
            'referenceArrete' => $dossier->reference_arrete,
            'dernierSalaire' => $dossier->dernier_salaire,
            'moisIndemnite' => $dossier->mois_indemnite,
            'indemniteEstimee' => $dossier->indemnite_estimee,

            'created_at' => $dossier->created_at,
            'updated_at' => $dossier->updated_at,
        ];
    }
}