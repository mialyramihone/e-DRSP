<?php
namespace App\Services\Retraite;

use Carbon\Carbon;

class QualiteDonneesService
{
    /**
     * Analyse la qualité des données d'un agent.
     *
     * @return array{
     *     anomalies: array,
     *     complet: bool,
     *     champs_manquants: array
     * }
     */
    public function analyser($agent): array
    {
        $anomalies = [];
        $manquants = [];

        // Champs réellement présents dans la table agents
        $champs = [
            'date_naissance' => 'Date de naissance',
            'date_entree_administration' => 'Date d’entrée dans l’administration',
            'corps' => 'Corps',
            'statut_administratif' => 'Statut administratif',
        ];

        foreach ($champs as $champ => $libelle) {
            if (empty($agent->{$champ})) {
                $manquants[] = $champ;

                $anomalies[] = [
                    'code' => 'CHAMP_MANQUANT',
                    'severite' => 'warning',
                    'champ' => $champ,
                    'message' => "Le champ « {$libelle} » est manquant.",
                ];
            }
        }

        // Vérification de cohérence entre naissance et entrée
        if (
            $agent->date_naissance
            && $agent->date_entree_administration
        ) {
            $naissance = Carbon::parse($agent->date_naissance);
            $entree = Carbon::parse($agent->date_entree_administration);

            if ($entree->lt($naissance->copy()->addYears(15))) {
                $anomalies[] = [
                    'code' => 'INCOHERENCE_DATE',
                    'severite' => 'critique',
                    'champ' => 'date_entree_administration',
                    'message' => 'La date d’entrée dans l’administration semble incohérente avec la date de naissance.',
                ];
            }

            if ($entree->gt(today())) {
                $anomalies[] = [
                    'code' => 'DATE_FUTURE',
                    'severite' => 'warning',
                    'champ' => 'date_entree_administration',
                    'message' => 'La date d’entrée dans l’administration est dans le futur.',
                ];
            }
        }

        // Vérification de la date de naissance
        if ($agent->date_naissance) {
            $naissance = Carbon::parse($agent->date_naissance);

            if ($naissance->gt(today())) {
                $anomalies[] = [
                    'code' => 'NAISSANCE_FUTURE',
                    'severite' => 'critique',
                    'champ' => 'date_naissance',
                    'message' => 'La date de naissance est dans le futur.',
                ];
            }
        }

        // Vérification de la date d'entrée
        if ($agent->date_entree_administration) {
            $entree = Carbon::parse($agent->date_entree_administration);

            if ($entree->gt(today())) {
                $anomalies[] = [
                    'code' => 'ENTREE_FUTURE',
                    'severite' => 'warning',
                    'champ' => 'date_entree_administration',
                    'message' => 'La date d’entrée dans l’administration est dans le futur.',
                ];
            }
        }

        $hasCritique = !empty(array_filter(
            $anomalies,
            fn ($a) => $a['severite'] === 'critique'
        ));

        return [
            'anomalies' => $anomalies,
            'complet' => empty($manquants) && !$hasCritique,
            'champs_manquants' => $manquants,
        ];
    }
}