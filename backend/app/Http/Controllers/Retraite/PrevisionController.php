<?php

namespace App\Http\Controllers\Retraite;

use App\Http\Controllers\Controller;
use App\Models\Agent;
use App\Models\AlerteRetraite;
use App\Models\DossierRetraite;
use App\Models\PrevisionRetraite;
use App\Models\PrevisionsRetraiteHistorique;
use App\Services\Retraite\PrevisionService;
use Illuminate\Http\Request;

class PrevisionController extends Controller
{
    public function __construct(private PrevisionService $service) {}

    private function ouvert(): \Closure
    {
        return fn ($q) => $q->where(fn ($w) => $w->whereNull('statut')->orWhere('statut', '!=', 'Rejeté'));
    }

    public function dashboard()
    {
        $annee = now()->year;

        return response()->json([
            'total_agents'        => Agent::count(),
            'departs_cette_annee' => PrevisionRetraite::whereYear('date_previsionnelle', $annee)->count(),
            'departs_12_mois'     => PrevisionRetraite::whereBetween('date_previsionnelle', [today(), today()->addYear()])->count(),
            'a_traiter'           => PrevisionRetraite::whereIn('phase', ['rappel', 'atteinte'])
                ->whereDoesntHave('agent', fn ($q) => $q->whereHas('dossierRetraite', $this->ouvert()))
                ->count(),
            'donnees_a_verifier'  => PrevisionRetraite::where('score_fiabilite', '<', 60)->count(),
            'dossiers_incomplets' => DossierRetraite::where('statut', 'En instruction')->count(),
            'alertes_non_lues'    => AlerteRetraite::whereNull('lue_le')->count(),
            'calendrier' => PrevisionRetraite::whereNotNull('date_previsionnelle')
                ->pluck('date_previsionnelle')
                ->map(fn ($date) => \Carbon\Carbon::parse($date)->format('Y-m'))
                ->countBy()
                ->sortKeys(),
        ]);
    }

    public function index(Request $request)
    {
        $q = PrevisionRetraite::query()
            ->with(['agent' => fn ($a) => $a
                ->withExists(['dossierRetraite as dossier_retraite_existe' => $this->ouvert()])])
            ->orderByRaw('jours_restants IS NULL, jours_restants ASC'); 

        if ($request->filled('phase'))     $q->where('phase', $request->phase);
        if ($request->filled('min_score')) $q->where('score_fiabilite', '>=', $request->min_score);

        return response()->json(['data' => $q->get()]);
    }

    public function show($agentId)
    {
        return response()->json([
            'prevision'  => PrevisionRetraite::where('agent_id', $agentId)->firstOrFail(),
            'historique' => PrevisionsRetraiteHistorique::where('agent_id', $agentId)
                ->latest('calculee_le')->limit(10)->get(['id', 'cause', 'calculee_le']),
        ]);
    }

    public function recalculer($agentId)
    {
        $prev = $this->service->calculerPour(Agent::findOrFail($agentId), 'recalcul_manuel');
        return response()->json(['prevision' => $prev]);
    }
}