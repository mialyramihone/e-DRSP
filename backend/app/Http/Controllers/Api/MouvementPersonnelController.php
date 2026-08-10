<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Agent;
use App\Models\MouvementPersonnel;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MouvementPersonnelController extends Controller
{
    public function index(Request $request)
    {
        $query = MouvementPersonnel::with('agent')->latest();

        if ($request->filled('type')) {
            $query->where('type', $request->string('type'));
        }
        if ($request->filled('statut')) {
            $query->where('statut', $request->string('statut'));
        }
        if ($request->filled('agent_id')) {
            $query->where('agent_id', $request->integer('agent_id'));
        }

        return response()->json([
            'data' => $query->get(),
        ]);
    }

    public function show(MouvementPersonnel $mouvementPersonnel)
    {
        return response()->json([
            'data' => $mouvementPersonnel->load('agent'),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'agent_id' => ['required', 'exists:agents,id'],
            'type' => ['required', Rule::in(['affectation', 'mutation'])],

            'nouveau_region' => ['required', 'string'],
            'nouveau_district' => ['nullable', 'string'],
            'nouveau_commune' => ['nullable', 'string'],
            'nouveau_nom_formation_sanitaire' => ['nullable', 'string'],
            'nouveau_type_formation_sanitaire' => ['nullable', 'string'],
            'nouveau_service' => ['nullable', 'string'],
            'nouveau_fonction' => ['nullable', 'string'],

            'motif' => ['required', Rule::in([
                'necessites_service', 'redeploiement_personnel', 'anciennete_poste',
                'profil', 'age', 'evaluation', 'rapprochement_epoux',
                'demission_haut_emploi', 'rotation_periodique',
            ])],
            'motif_detail' => ['nullable', 'string'],

            'numero_decision' => ['nullable', 'string'],
            'date_decision' => ['nullable', 'date'],
            'base_juridique' => ['nullable', Rule::in([
                'decision_reglementaire', 'decret_conseil_ministres', 'arrete_ministeriel',
            ])],

            'voeu_agent_pris_en_compte' => ['boolean'],
            'rapprochement_epoux' => ['boolean'],

            'credit_disponible' => ['nullable', 'boolean'],
            'tient_compte_vacances_scolaires' => ['boolean'],
            'indemnite_transport' => ['nullable', 'numeric'],
            'indemnite_demenagement' => ['nullable', 'numeric'],
            'indemnite_eloignement' => ['nullable', 'numeric'],

            'date_notification' => ['nullable', 'date'],
            'observations' => ['nullable', 'string'],
        ]);

        $agent = Agent::findOrFail($validated['agent_id']);
        if ($validated['type'] === 'mutation' && !$agent->region && !$agent->service) {
            return response()->json([
                'message' => "Cet agent n'a pas encore de poste : utilisez le type 'affectation' (Art. 3).",
            ], 422);
        }

        $validated['statut'] = $request->filled('date_notification') ? 'notifiee' : 'proposee';
        $validated['cree_par'] = $request->user()?->id;

        $mouvement = MouvementPersonnel::create($validated);

        return response()->json([
            'data' => $mouvement->load('agent'),
        ], 201);
    }

    public function update(Request $request, MouvementPersonnel $mouvementPersonnel)
    {
        
        $modifiable = $mouvementPersonnel->statut === 'proposee';

        $rules = [
            'statut' => ['sometimes', Rule::in([
                'proposee', 'validee', 'notifiee', 'effective', 'absence_irreguliere', 'annulee',
            ])],
            'numero_decision' => ['sometimes', 'nullable', 'string'],
            'date_decision' => ['sometimes', 'nullable', 'date'],
            'date_notification' => ['sometimes', 'nullable', 'date'],
            'date_prise_fonction_effective' => ['sometimes', 'nullable', 'date'],
            'credit_disponible' => ['sometimes', 'boolean'],
            'indemnite_transport' => ['sometimes', 'nullable', 'numeric'],
            'indemnite_demenagement' => ['sometimes', 'nullable', 'numeric'],
            'indemnite_eloignement' => ['sometimes', 'nullable', 'numeric'],
            'observations' => ['sometimes', 'nullable', 'string'],
        ];

        if ($modifiable) {
            $rules = array_merge($rules, [
                'nouveau_region' => ['sometimes', 'required', 'string'],
                'nouveau_district' => ['sometimes', 'nullable', 'string'],
                'nouveau_commune' => ['sometimes', 'nullable', 'string'],
                'nouveau_nom_formation_sanitaire' => ['sometimes', 'nullable', 'string'],
                'nouveau_type_formation_sanitaire' => ['sometimes', 'nullable', 'string'],
                'nouveau_service' => ['sometimes', 'nullable', 'string'],
                'nouveau_fonction' => ['sometimes', 'nullable', 'string'],

                'base_juridique' => ['sometimes', Rule::in([
                    'decision_reglementaire', 'decret_conseil_ministres', 'arrete_ministeriel',
                ])],

                'motif' => ['sometimes', Rule::in([
                    'necessites_service', 'redeploiement_personnel', 'anciennete_poste',
                    'profil', 'age', 'evaluation', 'rapprochement_epoux',
                    'demission_haut_emploi', 'rotation_periodique',
                ])],
                'motif_detail' => ['sometimes', 'nullable', 'string'],

                'voeu_agent_pris_en_compte' => ['sometimes', 'boolean'],
                'rapprochement_epoux' => ['sometimes', 'boolean'],
                'tient_compte_vacances_scolaires' => ['sometimes', 'boolean'],
            ]);
        }

        $validated = $request->validate($rules);

        if (!empty($validated['date_prise_fonction_effective'])) {
            $validated['statut'] = 'effective';

            $mouvementPersonnel->agent->update([
                'region' => $mouvementPersonnel->nouveau_region,
                'district' => $mouvementPersonnel->nouveau_district,
                'commune' => $mouvementPersonnel->nouveau_commune,
                'nom_formation_sanitaire' => $mouvementPersonnel->nouveau_nom_formation_sanitaire,
                'type_formation_sanitaire' => $mouvementPersonnel->nouveau_type_formation_sanitaire,
                'service' => $mouvementPersonnel->nouveau_service,
                'fonction' => $mouvementPersonnel->nouveau_fonction,
                'date_effet' => $validated['date_prise_fonction_effective'],
            ]);
        }

        $validated['valide_par'] = $request->user()?->id;
        $mouvementPersonnel->update($validated);

        return response()->json([
            'data' => $mouvementPersonnel->fresh('agent'),
        ]);
    }

    public function destroy(MouvementPersonnel $mouvementPersonnel)
    {
        $mouvementPersonnel->delete();
        return response()->json(null, 204);
    }

    public function rotationObligatoire()
    {
        return response()->json([
            'data' => MouvementPersonnel::agentsARoterObligatoirement(),
        ]);
    }
}