<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RolePermission extends Model
{
    protected $fillable = ['role', 'matrix'];

    protected $casts = [
        'matrix' => 'array',
    ];
}