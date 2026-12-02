<?php
namespace App\Services\Retraite;

class ScoreFiabiliteService
{
    public function calculer(array $qualite, array $calcul, $agent): int
    {
        $score = 100;

        $score -= 15 * count($qualite['champs_manquants']);

        foreach ($qualite['anomalies'] as $a) {
            $score -= $a['severite'] === 'critique' ? 30 : 10;
        }

        if (empty($calcul['regimes_applicables'])) {
            $score -= 40;
        }

        $dates = array_filter([
            $calcul['date_limite_age'], $calcul['date_anciennete'], $calcul['date_proportionnelle'],
        ]);
        if (count($dates) >= 2) {
            $score += 5;
        }

        return max(0, min(100, $score));
    }
}