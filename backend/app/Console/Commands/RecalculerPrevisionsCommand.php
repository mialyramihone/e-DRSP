<?php

namespace App\Console\Commands;

use App\Models\Agent;
use App\Models\AlerteRetraite;
use App\Services\Retraite\PrevisionService;
use Illuminate\Console\Command;

class RecalculerPrevisionsCommand extends Command
{
    protected $signature = 'retraite:recalculer {--initial : Premier remplissage}';
    protected $description = 'Recalcule les prévisions de retraite de tous les agents';

    public function handle(PrevisionService $service): int
    {
        $cause = $this->option('initial') ? 'initialisation' : 'scheduler';
        $ok = 0; $ko = 0;

        Agent::query()->chunkById(200, function ($agents) use ($service, $cause, &$ok, &$ko) {
            foreach ($agents as $agent) {
                try {
                    $service->calculerPour($agent, $cause);
                    $ok++;
                } catch (\Throwable $e) {
                    $ko++;
                    $this->error("Agent #{$agent->id} : {$e->getMessage()}");
                }
            }
        });

        $critiques = AlerteRetraite::where('severite', 'critique')->whereNull('lue_le')->count();
        $this->info("{$ok} prévisions calculées, {$ko} erreurs. Alertes critiques non lues : {$critiques}");

        return $ko > 0 ? self::FAILURE : self::SUCCESS;
    }
}