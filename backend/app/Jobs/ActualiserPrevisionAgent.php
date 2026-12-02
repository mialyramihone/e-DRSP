<?php
namespace App\Jobs;

use App\Models\Agent;
use App\Services\Retraite\PrevisionService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;

class ActualiserPrevisionAgent implements ShouldQueue
{
    use Queueable;

    public function __construct(public int $agentId, public string $cause = 'agent_modifie') {}

    public function handle(PrevisionService $service): void
    {
        $agent = Agent::find($this->agentId);
        if ($agent) $service->calculerPour($agent, $this->cause);
    }
}