<?php

use App\Http\Controllers\Api\AgentController;
use App\Http\Controllers\Api\MouvementPersonnelController;
use App\Http\Controllers\Api\CongeController;
use App\Http\Controllers\Api\AutorisationAbsenceController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AdminUserController;
use App\Http\Controllers\Api\PermissionController;
use App\Http\Controllers\Api\OrdreNationalController;
use App\Http\Controllers\Api\PensionController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\AccountController;
use App\Http\Controllers\IntegrationCandidatController;
use App\Http\Controllers\StagiaireController;
use App\Http\Controllers\DecisionTitularisationController;
use App\Http\Controllers\AvancementController;
use App\Http\Controllers\Retraite\PrevisionController;
use App\Http\Controllers\Retraite\DossierRetraiteController;
use App\Http\Controllers\Api\DashboardController;

use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/me', [AuthController::class, 'updateProfile']);
    Route::get('/permissions/mine', [PermissionController::class, 'mine']);
    Route::put('/me/password', [AccountController::class, 'updatePassword']);
    Route::get('/me/preferences', [AccountController::class, 'preferences']);
    Route::put('/me/preferences', [AccountController::class, 'updatePreferences']);
    Route::post('/me/notifications/test', [AccountController::class, 'testNotification']);
    Route::get('/me/sessions', [AccountController::class, 'sessions']);
    Route::delete('/me/sessions', [AccountController::class, 'revokeOtherSessions']);
    Route::delete('/me/sessions/{id}', [AccountController::class, 'revokeSession']);
    Route::get('/dashboard', [DashboardController::class, 'index']);

    Route::prefix('admin')->group(function () {
        Route::middleware('role:super_admin')->group(function () {
            Route::get('/users/pending', [AdminUserController::class, 'pending']);
            Route::post('/users/{user}/approve', [AdminUserController::class, 'approve']);
            Route::post('/users/{user}/reject', [AdminUserController::class, 'reject']);
            Route::post('/users/create-admin', [AdminUserController::class, 'createAdmin']);

            Route::get('/permissions/{role}', [PermissionController::class, 'getRolePermissions']);
            Route::post('/permissions/{role}', [PermissionController::class, 'updateRolePermissions']);
        });

        Route::middleware('role:super_admin,admin')->group(function () {
            Route::get('/users', [AdminUserController::class, 'index']);
            Route::post('/users/create', [AdminUserController::class, 'createUser']);
            Route::post('/users/create-consultation', [AdminUserController::class, 'createConsultation']);
            Route::patch('/users/{user}', [AdminUserController::class, 'updateRole']);
            Route::post('/users/{user}/link-personnel', [AdminUserController::class, 'linkPersonnel']);
            Route::post('/users/{user}/suspend', [AdminUserController::class, 'suspend']);
            Route::post('/users/{user}/reactivate', [AdminUserController::class, 'reactivate']);
            Route::delete('/users/{user}', [AdminUserController::class, 'destroy']);
        });
    });

    Route::post('/agents/import', [AgentController::class, 'import']);
    Route::apiResource('agents', AgentController::class);

    Route::post('/autorisations-absence', [AutorisationAbsenceController::class, 'store']);
    Route::get('/autorisations-absence', [AutorisationAbsenceController::class, 'index']);
    Route::patch('/autorisations-absence/{autorisation}/valider', [AutorisationAbsenceController::class, 'validerDirecteur']);
    Route::patch('/autorisations-absence/{autorisation}/autoriser', [AutorisationAbsenceController::class, 'autoriser']);

    Route::get('/mouvements-personnel/rotation-obligatoire', [MouvementPersonnelController::class, 'rotationObligatoire']);
    Route::apiResource('mouvements-personnel', MouvementPersonnelController::class)
        ->parameters(['mouvements-personnel' => 'mouvementPersonnel']);

    Route::prefix('conges')->group(function () {
        Route::get('demandes', [CongeController::class, 'index']);
        Route::post('demandes', [CongeController::class, 'store']);
        Route::patch('demandes/{demande}', [CongeController::class, 'update']);
        Route::patch('demandes/{demande}/valider', [CongeController::class, 'validerDirecteur']);
        Route::get('soldes', [CongeController::class, 'soldes']);
        Route::get('solde/{agent}', [CongeController::class, 'solde']);
    });

    Route::prefix('ordre-national')->group(function () {
        Route::get('candidatures', [OrdreNationalController::class, 'candidatures']);
        Route::post('candidatures', [OrdreNationalController::class, 'store']);
        Route::patch('candidatures/{recompense}/decision', [OrdreNationalController::class, 'decider']);
        Route::get('distinctions', [OrdreNationalController::class, 'distinctions']);
    });

    Route::prefix('pension')->group(function () {
        Route::get('previsions', [PensionController::class, 'previsions']);
        Route::get('dossiers', [PensionController::class, 'dossiers']);
        Route::post('dossiers', [PensionController::class, 'store']);
        Route::patch('dossiers/{dossierPension}/admettre', [PensionController::class, 'admettre']);
    });

    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::patch('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    Route::patch('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::delete('/notifications/{id}', [NotificationController::class, 'destroy']);

    Route::prefix('integration')->group(function () {
        Route::get('candidats', [IntegrationCandidatController::class, 'index']);
        Route::post('candidats', [IntegrationCandidatController::class, 'store']);
        Route::patch('candidats/{id}', [IntegrationCandidatController::class, 'update']);
        Route::patch('candidats/{id}/valider', [IntegrationCandidatController::class, 'valider']);
        Route::patch('candidats/{id}/rejeter', [IntegrationCandidatController::class, 'rejeter']);
    });

    Route::prefix('titularisation')->group(function () {
        Route::get('stagiaires', [StagiaireController::class, 'index']);
        Route::post('stagiaires', [StagiaireController::class, 'store']);
        Route::get('decisions', [DecisionTitularisationController::class, 'index']);
        Route::post('decisions', [DecisionTitularisationController::class, 'store']);
    });

    Route::prefix('avancement')->group(function () {
        Route::get('classes', [AvancementController::class, 'classes']);
        Route::get('echelons', [AvancementController::class, 'echelons']);
        Route::patch('echelons/{id}/valider', [AvancementController::class, 'validerEchelon']);
        Route::get('notations', [AvancementController::class, 'notations']);
        Route::post('notations', [AvancementController::class, 'storeNotation']);
        Route::get('tableau-annuel', [AvancementController::class, 'tableauAnnuel']);
        Route::post('tableau-annuel', [AvancementController::class, 'storeInscription']);
        Route::patch('tableau-annuel/{id}/valider', [AvancementController::class, 'validerAvis']);
        Route::get('eligibilite-classe', [AvancementController::class, 'eligibiliteClasse']);
    });

    Route::prefix('retraite/previsions')->group(function () {
        Route::get('/dashboard', [PrevisionController::class, 'dashboard']);
        Route::get('/', [PrevisionController::class, 'index']);
        Route::get('/{agentId}', [PrevisionController::class, 'show']);
        Route::post('/{agentId}/recalculer', [PrevisionController::class, 'recalculer']);
    });

    Route::prefix('retraite/dossiers')->group(function () {
        Route::get('/', [DossierRetraiteController::class, 'index']);
        Route::get('/instruction', [DossierRetraiteController::class, 'enInstruction']);
        Route::post('/', [DossierRetraiteController::class, 'store']);

        Route::patch('/{id}/admettre', [
            DossierRetraiteController::class,
            'admettre'
        ]);
    });

});


Route::get('/test', function () {
    return response()->json([
        'message' => 'API fonctionne',
        'status' => 'ok',
        'timestamp' => now()->toDateTimeString()
    ]);
});


Route::get('/ping', function () {
    return response()->json([
        'status' => 'alive',
        'time' => now()->toDateTimeString()
    ]);
});