<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Agent;
use App\Models\DossierRetraite;
use App\Models\JournalAction;
use App\Models\PrevisionRetraite;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    private const COL_STATUT      = 'statut_administratif';   
    private const STATUTS_RETRAITE = ['Retraité', 'retraité', 'retraite'];
    private const COL_RECRUTEMENT = 'date_recrutement';       
    private const COL_SERVICE     = 'service';               
    private const COL_POSTE       = 'fonction';               

    private const TABLE_CONGES    = 'demandes_conge';         
    private const COL_CONGE_DEBUT = 'date_debut';
    private const COL_CONGE_FIN   = 'date_fin';
    private const STATUTS_CONGE_OK = ['Validé', 'Approuvé']; 

    private const COL_DEPART_DOSSIER = 'date_effet';          

    private const SEUIL_MOIS = 24;
    private const ROLES_HISTORIQUE = ['chef_saf', 'responsable_rh', 'chef_personnel', 'directeur'];
    private const MOIS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

    private function enService(): \Closure
    {
        return fn ($q) => $q->where(fn ($w) => $w->whereNull(self::COL_STATUT)
            ->orWhereNotIn(self::COL_STATUT, self::STATUTS_RETRAITE));
    }

    public function index()
    {
        $today = today();
        $annee = $today->year;
        $enService = $this->enService();

        $total     = Agent::count();
        $retraites = Agent::whereIn(self::COL_STATUT, self::STATUTS_RETRAITE)->count();

        $enConge = DB::table(self::TABLE_CONGES)
            ->whereIn('statut', self::STATUTS_CONGE_OK)
            ->whereDate(self::COL_CONGE_DEBUT, '<=', $today)
            ->whereDate(self::COL_CONGE_FIN, '>=', $today)
            ->whereIn('agent_id', Agent::query()->where($enService)->select('id'))
            ->distinct()->count('agent_id');

        $kpis = [
            'total'       => $total,
            'actifs'      => max(0, $total - $retraites - $enConge),
            'en_conge'    => $enConge,
            'retraites'   => $retraites,
            'predictions' => PrevisionRetraite::count(),
        ];

        $agents = Agent::query()->where($enService)
            ->get(['id', self::COL_SERVICE, self::COL_POSTE, 'date_naissance']);

        $parAge = $agents->map(function ($a) {
            if (!$a->date_naissance) return 'Non renseigné';
            return $this->tranche(Carbon::parse($a->date_naissance)->age);
        })->countBy();

        $ordre = ['< 30 ans', '30-39 ans', '40-49 ans', '50-59 ans', '60 ans et +', 'Non renseigné'];
        $parAge = collect($ordre)
            ->filter(fn ($t) => $parAge->has($t))
            ->map(fn ($t) => ['name' => $t, 'value' => $parAge[$t]])
            ->values();

        $proches = PrevisionRetraite::query()
            ->with('agent:id,nom,prenom,' . self::COL_SERVICE . ',' . self::COL_POSTE . ',date_naissance')
            ->whereNotNull('date_previsionnelle')
            ->whereDate('date_previsionnelle', '<=', $today->copy()->addMonths(self::SEUIL_MOIS))
            ->whereHas('agent', $enService)
            ->orderBy('date_previsionnelle')
            ->limit(100)
            ->get()
            ->map(fn ($p) => [
                'id'          => $p->agent_id,
                'nom'         => trim(($p->agent->nom ?? '') . ' ' . ($p->agent->prenom ?? '')),
                'service'     => $p->agent->{self::COL_SERVICE} ?: 'Non renseigné',
                'poste'       => $p->agent->{self::COL_POSTE} ?: 'Non renseigné',
                'age'         => $p->agent->date_naissance ? Carbon::parse($p->agent->date_naissance)->age : null,
                'date_depart' => $p->date_previsionnelle->toDateString(),
                'mois'        => (int) floor($today->diffInMonths($p->date_previsionnelle, false)),
                'phase'       => $p->phase,
                'scenario'    => $p->scenario_retenu,
                'fiabilite'   => $p->score_fiabilite,
            ])->values();

        $parMois = fn (Collection $dates) => $dates->filter()
            ->countBy(fn ($d) => Carbon::parse($d)->month);

        $recrut = $parMois(Agent::whereYear(self::COL_RECRUTEMENT, $annee)->pluck(self::COL_RECRUTEMENT));
        $departs = $parMois(DossierRetraite::where('statut', 'Admis')
            ->whereYear(self::COL_DEPART_DOSSIER, $annee)->pluck(self::COL_DEPART_DOSSIER));
        $conges = $parMois(DB::table(self::TABLE_CONGES)->whereIn('statut', self::STATUTS_CONGE_OK)
            ->whereYear(self::COL_CONGE_DEBUT, $annee)->pluck(self::COL_CONGE_DEBUT));

        $evolution = [];
        for ($m = 1; $m <= $today->month; $m++) {
            $evolution[] = [
                'mois'         => self::MOIS[$m - 1],
                'recrutements' => $recrut[$m] ?? 0,
                'departs'      => $departs[$m] ?? 0,
                'conges'       => $conges[$m] ?? 0,
            ];
        }

        $historique = JournalAction::whereIn('role', self::ROLES_HISTORIQUE)
            ->latest()->limit(20)
            ->get(['id', 'action', 'user_nom', 'role', 'cible', 'type', 'created_at']);

        return response()->json([
            'kpis'            => $kpis,
            'par_departement' => $this->repartition($agents->pluck(self::COL_SERVICE), 8),
            'par_poste'       => $this->repartition($agents->pluck(self::COL_POSTE), 6),
            'par_age'         => $parAge,
            'proche_retraite' => $proches,
            'seuil_mois'      => self::SEUIL_MOIS,
            'evolution'       => $evolution,
            'historique'      => $historique,
        ]);
    }

    private function repartition(Collection $valeurs, int $top): array
    {
        $comptes = $valeurs->map(fn ($v) => trim((string) $v) ?: 'Non renseigné')
            ->countBy()->sortDesc();

        $liste = $comptes->take($top);
        $reste = $comptes->skip($top)->sum();

        $out = $liste->map(fn ($v, $k) => ['name' => $k, 'value' => $v])->values()->all();
        if ($reste > 0) $out[] = ['name' => 'Autres', 'value' => $reste];

        return $out;
    }

    private function tranche(int $age): string
    {
        return match (true) {
            $age < 30 => '< 30 ans',
            $age < 40 => '30-39 ans',
            $age < 50 => '40-49 ans',
            $age < 60 => '50-59 ans',
            default   => '60 ans et +',
        };
    }
}