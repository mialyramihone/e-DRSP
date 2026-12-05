<?php
namespace App\Services\Retraite;

use Carbon\Carbon;

class ReglesRetraiteService
{
    public function __construct(private array $config)
    {
    }

    public function calculer($agent): array
    {
        // Utiliser le vrai champ de la table agents
        $statut = mb_strtolower(
            trim((string) $agent->statut_administratif)
        );

        // Identifier les régimes applicables au statut
        $regimes = collect($this->config['regimes'] ?? [])
            ->filter(function ($regime) use ($statut) {
                $statutsAutorises = array_map(
                    fn ($s) => mb_strtolower(trim($s)),
                    $regime['statuts'] ?? []
                );

                return in_array($statut, $statutsAutorises, true);
            })
            ->keys()
            ->all();

        $res = [
            'regimes_applicables' => $regimes,
            'date_limite_age' => null,
            'date_anciennete' => null,
            'date_proportionnelle' => null,
            'compensateur' => false,
            'raisons' => [],
        ];

        // Aucun régime applicable
        if (empty($regimes)) {
            $res['raisons'][] =
                'Aucun régime de retraite configuré pour le statut « '
                . ($agent->statut_administratif ?: 'inconnu')
                . ' ».';

            return $res;
        }

        // Dates réelles présentes dans la table agents
        $naissance = $agent->date_naissance
            ? Carbon::parse($agent->date_naissance)->startOfDay()
            : null;

        $recrutement = $agent->date_entree_administration
            ? Carbon::parse($agent->date_entree_administration)->startOfDay()
            : null;

        // 1. Limite d'âge
        if (in_array('limite_age', $regimes, true)) {
            if ($naissance) {
                $parCorps = array_change_key_case(
                    $this->config['age_limite']['par_corps'] ?? [],
                    CASE_LOWER
                );

                $corps = mb_strtolower(
                    trim((string) $agent->corps)
                );

                $age = $parCorps[$corps]
                    ?? $this->config['age_limite']['defaut'];

                $res['date_limite_age'] = $naissance
                    ->copy()
                    ->addYearsNoOverflow((int) $age);

                $res['raisons'][] =
                    "Limite d'âge : {$age} ans (corps « {$agent->corps} ») → "
                    . $res['date_limite_age']->format('d/m/Y');
            } else {
                $res['raisons'][] =
                    'Limite d’âge non calculable : date de naissance manquante.';
            }
        }

        // 2. Ancienneté
        if (in_array('anciennete', $regimes, true)) {
            if ($recrutement) {
                $annees = (int) $this->config['anciennete_min'];

                $res['date_anciennete'] = $recrutement
                    ->copy()
                    ->addYears($annees);

                $res['raisons'][] =
                    "Ancienneté ({$annees} ans de services) → "
                    . $res['date_anciennete']->format('d/m/Y');
            } else {
                $res['raisons'][] =
                    'Ancienneté non calculable : date d’entrée dans l’administration manquante.';
            }
        }

        // 3. Retraite proportionnelle
        if (in_array('proportionnelle', $regimes, true)) {
            if ($recrutement) {
                $annees = (int) $this->config['proportionnelle_min'];

                $res['date_proportionnelle'] = $recrutement
                    ->copy()
                    ->addYears($annees);

                $res['raisons'][] =
                    "Proportionnelle ({$annees} ans) → "
                    . $res['date_proportionnelle']->format('d/m/Y');
            } else {
                $res['raisons'][] =
                    'Retraite proportionnelle non calculable : date d’entrée manquante.';
            }
        }

        // 4. Traitement compensateur
        if (in_array('compensateur', $regimes, true)) {
            if ($naissance) {
                $age = $naissance->age;

                $ageMin = (int) $this->config['compensateur']['age_min'];
                $ageMax = (int) $this->config['compensateur']['age_max'];

                $res['compensateur'] =
                    $age >= $ageMin && $age <= $ageMax;

                if ($res['compensateur']) {
                    $res['raisons'][] =
                        "Traitement compensateur applicable (âge {$age}).";
                }
            } else {
                $res['raisons'][] =
                    'Traitement compensateur non vérifiable : date de naissance manquante.';
            }
        }

        return $res;
    }
}