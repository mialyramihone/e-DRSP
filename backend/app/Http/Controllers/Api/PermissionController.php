<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RolePermission;
use Illuminate\Http\Request;

class PermissionController extends Controller
{
    private const ROLE_PERMISSIONS = [
        'super_admin'    => ['*'],
        'admin'          => ['users.view', 'users.approve', 'users.suspend', 'agents.manage'],
        'directeur'      => ['conges.valider', 'autorisations.valider', 'agents.view'],
        'chef_rh'        => ['agents.manage', 'mouvements.manage', 'conges.view'],
        'responsable_RH' => ['agents.manage', 'conges.manage'],
        'consultation'   => ['agents.view', 'conges.view'],
    ];

    public function mine(Request $request)
    {
        $user = $request->user();

        if (in_array($user->role, ['super_admin', 'admin'], true)) {
            return response()->json([
                'full_access' => true,
                'matrix' => [],
            ]);
        }

        $permission = RolePermission::where('role', $user->role)->first();

        return response()->json([
            'full_access' => false,
            'matrix' => $permission->matrix ?? [],
        ]);
    }

    public function getRolePermissions(string $role)
    {
        $permission = RolePermission::where('role', $role)->first();

        return response()->json($permission->matrix ?? []);
    }

    public function updateRolePermissions(Request $request, string $role)
    {
        $validated = $request->validate([
            'matrix' => 'required|array',
        ]);

        RolePermission::updateOrCreate(
            ['role' => $role],
            ['matrix' => $validated['matrix']]
        );

        return response()->json(['message' => 'Droits mis à jour.']);
    }
}