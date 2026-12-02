<?php

namespace App\Http\Controllers;

use App\Models\DecisionTitularisation;
use App\Models\Stagiaire;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DecisionTitularisationController extends Controller
{
    public function index()
    {
        return response()->json(
            DecisionTitularisation::with('agent')->latest()->get()->map->toFront()
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'agent.id' => 'required|exists:agents,id',
            'typeDecision' => 'required|in:Titularisation,Redoublement de stage,Licenciement',
            'dateDecision' => 'required|date',
            'avisCAP' => 'required|string',
            'motifRedoublement' => 'required_if:typeDecision,Redoublement de stage|nullable|string',
            'ancienSuperieur' => 'nullable|string|max:255',
            'nouveauSuperieur' => 'required_if:typeDecision,Redoublement de stage|nullable|string|max:255',
        ]);

        $stagiaire = Stagiaire::where('agent_id', $data['agent']['id'])
            ->where('statut', 'En stage')
            ->latest()
            ->first();

        if (! $stagiaire) {
            return response()->json(
                ['message' => "Cet agent n'a aucun stage en cours."], 422
            );
        }

        $redoublement = $data['typeDecision'] === 'Redoublement de stage';

        // art. 22 : pas le même supérieur direct pour le redoublement
        if ($redoublement && mb_strtolower(trim($data['ancienSuperieur'] ?? '')) ===
            mb_strtolower(trim($data['nouveauSuperieur']))) {
            return response()->json(
                ['message' => 'Le redoublement doit se faire sous un autre supérieur (art. 22).'], 422
            );
        }

        $decision = DB::transaction(function () use ($data, $stagiaire, $redoublement) {
            $decision = DecisionTitularisation::create([
                'agent_id' => $data['agent']['id'],
                'stagiaire_id' => $stagiaire->id,
                'type_decision' => $data['typeDecision'],
                'date_decision' => $data['dateDecision'],
                'avis_cap' => $data['avisCAP'],
                'motif_redoublement' => $data['motifRedoublement'] ?? null,
                'ancien_superieur' => $data['ancienSuperieur'] ?? null,
                'nouveau_superieur' => $data['nouveauSuperieur'] ?? null,
            ]);

            if ($redoublement) {
                $stagiaire->update([
                    'nombre_redoublements' => $stagiaire->nombre_redoublements + 1,
                    'superieur_hierarchique' => $data['nouveauSuperieur'],
                ]);
            } else {
                $stagiaire->update([
                    'statut' => $data['typeDecision'] === 'Titularisation'
                        ? 'Titularisé'
                        : 'Licencié',
                ]);
            }

            return $decision;
        });

        return response()->json($decision->load('agent')->toFront(), 201);
    }
}