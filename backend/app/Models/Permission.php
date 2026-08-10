<?php


namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Permission extends Model
{
    protected $table = 'role_permissions';

    protected $fillable = [
        'role',
        'matrix',
    ];

    protected $casts = [
        'matrix' => 'array',
    ];

    public const ROLES = [
        'super_admin',
        'admin',
        'directeur',
        'chef_rh',
        'responsable_RH',
        'consultation',
    ];

    public const MODULES = [
        'personnel',
        'affectation',
        'mutation',
        'integration',
        'titularisation',
        'avancement',
        'conges',
        'ordre_national',
        'pension',
        'rapports',
    ];

    public const ACTIONS = [
        'voir',
        'creer',
        'modifier',
        'supprimer',
        'valider',
    ];
}