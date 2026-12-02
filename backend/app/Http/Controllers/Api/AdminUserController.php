<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class AdminUserController extends Controller
{
    private const PASSWORD_REGEX = '/^[A-Z][a-zA-Z]*_[0-9]{2,}$/';
    private const PASSWORD_HINT = 'Le mot de passe doit commencer par une majuscule, suivi de lettres, un underscore puis au moins 2 chiffres (ex: Motdepasse_12).';

    private const ROLES_AUTORISES = ['admin', 'directeur', 'chef_rh', 'responsable_RH', 'consultation'];

    public function pending()
    {
        return User::where('statut', 'pending')->latest()->get();
    }

    public function approve(Request $request, User $user)
    {
        if ($user->statut !== 'pending') {
            return response()->json(['message' => "Ce compte n'est plus en attente."], 422);
        }

        $user->update([
            'role' => $user->role_demande,
            'statut' => 'active',
            'valide_par' => $request->user()->id,
            'valide_le' => now(),
        ]);

        return response()->json(['message' => 'Compte validé.', 'user' => $user]);
    }

    public function reject(User $user)
    {
        $user->update(['statut' => 'rejected']);
        return response()->json(['message' => 'Compte refusé.']);
    }

    public function createAdmin(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => ['required', Password::min(8), 'regex:' . self::PASSWORD_REGEX],
        ], ['password.regex' => self::PASSWORD_HINT]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => 'admin',
            'statut' => 'active',
            'cree_par' => $request->user()->id,
            'valide_par' => $request->user()->id,
            'valide_le' => now(),
        ]);

        return response()->json(['message' => 'Compte Admin créé.', 'user' => $user], 201);
    }

    public function createConsultation(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => ['required', Password::min(8), 'regex:' . self::PASSWORD_REGEX],
            'personnel_id' => 'nullable|exists:agents,id',
        ], ['password.regex' => self::PASSWORD_HINT]);

        if (!empty($data['personnel_id'])) {
            $dejaLie = User::where('personnel_id', $data['personnel_id'])->exists();
            if ($dejaLie) {
                return response()->json(['message' => 'Cette fiche agent est déjà liée à un compte.'], 422);
            }
        }

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => 'consultation',
            'personnel_id' => $data['personnel_id'] ?? null,
            'statut' => 'active',
            'cree_par' => $request->user()->id,
            'valide_par' => $request->user()->id,
            'valide_le' => now(),
        ]);

        return response()->json(['message' => 'Compte Consultation créé.', 'user' => $user], 201);
    }

    public function createUser(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => ['required', Password::min(8), 'regex:' . self::PASSWORD_REGEX],
            'role' => 'required|in:' . implode(',', self::ROLES_AUTORISES),
            'personnel_id' => 'nullable|exists:agents,id',
        ], ['password.regex' => self::PASSWORD_HINT]);

        if (!empty($data['personnel_id'])) {
            $dejaLie = User::where('personnel_id', $data['personnel_id'])->exists();
            if ($dejaLie) {
                return response()->json(['message' => 'Cette fiche agent est déjà liée à un compte.'], 422);
            }
        }

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => $data['role'],
            'personnel_id' => $data['personnel_id'] ?? null,
            'statut' => 'active',
            'cree_par' => $request->user()->id,
            'valide_par' => $request->user()->id,
            'valide_le' => now(),
        ]);

        return response()->json(['message' => 'Compte créé.', 'user' => $user], 201);
    }

    public function updateRole(Request $request, User $user)
    {
        $data = $request->validate([
            'role' => 'required|in:' . implode(',', self::ROLES_AUTORISES),
        ]);

        if ($user->role === 'super_admin') {
            return response()->json(['message' => 'Impossible de modifier le Super Admin.'], 422);
        }

        if ($request->user()->role === 'admin' && $user->role === 'admin' && $user->id !== $request->user()->id) {
            return response()->json(['message' => 'Seul le Super Admin peut modifier un compte Admin.'], 403);
        }

        $user->update(['role' => $data['role']]);
        return response()->json(['message' => 'Rôle mis à jour.', 'user' => $user]);
    }

    public function linkPersonnel(Request $request, User $user)
    {
        $data = $request->validate(['personnel_id' => 'required|exists:agents,id']);

        $dejaLie = User::where('personnel_id', $data['personnel_id'])->where('id', '!=', $user->id)->exists();
        if ($dejaLie) {
            return response()->json(['message' => 'Cette fiche agent est déjà liée à un autre compte.'], 422);
        }

        $user->update(['personnel_id' => $data['personnel_id']]);
        return response()->json(['message' => 'Fiche agent liée.', 'user' => $user]);
    }

    public function index(Request $request)
    {
        $query = User::with('agent')->latest();

        if ($request->filled('statut')) $query->where('statut', $request->statut);
        if ($request->filled('role')) $query->where('role', $request->role);

        return $query->get();
    }

    public function suspend(User $user)
    {
        if ($user->role === 'super_admin') {
            return response()->json(['message' => 'Impossible de suspendre le Super Admin.'], 422);
        }
        $user->update(['statut' => 'suspendu']);
        return response()->json(['message' => 'Compte suspendu.']);
    }

    public function reactivate(User $user)
    {
        $user->update(['statut' => 'active']);
        return response()->json(['message' => 'Compte réactivé.']);
    }

    public function destroy(Request $request, User $user)
    {
        if ($user->role === 'super_admin') {
            return response()->json(['message' => 'Impossible de supprimer le Super Admin.'], 422);
        }
        if ($user->role === 'admin' && $request->user()->role !== 'super_admin') {
            return response()->json(['message' => 'Seul le Super Admin peut supprimer un compte Admin.'], 403);
        }
        $user->delete();
        return response()->json(['message' => 'Utilisateur supprimé.']);
    }
}