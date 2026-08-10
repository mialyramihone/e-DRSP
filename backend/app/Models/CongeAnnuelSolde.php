<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CongeAnnuelSolde extends Model
{
    protected $fillable = ['agent_id', 'annee', 'jours_alloues', 'jours_utilises', 'forclos'];

    protected $casts = [
        'jours_alloues' => 'float',
        'jours_utilises' => 'float',
        'forclos' => 'boolean',
    ];

    public function agent()
    {
        return $this->belongsTo(Agent::class);
    }
}