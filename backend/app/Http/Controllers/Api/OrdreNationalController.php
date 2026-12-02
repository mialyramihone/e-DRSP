<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Recompense;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class OrdreNationalController extends Controller
{
    private const TYPES = [
        'Lettre de félicitation ministérielle',
        "Majoration d'ancienneté d'échelon",
        "Surclassement d'échelon",
        'Avancement immédiat de classe',
    ];

    
    public function candidatures(): JsonResponse
    {
        $liste = Recompense::with('agent:id,nom,prenom')
            ->latest('id')
            ->get()
            ->map(fn (Recompense $r) => $this->format($r));

        return response()->json($liste);
    }

    
    public function store(Request $request): JsonResponse
    {
        $donnees = $request->validate([
            'agent_id' => 'required|exists:agents,id',
            'typeRecompense' => ['required', Rule::in(self::TYPES)],
            'serviceExceptionnel' => 'required|string',
            'dateProposition' => 'required|date',
            'proposePar' => 'nullable|string|max:150',
        ]);

        $recompense = Recompense::create([
            'agent_id' => $donnees['agent_id'],
            'type_recompense' => $donnees['typeRecompense'],
            'service_exceptionnel' => $donnees['serviceExceptionnel'],
            'date_proposition' => $donnees['dateProposition'],
            'propose_par' => $donnees['proposePar'] ?? null,
            'statut' => 'En attente',
        ]);

        return response()->json($this->format($recompense->load('agent:id,nom,prenom')), 201);
    }

   
    public function decider(Request $request, Recompense $recompense): JsonResponse
    {
        $donnees = $request->validate([
            'statut' => ['required', Rule::in(['Accordée', 'Rejetée'])],
            'referenceArrete' => 'required_if:statut,Accordée|nullable|string|max:100',
            'dateArrete' => 'required_if:statut,Accordée|nullable|date',
            'nominationOrdreNational' => 'nullable|boolean',
        ]);

        $recompense->update([
            'statut' => $donnees['statut'],
            'reference_arrete' => $donnees['referenceArrete'] ?? null,
            'date_arrete' => $donnees['dateArrete'] ?? null,
            'nomination_ordre_national' => $donnees['nominationOrdreNational'] ?? false,
        ]);

        return response()->json($this->format($recompense->load('agent:id,nom,prenom')));
    }

   
    public function distinctions(): JsonResponse
    {
        $liste = Recompense::with('agent:id,nom,prenom')
            ->where('statut', 'Accordée')
            ->orderByDesc('date_arrete')
            ->get()
            ->map(fn (Recompense $r) => $this->format($r));

        return response()->json($liste);
    }

    
    private function format(Recompense $r): array
    {
        return [
            'id' => $r->id,
            'agent' => $r->agent ? [
                'id' => $r->agent->id,
                'nom' => $r->agent->nom,
                'prenom' => $r->agent->prenom,
            ] : null,
            'typeRecompense' => $r->type_recompense,
            'serviceExceptionnel' => $r->service_exceptionnel,
            'dateProposition' => $r->date_proposition?->toDateString(),
            'proposePar' => $r->propose_par,
            'statut' => $r->statut,
            'referenceArrete' => $r->reference_arrete,
            'dateArrete' => $r->date_arrete?->toDateString(),
            'nominationOrdreNational' => $r->nomination_ordre_national,
        ];
    }
}