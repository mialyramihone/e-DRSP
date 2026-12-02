<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class JournalAction extends Model
{
    protected $guarded = [];

    public static function log(string $action, ?string $cible = null, string $type = 'success'): void
    {
        $u = auth()->user();
        if (!$u) return;

        static::create([
            'user_id' => $u->id,
            'user_nom' => $u->name,
            'role'    => $u->role ?? null,
            'action'  => $action,
            'cible'   => $cible,
            'type'    => $type,
        ]);
    }
}