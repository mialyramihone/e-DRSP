<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class MouvementPersonnel extends Model
{
    protected $table = 'mouvements_personnel';

    protected $fillable = [
        'agent_id', 'type',
        'ancien_region', 'ancien_district', 'ancien_commune',
        'ancien_nom_formation_sanitaire', 'ancien_type_formation_sanitaire',
        'ancien_service', 'ancien_fonction',
        'nouveau_region', 'nouveau_district', 'nouveau_commune',
        'nouveau_nom_formation_sanitaire', 'nouveau_type_formation_sanitaire',
        'nouveau_service', 'nouveau_fonction',
        'is_geographique',
        'corps_snapshot', 'classe_snapshot', 'echelon_snapshot', 'matricule_snapshot',
        'numero_decision', 'date_decision', 'base_juridique',
        'motif', 'motif_detail',
        'voeu_agent_pris_en_compte', 'rapprochement_epoux',
        'credit_disponible', 'tient_compte_vacances_scolaires',
        'indemnite_transport', 'indemnite_demenagement', 'indemnite_eloignement',
        'date_notification', 'date_limite_prise_fonction', 'date_prise_fonction_effective',
        'statut', 'observations', 'cree_par', 'valide_par',
    ];

    protected $casts = [
        'is_geographique' => 'boolean',
        'voeu_agent_pris_en_compte' => 'boolean',
        'rapprochement_epoux' => 'boolean',
        'credit_disponible' => 'boolean',
        'tient_compte_vacances_scolaires' => 'boolean',
        'date_decision' => 'date',
        'date_notification' => 'date',
        'date_limite_prise_fonction' => 'date',
        'date_prise_fonction_effective' => 'date',
    ];

    public function agent()
    {
        return $this->belongsTo(Agent::class);
    }

    protected static function booted()
    {
        static::saving(function (MouvementPersonnel $mvt) {
            if (!$mvt->exists) {
                $agent = $mvt->agent ?? Agent::find($mvt->agent_id);

                if ($agent) {
                    $mvt->ancien_region ??= $agent->region;
                    $mvt->ancien_district ??= $agent->district;
                    $mvt->ancien_commune ??= $agent->commune;
                    $mvt->ancien_nom_formation_sanitaire ??= $agent->nom_formation_sanitaire;
                    $mvt->ancien_type_formation_sanitaire ??= $agent->type_formation_sanitaire;
                    $mvt->ancien_service ??= $agent->service;
                    $mvt->ancien_fonction ??= $agent->fonction;

                    $mvt->corps_snapshot ??= $agent->corps;
                    $mvt->classe_snapshot ??= $agent->classe;
                    $mvt->echelon_snapshot ??= $agent->echelon;
                    $mvt->matricule_snapshot ??= $agent->matricule;
                }
            }

            if ($mvt->date_notification) {
                $mvt->date_limite_prise_fonction = Carbon::parse($mvt->date_notification)->addDays(15);
            }

            if ($mvt->type === 'mutation' && !$mvt->ancien_region && !$mvt->ancien_service) {
                throw new \InvalidArgumentException(
                    "Une mutation suppose un changement d'affectation : le poste d'origine est obligatoire (Art. 3)."
                );
            }

            $mvt->is_geographique = $mvt->ancien_region
                && (
                    $mvt->ancien_region !== $mvt->nouveau_region
                    || $mvt->ancien_district !== $mvt->nouveau_district
                );
        });
    }

    public static function detecterAbsencesIrregulieres(): int
    {
        return static::where('statut', 'notifiee')
            ->whereNull('date_prise_fonction_effective')
            ->whereDate('date_limite_prise_fonction', '<', now())
            ->update(['statut' => 'absence_irreguliere']);
    }
    public static function agentsARoterObligatoirement()
    {
        return Agent::whereNotNull('date_effet')
            ->whereDate('date_effet', '<=', now()->subYears(5))
            ->get();
    }
}