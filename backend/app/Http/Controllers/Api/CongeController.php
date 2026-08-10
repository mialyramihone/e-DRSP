<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\DemandeCongeResource;
use App\Models\DemandeConge;
use App\Services\CongeAnnuelService;
use Illuminate\Http\Request;

class CongeController extends Controller
{
    public function index(Request $request)
    {
        $query = DemandeConge::with('agent')->orderByDesc('date_debut');

        if ($request->filled('statut')) {
            $query->where('statut', $request->input('statut'));
        }

        return DemandeCongeResource::collection($query->get());
    }

    public function store(Request $request, CongeAnnuelService $service)
    {
        return $this->storeDemande($request, $service);
    }

    public function update(Request $request, DemandeConge $demande)
    {
        $data = $request->validate([
            'nombre_jours' => 'sometimes|numeric',
            'date_debut' => 'sometimes|date',
            'date_fin' => 'sometimes|date',
            'motif' => 'sometimes|string',
        ]);

        $demande->update($data);

        return new DemandeCongeResource($demande->fresh('agent'));
    }

    public function validerDirecteur(Request $request, DemandeConge $demande)
    {
        $data = $request->validate([
            'statut' => 'required|in:Approuvée,Refusée',
            'motif_refus' => 'nullable|string|required_if:statut,Refusée',
            'traite_par_id' => 'required|exists:agents,id',
        ]);

        $demande->update([
            'statut' => $data['statut'],
            'motif_refus' => $data['motif_refus'] ?? null,
            'traite_par_id' => $data['traite_par_id'],
            'traite_le' => now(),
        ]);

        return new DemandeCongeResource($demande->fresh('agent'));
    }

    public function soldes(CongeAnnuelService $service)
    {
        $agents = \App\Models\Agent::all();

        return $agents->map(function ($agent) use ($service) {
            $reliquat = $service->soldeUtilisable($agent->id);
            return [
                'agent' => $agent,
                'moisServiceEffectif' => null,
                'joursAcquis' => null,
                'joursPris' => null,
                'reliquat' => $reliquat,
            ];
        })->values();
    }

    public function solde(int $agentId, CongeAnnuelService $service)
    {
        return response()->json([
            'reliquat' => $service->soldeUtilisable($agentId),
            'detail' => $service->detailSoldes($agentId),
        ]);
    }

    public function storeDemande(Request $request, CongeAnnuelService $service)
    {
        $data = $request->validate([
            'agent_id' => 'required|exists:agents,id',
            'type' => 'required|string',
            'categorie' => 'nullable|string',
            'date_debut' => 'required|date',
            'date_fin' => 'nullable|date',
            'nombre_jours' => 'required|numeric|min:1',
            'option_cumule' => 'nullable|boolean',
            'domaine_education' => 'nullable|string',
            'lieu_cure' => 'nullable|string',
            'evenement_familial' => 'nullable|string',
            'motif' => 'nullable|string',
            'notifier_directeur' => 'nullable|boolean',
        ]);

        if ($data['type'] === 'Congé annuel') {
            $solde = $service->soldeUtilisable($data['agent_id']);
            if ($data['nombre_jours'] > $solde) {
                return response()->json([
                    'message' => "Le solde disponible ({$solde} j) est inférieur à la durée demandée.",
                ], 422);
            }
        }

        $data['statut'] = 'En attente';

        $demande = DemandeConge::create($data);

        if ($data['type'] === 'Congé annuel') {
            $service->consommer(
                $data['agent_id'],
                $data['nombre_jours'],
                date('Y', strtotime($data['date_debut']))
            );
        }

        return (new DemandeCongeResource($demande->fresh('agent')))
            ->response()
            ->setStatusCode(201);
    }
}