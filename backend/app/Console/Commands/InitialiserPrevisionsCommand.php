<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Agent;
use App\Services\Retraite\PrevisionService;

class InitialiserPrevisionsCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
      protected $signature = 'retraite:initialiser-previsions';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description =  'Initialiser les prévisions de retraite pour tous les agents';

    /**
     * Execute the console command.
     */
     public function handle(PrevisionService $service): int
    {
        $this->info('Initialisation des prévisions de retraite...');

        $total = 0;

        Agent::with('dossierRetraite')->chunkById(200, function ($agents) use ($service, &$total) {

            foreach ($agents as $agent) {
                try {
                    $service->calculerPour($agent, 'initialisation');
                    $total++;
                } catch (\Throwable $e) {
                    $this->error(
                        "Erreur pour l'agent ID {$agent->id} : {$e->getMessage()}"
                    );
                }
            }

            $this->info("Agents traités : {$total}");
        });

        $this->newLine();
        $this->info("Initialisation terminée. Total traité : {$total}");

        return self::SUCCESS;
    }
}