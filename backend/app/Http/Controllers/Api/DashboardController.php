<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class DashboardController extends Controller
{
    private const SEUIL_MOIS = 12;

    private const MOTIF_RETRAITE = '%retrait%';

    private const STATUTS_CONGE_ACCORDE = ['valide', 'validé', 'approuve', 'approuvé', 'accorde', 'accordé', 'autorise', 'autorisé'];

    private const T_HISTORIQUE = 'historique_actions';

    public function index()
    {
        return response()->json([
            'kpis'            => $this->kpis(),
            'par_departement' => $this->repartition('service'),
            'par_poste'       => $this->repartition('fonction'),
            'par_age'         => $this->parAge(),
            'proche_retraite' => $this->procheRetraite(),
            'seuil_mois'      => self::SEUIL_MOIS,
            'evolution'       => $this->evolution(),
            'historique'      => $this->historique(),
        ]);
    }


    private function agents()
    {
        return DB::table('agents')->whereNull('agents.deleted_at');
    }

    private function agentsEnService()
    {
        return $this->agents()->where(function ($q) {
            $q->whereNull('agents.statut_administratif')
              ->orWhere('agents.statut_administratif', 'not ilike', self::MOTIF_RETRAITE);
        });
    }

    private function idsEnConge(): array
    {
        $today = Carbon::today()->toDateString();

        return DB::table('demandes_conges')
            ->whereNull('deleted_at')
            ->whereRaw('LOWER(statut) IN (' . implode(',', array_fill(0, count(self::STATUTS_CONGE_ACCORDE), '?')) . ')', self::STATUTS_CONGE_ACCORDE)
            ->where('date_debut', '<=', $today)
            ->where('date_fin', '>=', $today)
            ->pluck('agent_id')
            ->unique()
            ->values()
            ->all();
    }


    private function kpis(): array
    {
        $total     = $this->agents()->count();
        $enService = $this->agentsEnService()->count();
        $enConge   = $this->agentsEnService()->whereIn('agents.id', $this->idsEnConge())->count();

        return [
            'total'       => $total,
            'actifs'      => max($enService - $enConge, 0),
            'en_conge'    => $enConge,
            'retraites'   => $total - $enService,
            'predictions' => Schema::hasTable('previsions_retraite')
                ? DB::table('previsions_retraite')->count()
                : 0,
        ];
    }

    private function repartition(string $col): array
    {
        return $this->agentsEnService()
            ->selectRaw("COALESCE(NULLIF(TRIM(agents.$col), ''), 'Non renseigné') as name, COUNT(*) as value")
            ->groupBy('name')
            ->orderByDesc('value')
            ->limit(9)
            ->get()
            ->map(fn ($r) => ['name' => $r->name, 'value' => (int) $r->value])
            ->values()
            ->all();
    }

    private function parAge(): array
    {
        $t = ['< 30 ans' => 0, '30-39 ans' => 0, '40-49 ans' => 0, '50-54 ans' => 0, '55+ ans' => 0];

        $this->agentsEnService()
            ->whereNotNull('agents.date_naissance')
            ->pluck('agents.date_naissance')
            ->each(function ($d) use (&$t) {
                try {
                    $age = Carbon::parse($d)->age;
                } catch (\Throwable $e) {
                    return;
                }
                $k = match (true) {
                    $age < 30 => '< 30 ans',
                    $age < 40 => '30-39 ans',
                    $age < 50 => '40-49 ans',
                    $age < 55 => '50-54 ans',
                    default   => '55+ ans',
                };
                $t[$k]++;
            });

        if (array_sum($t) === 0) {
            return [];
        }

        return collect($t)->map(fn ($v, $k) => ['name' => $k, 'value' => $v])->values()->all();
    }

    private function procheRetraite(): array
    {
        if (! Schema::hasTable('previsions_retraite')) {
            return [];
        }

        $now    = Carbon::now();
        $limite = $now->copy()->addMonths(self::SEUIL_MOIS)->toDateString();

        return DB::table('previsions_retraite as p')
            ->join('agents as a', 'a.id', '=', 'p.agent_id')
            ->whereNull('a.deleted_at')
            ->where(function ($q) {
                $q->whereNull('a.statut_administratif')
                  ->orWhere('a.statut_administratif', 'not ilike', self::MOTIF_RETRAITE);
            })
            ->whereNotNull('p.date_previsionnelle')
            ->where('p.date_previsionnelle', '<=', $limite)
            ->orderBy('p.date_previsionnelle')
            ->limit(100)
            ->get([
                'a.id', 'a.nom', 'a.prenom', 'a.service', 'a.fonction', 'a.date_naissance',
                'p.date_previsionnelle', 'p.score_fiabilite', 'p.phase',
            ])
            ->map(function ($r) use ($now) {
                $depart = Carbon::parse($r->date_previsionnelle);
                $mois   = $now->lt($depart) ? (int) $now->diffInMonths($depart) : 0;
                $score  = (float) ($r->score_fiabilite ?? 0);
                if ($score <= 1) {
                    $score *= 100; 
                }

                return [
                    'id'          => $r->id,
                    'nom'         => trim(($r->nom ?? '') . ' ' . ($r->prenom ?? '')),
                    'service'     => $r->service ?: '—',
                    'poste'       => $r->fonction ?: '—',
                    'age'         => $r->date_naissance ? Carbon::parse($r->date_naissance)->age : null,
                    'date_depart' => $depart->toIso8601String(),
                    'fiabilite'   => (int) round($score),
                    'mois'        => $mois,
                    'phase'       => $r->phase,
                ];
            })
            ->values()
            ->all();
    }

    private function evolution(): array
    {
        $annee  = Carbon::now()->year;
        $moisN  = Carbon::now()->month;
        $labels = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

        $recrut  = $this->compterParMois('agents', 'date_entree_administration', $annee, true);
        $departs = Schema::hasTable('previsions_retraite')
            ? $this->compterParMois('previsions_retraite', 'date_previsionnelle', $annee)
            : [];
        $conges  = $this->compterParMois('demandes_conges', 'date_debut', $annee, true);

        $out = [];
        for ($m = 1; $m <= $moisN; $m++) {
            $out[] = [
                'mois'         => $labels[$m - 1],
                'recrutements' => $recrut[$m] ?? 0,
                'departs'      => $departs[$m] ?? 0,
                'conges'       => $conges[$m] ?? 0,
            ];
        }

        return $out;
    }

    private function compterParMois(string $table, string $col, int $annee, bool $softDeletes = false): array
    {
        $q = DB::table($table)->whereNotNull($col)->whereYear($col, $annee);
        if ($softDeletes) {
            $q->whereNull('deleted_at');
        }

        return $q->selectRaw("EXTRACT(MONTH FROM $col)::int as m, COUNT(*) as c")
            ->groupBy('m')
            ->pluck('c', 'm')
            ->map(fn ($v) => (int) $v)
            ->all();
    }

    private function historique(): array
    {
        if (! Schema::hasTable(self::T_HISTORIQUE)) {
            return [];
        }

        return DB::table(self::T_HISTORIQUE . ' as h')
            ->leftJoin('users as u', 'u.id', '=', 'h.user_id')
            ->orderByDesc('h.created_at')
            ->limit(30)
            ->get(['h.id', 'h.action', 'u.name as user_nom', 'h.role', 'h.cible', 'h.type', 'h.created_at'])
            ->map(fn ($r) => [
                'id'         => $r->id,
                'action'     => $r->action,
                'user_nom'   => $r->user_nom ?? 'Système',
                'role'       => $r->role,
                'cible'      => $r->cible,
                'type'       => $r->type ?? 'info',
                'created_at' => Carbon::parse($r->created_at)->toIso8601String(),
            ])
            ->values()
            ->all();
    }
}