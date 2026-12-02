<?php

namespace App\Http\Controllers;

use App\Models\Stagiaire;
use Illuminate\Http\Request;

class StagiaireController extends Controller
{
    public function index(Request $request)
    {
        $query = Stagiaire::with('agent')->latest();

        if ($statut = $request->query('statut')) {
            $query->where('statut', $statut);
        }

        return response()->json($query->get()->map->toFront());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'agent.id' => 'required|exists:agents,id',
            'dateDebutStage' => 'required|date',
            'superieurHierarchique' => 'required|string|max:255',
            'origineRecrutement' => 'required|in:concours_direct,concours_professionnel',
        ]);

        $enCours = Stagiaire::where('agent_id', $data['agent']['id'])
            ->where('statut', 'En stage')->exists();

        if ($enCours) {
            return response()->json(
                ['message' => 'Cet agent a déjà un stage en cours.'], 422
            );
        }

        $stagiaire = Stagiaire::create([
            'agent_id' => $data['agent']['id'],
            'date_debut_stage' => $data['dateDebutStage'],
            'superieur_hierarchique' => $data['superieurHierarchique'],
            'origine_recrutement' => $data['origineRecrutement'],
            'nombre_redoublements' => 0,
            'statut' => 'En stage',
        ]);

        return response()->json($stagiaire->load('agent')->toFront(), 201);
    }
}