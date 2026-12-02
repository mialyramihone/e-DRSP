<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Notifications\AppNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Laravel\Sanctum\PersonalAccessToken;

class AccountController extends Controller
{
    private const DEFAULT_PREFS = [
        'notifications' => ['inApp' => true, 'email' => false],
    ];

    public function preferences(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->prefsFor($request->user())]);
    }

    public function updatePreferences(Request $request): JsonResponse
    {
        $data = $request->validate([
            'notifications' => ['sometimes', 'array'],
            'notifications.inApp' => ['sometimes', 'boolean'],
            'notifications.email' => ['sometimes', 'boolean'],
        ]);

        $user = $request->user();
        $prefs = $this->prefsFor($user);
        $prefs['notifications'] = array_merge($prefs['notifications'], $data['notifications'] ?? []);

        $user->preferences = $prefs;
        $user->save();

        return response()->json([
            'data' => $prefs,
            'message' => 'Préférences enregistrées.',
        ]);
    }

    public function updatePassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'confirmed', Password::min(8)],
        ]);

        $user = $request->user();

        if (!Hash::check($data['current_password'], $user->password)) {
            return response()->json([
                'message' => 'Le mot de passe actuel est incorrect.',
                'errors' => ['current_password' => ['Le mot de passe actuel est incorrect.']],
            ], 422);
        }

        $user->password = Hash::make($data['password']);
        $user->save();

        // Déconnecte les autres appareils
        $current = $user->currentAccessToken();
        $others = $user->tokens();
        if ($current instanceof PersonalAccessToken) {
            $others->where('id', '!=', $current->id);
        }
        $others->delete();

        return response()->json(['message' => 'Mot de passe modifié avec succès.']);
    }

    public function sessions(Request $request): JsonResponse
    {
        $user = $request->user();
        $current = $user->currentAccessToken();
        $currentId = $current instanceof PersonalAccessToken ? $current->id : null;

        $sessions = $user->tokens()
            ->orderByDesc('last_used_at')
            ->get()
            ->map(fn ($t) => [
                'id' => $t->id,
                'name' => $t->name,
                'lastUsedAt' => $t->last_used_at?->toIso8601String(),
                'createdAt' => $t->created_at?->toIso8601String(),
                'current' => $t->id === $currentId,
            ])
            ->values();

        return response()->json(['data' => $sessions]);
    }

    public function revokeSession(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $current = $user->currentAccessToken();

        if ($current instanceof PersonalAccessToken && $current->id === $id) {
            return response()->json([
                'message' => 'Utilisez « Déconnexion » pour fermer la session en cours.',
            ], 422);
        }

        $user->tokens()->whereKey($id)->firstOrFail()->delete();

        return response()->json(['message' => 'Session révoquée.']);
    }

    public function revokeOtherSessions(Request $request): JsonResponse
    {
        $user = $request->user();
        $current = $user->currentAccessToken();

        $query = $user->tokens();
        if ($current instanceof PersonalAccessToken) {
            $query->where('id', '!=', $current->id);
        }
        $query->delete();

        return response()->json(['message' => 'Les autres sessions ont été révoquées.']);
    }

    public function testNotification(Request $request): JsonResponse
    {
        $request->user()->notify(new AppNotification(
            'Notification de test',
            'Vos préférences de notification fonctionnent correctement.',
            'systeme',
            '/notifications'
        ));

        return response()->json(['message' => 'Notification de test envoyée.']);
    }

    private function prefsFor(User $user): array
    {
        $saved = $user->preferences ?? [];

        return [
            'notifications' => array_merge(
                self::DEFAULT_PREFS['notifications'],
                $saved['notifications'] ?? []
            ),
        ];
    }
}