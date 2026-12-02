<?php

namespace App\Console\Commands;

use App\Models\Agent;
use App\Models\DossierAvancement;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class AvancerEchelons extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'avancement:echelons {--dry-run : Affiche ce qui serait appliqué sans rien modifier}';
    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = "Avancement automatique d'échelon tous les 2 ans d'ancienneté ";
    /**
     * Execute the console command.
     */
     public function handle(): int
    {
        $dry = $this->option('dry-run');
        $aujourdhui = Carbon::today();
        $total = 0;
 
        $agents = Agent::whereNotNull('date_dernier_avancement_echelon')->get();
 
        foreach ($agents as $agent) {
            $max = DossierAvancement::MAX_ECHELONS[$agent->classe_actuelle] ?? 3;
            $echelon = (int) $agent->echelon_actuel;
            $date = Carbon::parse($agent->date_dernier_avancement_echelon);
            $etapes = [];
 
            while ($echelon < $max && $date->copy()->addYears(2)->lte($aujourdhui)) {
                $date = $date->copy()->addYears(2);
                $echelon++;
                $etapes[] = ['echelon' => $echelon, 'date' => $date->copy()];
            }
 
            if (! $etapes) {
                continue;
            }
 
            $total += count($etapes);
            $this->line("{$agent->nom} {$agent->prenom} : échelon {$agent->echelon_actuel} → {$echelon} (effet {$date->toDateString()})");
 
            if ($dry) {
                continue;
            }
 
            DB::transaction(function () use ($agent, $etapes, $echelon, $date, $max) {
                foreach ($etapes as $e) {
                    DossierAvancement::create([
                        'agent_id' => $agent->id,
                        'type_dossier' => 'echelon',
                        'statut' => 'Appliqué',
                        'automatique' => true,
                        'date_effet' => $e['date']->toDateString(),
                        'observations' => 'Avancement automatique (art. 47)',
                        'pieces' => [],
                        'details' => ['nouvelEchelon' => $e['echelon']],
                    ]);
                }
 
                $agent->forceFill([
                    'echelon_actuel' => $echelon,
                    'date_dernier_avancement_echelon' => $date->toDateString(),
                    'date_anciennete_echelon' => $echelon === $max
                        ? $date->toDateString()
                        : $agent->date_anciennete_echelon,
                ])->save();
            });
        }
 
        $this->info($dry ? "{$total} avancement(s) à appliquer (simulation)." : "{$total} avancement(s) appliqué(s).");
 
        return self::SUCCESS;
    }
}