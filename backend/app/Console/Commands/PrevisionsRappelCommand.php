<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class PrevisionsRappelCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:previsions-rappel-command';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Command description';

    /**
     * Execute the console command.
     */
    public function handle(PrevisionService $service, AlerteService $alertes): void
    {
        Agent::chunkById(200, function ($agents) use ($service) {
            foreach ($agents as $a) $service->calculerPour($a, 'scheduler');
        });
        $critiques = AlerteRetraite::where('severite','critique')->whereNull('lue_le')->with('agent')->get();
        $this->info("Prévisions recalculées. Alertes critiques : {$critiques->count()}");
    }
}
