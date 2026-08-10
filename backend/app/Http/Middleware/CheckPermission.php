<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use App\Models\Permission;

class CheckPermission
{
    public function handle(Request $request, Closure $next, string $module, string $action): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'Non authentifié.'], 401);
        }

        if (in_array($user->role, ['super_admin', 'admin'], true)) {
            return $next($request);
        }

        $matrix = Permission::where('role', $user->role)->value('matrix') ?? [];
        $allowed = $matrix[$module][$action] ?? false;

        if (!$allowed) {
            return response()->json([
                'message' => "Vous n'avez pas la permission de '{$action}' sur le module '{$module}'."
            ], 403);
        }

        return $next($request);
    }
}