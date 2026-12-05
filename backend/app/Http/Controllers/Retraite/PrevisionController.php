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
    public function __construct(
        private PrevisionService $service
    ) {
    }

    /**
     * Condition permettant de considérer un dossier comme ouvert.
     */
    private function ouvert(): \Closure
    {
        return fn ($q) => $q->where(function ($w) {
            $w->whereNull('statut')
              ->orWhere('statut', '!=', 'Rejeté');
        });
    }

    /**
     * Tableau de bord des prévisions.
     */
    public function dashboard()
    {
        $annee = now()->year;

        return response()->json([
            'total_agents' => Agent::count(),

            'departs_cette_annee' => PrevisionRetraite::whereYear(
                'date_previsionnelle',
                $annee
            )->count(),

            'departs_12_mois' => PrevisionRetraite::whereBetween(
                'date_previsionnelle',
                [today(), today()->addYear()]
            )->count(),

            'a_traiter' => PrevisionRetraite::whereIn(
                'phase',
                ['rappel', 'atteinte']
            )
                ->whereDoesntHave(
                    'agent',
                    fn ($q) => $q->whereHas(
                        'dossierRetraite',
                        $this->ouvert()
                    )
                )
                ->count(),

            'donnees_a_verifier' => PrevisionRetraite::where(
                'score_fiabilite',
                '<',
                60
            )->count(),

            'dossiers_incomplets' => DossierRetraite::where(
                'statut',
                'En instruction'
            )->count(),

            'alertes_non_lues' => AlerteRetraite::whereNull(
                'lue_le'
            )->count(),

            'calendrier' => PrevisionRetraite::whereNotNull(
                'date_previsionnelle'
            )
                ->pluck('date_previsionnelle')
                ->map(fn ($date) => \Carbon\Carbon::parse($date)->format('Y-m'))
                ->countBy()
                ->sortKeys(),
        ]);
    }

    /**
     * Liste de TOUS les agents avec leur prévision éventuelle.
     */
    public function index(Request $request)
    {
        $query = Agent::query()
            ->leftJoin(
                'previsions_retraite as p',
                'agents.id',
                '=',
                'p.agent_id'
            )
            ->select([
                'agents.*',

                'p.id as prevision_id',
                'p.date_limite_age',
                'p.date_anciennete',
                'p.date_proportionnelle',
                'p.compensateur_applicable',
                'p.date_previsionnelle',
                'p.scenario_retenu',
                'p.phase',
                'p.jours_restants',
                'p.score_fiabilite',
                'p.raisons',
                'p.anomalies',
                'p.calculee_le',
            ])
            ->withExists([
                'dossierRetraite as dossier_retraite_existe'
                    => $this->ouvert()
            ]);

        // Filtre par phase
        if ($request->filled('phase')) {
            if ($request->phase === 'inconnu') {
                $query->where(function ($q) {
                    $q->whereNull('p.phase')
                      ->orWhere('p.phase', 'inconnu');
                });
            } else {
                $query->where('p.phase', $request->phase);
            }
        }

        // Filtre par score minimum
        if ($request->filled('min_score')) {
            $query->where(
                'p.score_fiabilite',
                '>=',
                $request->min_score
            );
        }

        // Les prévisions avec date la plus proche en premier.
        // Les agents sans prévision restent dans la liste.
        $agents = $query
            ->orderByRaw('p.jours_restants IS NULL ASC')
            ->orderBy('p.jours_restants')
            ->orderBy('agents.nom')
            ->get();

        $rows = $agents->map(function ($agent) {
            $donneesAgent = $agent->toArray();

            // Retirer les champs de prévision de l'objet agent
            unset(
                $donneesAgent['prevision_id'],
                $donneesAgent['date_limite_age'],
                $donneesAgent['date_anciennete'],
                $donneesAgent['date_proportionnelle'],
                $donneesAgent['compensateur_applicable'],
                $donneesAgent['date_previsionnelle'],
                $donneesAgent['scenario_retenu'],
                $donneesAgent['phase'],
                $donneesAgent['jours_restants'],
                $donneesAgent['score_fiabilite'],
                $donneesAgent['raisons'],
                $donneesAgent['anomalies'],
                $donneesAgent['calculee_le']
            );

            return [
                'id' => $agent->prevision_id,
                'agent_id' => $agent->id,

                'agent' => $donneesAgent,

                'date_limite_age' => $agent->date_limite_age,
                'date_anciennete' => $agent->date_anciennete,
                'date_proportionnelle' => $agent->date_proportionnelle,

                'compensateur_applicable' => $agent->compensateur_applicable,

                'date_previsionnelle' => $agent->date_previsionnelle,
                'scenario_retenu' => $agent->scenario_retenu,

                'phase' => $agent->phase ?? 'inconnu',
                'jours_restants' => $agent->jours_restants,

                'score_fiabilite' => $agent->score_fiabilite,

                'raisons' => $agent->raisons ?? [],
                'anomalies' => $agent->anomalies ?? [],

                'calculee_le' => $agent->calculee_le,

                'prevision_existe' => !is_null($agent->prevision_id),
            ];
        });

        return response()->json([
            'data' => $rows,
        ]);
    }

    /**
     * Détail d'une prévision et son historique.
     */
    public function show($agentId)
    {
        $agent = Agent::findOrFail($agentId);

        $prevision = PrevisionRetraite::where(
            'agent_id',
            $agentId
        )->first();

        $historique = PrevisionsRetraiteHistorique::where(
            'agent_id',
            $agentId
        )
            ->latest('calculee_le')
            ->limit(10)
            ->get([
                'id',
                'cause',
                'calculee_le',
            ]);

        return response()->json([
            'agent' => $agent,
            'prevision' => $prevision,
            'historique' => $historique,
        ]);
    }

    /**
     * Recalcul manuel de la prévision d'un agent.
     */
    public function recalculer($agentId)
    {
        $agent = Agent::findOrFail($agentId);

        $prevision = $this->service->calculerPour(
            $agent,
            'recalcul_manuel'
        );

        return response()->json([
            'message' => $prevision
                ? 'Prévision recalculée avec succès.'
                : 'Aucune prévision calculable pour cet agent.',

            'prevision' => $prevision,
        ]);
    }
}