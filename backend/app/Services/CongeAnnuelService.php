<?php

namespace App\Services;

use App\Models\CongeAnnuelSolde;
use Illuminate\Support\Facades\DB;

class CongeAnnuelService
{
    
    public function soldeUtilisable(int $agentId): float
    {
        $soldes = CongeAnnuelSolde::where('agent_id', $agentId)
            ->orderByDesc('annee')
            ->get();

        if ($soldes->isEmpty()) {
            return 0;
        }

        $derniereAnneeUtilisee = $soldes->firstWhere('jours_utilises', '>', 0);

        if (!$derniereAnneeUtilisee) {
            
        return round($soldes->sum(fn($s) => $s->jours_alloues - $s->jours_utilises), 1);
        }

        return round(
            $soldes->where('annee', '>=', $derniereAnneeUtilisee->annee)
                ->sum(fn($s) => $s->jours_alloues - $s->jours_utilises),
            1
        );
    }

    
    public function detailSoldes(int $agentId): array
    {
        $soldes = CongeAnnuelSolde::where('agent_id', $agentId)
            ->orderByDesc('annee')
            ->get();

        $derniereAnneeUtilisee = $soldes->firstWhere('jours_utilises', '>', 0);
        $seuil = $derniereAnneeUtilisee?->annee;

        return $soldes->map(function ($s) use ($seuil) {
            $perdu = $seuil !== null && $s->annee < $seuil && $s->jours_utilises == 0;
            return [
                'annee' => $s->annee,
                'jours_alloues' => $s->jours_alloues,
                'jours_utilises' => $s->jours_utilises,
                'jours_restants' => $s->jours_alloues - $s->jours_utilises,
                'perdu' => $perdu,
            ];
        })->values()->all();
    }

    
    
    public function consommer(int $agentId, float $jours, ?int $annee = null): void
    {
        $annee = $annee ?? (int) date('Y');

        DB::transaction(function () use ($agentId, $jours, $annee) {
            CongeAnnuelSolde::firstOrCreate(
                ['agent_id' => $agentId, 'annee' => $annee],
                ['jours_alloues' => 30, 'jours_utilises' => 0]
            );

            
            CongeAnnuelSolde::where('agent_id', $agentId)
                ->where('annee', '<', $annee)
                ->where('jours_utilises', 0)
                ->update([
                    'forclos' => true,
                    'jours_utilises' => DB::raw('jours_alloues'),
                ]);

            CongeAnnuelSolde::where('agent_id', $agentId)
                ->where('annee', $annee)
                ->increment('jours_utilises', $jours);
        });
    }
}