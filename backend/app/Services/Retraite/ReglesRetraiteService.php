<?php
namespace App\Services\Retraite;

use Carbon\Carbon;

class ReglesRetraiteService
{
    public function __construct(private array $config) {}

    public function calculer($agent): array
    {
        $statut = mb_strtolower(trim((string) $agent->statut));

        $regimes = collect($this->config['regimes'])
            ->filter(fn ($r) => in_array($statut, $r['statuts'], true))
            ->keys()->all();

        $res = [
            'regimes_applicables'  => $regimes,
            'date_limite_age'      => null,
            'date_anciennete'      => null,
            'date_proportionnelle' => null,
            'compensateur'         => false,
            'raisons'              => [],
        ];

        if (empty($regimes)) {
            $res['raisons'][] = 'Aucun régime applicable au statut « ' . ($agent->statut ?: 'inconnu') . ' ».';
            return $res;
        }

        $naissance   = $agent->date_naissance   ? Carbon::parse($agent->date_naissance)->startOfDay()   : null;
        $recrutement = $agent->date_recrutement ? Carbon::parse($agent->date_recrutement)->startOfDay() : null;

        if (in_array('limite_age', $regimes, true)) {
            if ($naissance) {
                $parCorps = array_change_key_case($this->config['age_limite']['par_corps'] ?? [], CASE_LOWER);
                $age = $parCorps[mb_strtolower(trim((string) $agent->corps))] ?? $this->config['age_limite']['defaut'];
                $res['date_limite_age'] = $naissance->copy()->addYearsNoOverflow($age);
                $res['raisons'][] = "Limite d'âge : {$age} ans (corps « {$agent->corps} ») → " . $res['date_limite_age']->format('d/m/Y');
            } else {
                $res['raisons'][] = "Limite d'âge non calculable : date de naissance manquante.";
            }
        }

        if (in_array('anciennete', $regimes, true)) {
            if ($recrutement) {
                $res['date_anciennete'] = $recrutement->copy()->addYears($this->config['anciennete_min']);
                $res['raisons'][] = "Ancienneté ({$this->config['anciennete_min']} ans de services) → " . $res['date_anciennete']->format('d/m/Y');
            } else {
                $res['raisons'][] = 'Ancienneté non calculable : date de recrutement manquante.';
            }
        }

        if (in_array('proportionnelle', $regimes, true) && $recrutement) {
            $res['date_proportionnelle'] = $recrutement->copy()->addYears($this->config['proportionnelle_min']);
            $res['raisons'][] = "Proportionnelle ({$this->config['proportionnelle_min']} ans) → " . $res['date_proportionnelle']->format('d/m/Y');
        }

        if ($naissance && in_array('compensateur', $regimes, true)) {
            $age = $naissance->age;
            $res['compensateur'] = $age >= $this->config['compensateur']['age_min']
                                && $age <= $this->config['compensateur']['age_max'];
            if ($res['compensateur']) {
                $res['raisons'][] = "Traitement compensateur applicable (âge {$age}).";
            }
        }

        return $res;
    }
}