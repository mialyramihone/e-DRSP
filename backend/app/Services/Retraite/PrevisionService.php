<?php
namespace App\Services\Retraite;

use App\Models\PrevisionRetraite;
use App\Models\PrevisionsRetraiteHistorique;
use Illuminate\Support\Facades\DB;

class PrevisionService
{
    public function __construct(
        private ReglesRetraiteService $regles,
        private QualiteDonneesService $qualite,
        private ScoreFiabiliteService $score,
        private AlerteService $alertes,
    ) {}

    public function calculerPour($agent, string $cause = 'recalcul_manuel'): ?PrevisionRetraite
    {
        $statut = mb_strtolower(trim((string) $agent->statut));
        if (in_array($statut, config('retraite.statuts_sortis', []), true)) {
            PrevisionRetraite::where('agent_id', $agent->id)->delete();
            $this->alertes->purger($agent);
            return null;
        }

        $qualite = $this->qualite->analyser($agent);
        $calcul  = $this->regles->calculer($agent);
        $score   = $this->score->calculer($qualite, $calcul, $agent);

        $empreinte = hash('sha256', json_encode([
            $agent->date_naissance, $agent->date_recrutement, $agent->corps,
            $agent->statut, $agent->annees_service_effectif, $agent->date_titularisation,
            config('retraite'), 
        ]));

        $candidats = array_filter([
            'limite_age'      => $calcul['date_limite_age'],
            'anciennete'      => $calcul['date_anciennete'],
            'proportionnelle' => $calcul['date_proportionnelle'],
        ]);

        if (!config('retraite.retenir_plus_proche', false) && isset($candidats['limite_age'])) {
            $scenario = 'limite_age';
        } else {
            uasort($candidats, fn ($a, $b) => $a <=> $b);
            $scenario = array_key_first($candidats);
        }
        $dateRetenue = $scenario ? $candidats[$scenario] : null;

        $jours = $dateRetenue ? (int) today()->diffInDays($dateRetenue, false) : null;
        $phase = $jours === null ? 'inconnu'
              : ($jours <= 0 ? 'atteinte'
              : ($jours <= config('retraite.rappel_jours') ? 'rappel' : 'a_venir'));

        $raisons = $calcul['raisons'];
        if ($dateRetenue) {
            $raisons[] = "Date retenue : {$dateRetenue->format('d/m/Y')} (scénario « {$scenario} »).";
        }

        return DB::transaction(function () use ($agent, $calcul, $qualite, $score, $empreinte, $cause, $scenario, $dateRetenue, $jours, $phase, $raisons) {
            $existante = PrevisionRetraite::where('agent_id', $agent->id)->first();
            $donneesChangees = !$existante || $existante->empreinte_donnees !== $empreinte;

            $prev = PrevisionRetraite::updateOrCreate(['agent_id' => $agent->id], [
                'date_limite_age'        => $calcul['date_limite_age'],
                'date_anciennete'        => $calcul['date_anciennete'],
                'date_proportionnelle'   => $calcul['date_proportionnelle'],
                'compensateur_applicable' => $calcul['compensateur'],
                'date_previsionnelle'    => $dateRetenue,
                'scenario_retenu'        => $scenario,
                'phase'                  => $phase,
                'jours_restants'         => $jours,
                'score_fiabilite'        => $score,
                'raisons'                => $raisons,
                'anomalies'              => $qualite['anomalies'], 
                'snapshot_donnees'       => [
                    'date_naissance'   => optional($agent->date_naissance)->toDateString(),
                    'date_recrutement' => optional($agent->date_recrutement)->toDateString(),
                    'corps'            => $agent->corps,
                    'statut'           => $agent->statut,
                ],
                'empreinte_donnees'      => $empreinte,
                'calculee_le'            => now(),
            ]);

            if ($donneesChangees || $cause === 'recalcul_manuel') {
                PrevisionsRetraiteHistorique::create([
                    'agent_id'    => $agent->id,
                    'payload'     => $prev->toArray(),
                    'cause'       => $cause,
                    'calculee_le' => now(),
                ]);
            }

            $this->alertes->synchroniser($agent, $prev);

            return $prev;
        });
    }
}