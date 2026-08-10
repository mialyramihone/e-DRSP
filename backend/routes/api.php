<?php

use App\Http\Controllers\Api\AgentController;
use App\Http\Controllers\Api\MouvementPersonnelController;
use App\Http\Controllers\Api\CongeController;
use App\Http\Controllers\Api\AutorisationAbsenceController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AdminUserController;
use App\Http\Controllers\Api\PermissionController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/me', [AuthController::class, 'updateProfile']);
    Route::get('/permissions/mine', [PermissionController::class, 'mine']);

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
            Route::post('/users/create', [AdminUserController::class, 'createUser']); // <-- AJOUTÉ
            Route::post('/users/create-consultation', [AdminUserController::class, 'createConsultation']);
            Route::post('/users/{user}/link-personnel', [AdminUserController::class, 'linkPersonnel']);
            Route::post('/users/{user}/suspend', [AdminUserController::class, 'suspend']);
            Route::post('/users/{user}/reactivate', [AdminUserController::class, 'reactivate']);
            Route::delete('/users/{user}', [AdminUserController::class, 'destroy']);
        });
    });

    Route::apiResource('agents', AgentController::class);
    Route::post('/agents/import', [AgentController::class, 'import']);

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