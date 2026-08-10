<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AutorisationAbsence;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AutorisationAbsenceController extends Controller
{
    public function index()
    {
        return AutorisationAbsence::with(['agent', 'agentInterim'])
            ->orderByDesc('date_demande')
            ->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'agent_id' => 'required|exists:agents,id',
            'nombre_jours' => 'required|numeric|min:0.5|max:3',
            'motif' => 'required|string|max:255',
            'date_depart' => 'required|date',
            'date_reprise' => 'required|date',
        ]);

        $totalAnnee = AutorisationAbsence::where('agent_id', $data['agent_id'])
            ->whereYear('date_depart', now()->year)
            ->whereIn('statut', ['validee_directeur', 'autorisee'])
            ->sum('nombre_jours');

        if ($totalAnnee + $data['nombre_jours'] > 12) {
            throw ValidationException::withMessages([
                'nombre_jours' => "Solde annuel de 12 jours dépassé (déjà utilisé : {$totalAnnee} j).",
            ]);
        }

        $data['date_demande'] = now()->toDateString();
        $data['statut'] = 'demandee';

        $demande = AutorisationAbsence::create($data);

        return response()->json(['data' => $demande->load('agent')], 201);
    }

    /** Étape validation par le directeur. */
    public function validerDirecteur(Request $request, AutorisationAbsence $autorisation)
    {
        $data = $request->validate([
            'avis_directeur' => 'required|string',
            'statut' => 'required|in:validee_directeur,refusee',
        ]);

        $autorisation->update([
            ...$data,
            'date_avis_directeur' => now(),
        ]);

        return response()->json(['data' => $autorisation->fresh('agent')]);
    }

    /** Étape finale : émission de l'autorisation avec intérimaire + signature. */
    public function autoriser(Request $request, AutorisationAbsence $autorisation)
    {
        if ($autorisation->statut !== 'validee_directeur') {
            return response()->json(['message' => "La demande doit d'abord être validée par le directeur."], 422);
        }

        $data = $request->validate([
            'agent_interim_id' => 'required|exists:agents,id',
        ]);

        $autorisation->update([
            'agent_interim_id' => $data['agent_interim_id'],
            'statut' => 'autorisee',
            'date_signature_directeur' => now(),
        ]);

        return response()->json(['data' => $autorisation->fresh(['agent', 'agentInterim'])]);
    }
}