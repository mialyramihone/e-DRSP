<?php
namespace App\Services\Retraite;

class QualiteDonneesService
{
    /** @return array{anomalies: array, complet: bool, champs_manquants: array} */
    public function analyser($agent): array
    {
        $anomalies = [];
        $manquants = [];

        foreach (['date_naissance', 'date_recrutement', 'corps', 'statut'] as $champ) {
            if (empty($agent->$champ)) {
                $manquants[] = $champ;
                $anomalies[] = [
                    'code' => 'CHAMP_MANQUANT', 'severite' => 'warning',
                    'champ' => $champ,
                    'message' => "Le champ « {$champ} » est absent : la prévision ne peut pas être fiable.",
                ];
            }
        }

        if ($agent->date_naissance && $agent->date_recrutement
            && $agent->date_recrutement->lt($agent->date_naissance->copy()->addYears(15))) {
            $anomalies[] = [
                'code' => 'INCOHERENCE_DATE', 'severite' => 'critique',
                'champ' => 'date_recrutement',
                'message' => 'Date de recrutement antérieure à 15 ans (incohérente avec la date de naissance).',
            ];
        }

        if ($agent->date_titularisation && $agent->date_recrutement
            && $agent->date_titularisation->lt($agent->date_recrutement)) {
            $anomalies[] = [
                'code' => 'INCOHERENCE_TITULARISATION', 'severite' => 'critique',
                'champ' => 'date_titularisation',
                'message' => 'Titularisation antérieure au recrutement.',
            ];
        }

        if ($agent->annees_service_effectif && $agent->date_recrutement) {
            $max = $agent->date_recrutement->diffInYears(now()) + 1;
            if ($agent->annees_service_effectif > $max) {
                $anomalies[] = [
                    'code' => 'SERVICES_EXCEDENT', 'severite' => 'warning',
                    'champ' => 'annees_service_effectif',
                    'message' => "Années de services ({$agent->annees_service_effectif}) supérieures à l'ancienneté calculable ({$max}).",
                ];
            }
        }

        return [
            'anomalies' => $anomalies,
            'complet'   => empty($manquants) && empty(array_filter($anomalies, fn($a) => $a['severite'] === 'critique')),
            'champs_manquants' => $manquants,
        ];
    }
}