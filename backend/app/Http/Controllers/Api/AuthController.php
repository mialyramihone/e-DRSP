<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    // Format attendu : Majuscule au début + lettres + underscore + au moins 2 chiffres (ex: Nykanto_22)
    private const PASSWORD_REGEX = '/^[A-Z][a-zA-Z]*_[0-9]{2,}$/';
    private const PASSWORD_HINT = 'Le mot de passe doit commencer par une majuscule, contenir un underscore (_) et se terminer par au moins 2 chiffres. Ex: Nykanto_22';

    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => [
                'required',
                'confirmed',
                Password::min(8),
                'regex:' . self::PASSWORD_REGEX,
            ],
            'role_demande' => 'required|in:directeur,chef_rh,responsable_RH',
        ], [
            'password.regex' => self::PASSWORD_HINT,
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role_demande' => $data['role_demande'],
            'statut' => 'pending',
            'role' => null,
        ]);

        return response()->json([
            'message' => 'Compte créé. En attente de validation par le Super Administrateur.',
            'user' => $user,
        ], 201);
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $credentials['email'])->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            return response()->json(['message' => 'Identifiants invalides.'], 401);
        }

        if ($user->statut === 'pending') {
            return response()->json(['message' => 'Votre compte est en attente de validation.'], 403);
        }

        if ($user->statut === 'rejected') {
            return response()->json(['message' => 'Votre demande de compte a été refusée.'], 403);
        }

        if ($user->statut === 'suspendu') {
            return response()->json(['message' => 'Votre compte a été suspendu.'], 403);
        }

        $token = $user->createToken('edrsp-token')->plainTextToken;

        return response()->json([
            'user' => $user->load('agent'),
            'token' => $token,
        ]);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'password' => [
                'nullable',
                'confirmed',
                Password::min(8),
                'regex:' . self::PASSWORD_REGEX,
            ],
            'current_password' => 'required_with:password',
        ], [
            'password.regex' => self::PASSWORD_HINT,
        ]);

        if (!empty($data['password'])) {
            if (!Hash::check($data['current_password'], $user->password)) {
                return response()->json(['message' => 'Mot de passe actuel incorrect.'], 422);
            }
            $user->password = Hash::make($data['password']);
        }

        $user->name = $data['name'];
        $user->save();

        return response()->json(['message' => 'Profil mis à jour.', 'user' => $user->load('agent')]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Déconnecté.']);
    }

    public function me(Request $request)
    {
        return response()->json($request->user()->load('agent'));
    }
}