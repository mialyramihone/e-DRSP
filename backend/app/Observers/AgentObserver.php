public function updated(Agent $agent): void
{
    ActualiserPrevisionAgent::dispatch($agent->id, 'agent_modifie');
}