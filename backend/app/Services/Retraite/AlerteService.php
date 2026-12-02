<?php
namespace App\Services\Retraite;

use App\Models\AlerteRetraite;

class AlerteService
{
    public function synchroniser($agent, $prev): void
    {
        $actives = [];

        if (in_array($prev->phase, ['rappel', 'atteinte'], true)) {
            $cle = 'limite:' . $prev->phase;
            $actives[] = $cle;
            AlerteRetraite::updateOrCreate(
                ['agent_id' => $agent->id, 'type' => 'rappel_limite', 'cle' => $cle],
                [
                    'severite' => $prev->phase === 'atteinte' ? 'critique' : 'warning',
                    'message'  => $prev->phase === 'atteinte'
                        ? "Limite d'âge atteinte — dossier de retraite à engager."
                        : "Départ prévu dans {$prev->jours_restants} jours — préparer le dossier.",
                ]
            );
        }

        foreach ($prev->anomalies ?? [] as $a) {
            $cle = 'anomalie:' . $a['code'] . ':' . ($a['champ'] ?? '');
            $actives[] = $cle;
            AlerteRetraite::updateOrCreate(
                ['agent_id' => $agent->id, 'type' => 'donnees_incoherentes', 'cle' => $cle],
                ['severite' => $a['severite'], 'message' => $a['message'], 'meta' => ['champ' => $a['champ'] ?? null]]
            );
        }

        AlerteRetraite::where('agent_id', $agent->id)
            ->whereNull('lue_le')
            ->whereNotIn('cle', $actives ?: [''])
            ->delete();
    }

    public function purger($agent): void
    {
        AlerteRetraite::where('agent_id', $agent->id)->whereNull('lue_le')->delete();
    }
}