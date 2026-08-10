<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', [
                'super_admin',
                'admin',
                'directeur',
                'chef_rh',
                'responsable_RH',
                'consultation',
            ])->nullable()->after('email');

            $table->enum('statut', ['pending', 'active', 'rejected', 'suspendu'])
                ->default('pending')->after('role');

            $table->enum('role_demande', [
                'directeur', 'chef_rh', 'responsable_RH',
            ])->nullable()->after('statut');

            $table->foreignId('personnel_id')->nullable()->after('role_demande')
                ->constrained('agents')->nullOnDelete();

            $table->foreignId('cree_par')->nullable()->after('personnel_id')
                ->constrained('users')->nullOnDelete(); 
            $table->foreignId('valide_par')->nullable()->after('cree_par')
                ->constrained('users')->nullOnDelete();
            $table->timestamp('valide_le')->nullable()->after('valide_par');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('personnel_id');
            $table->dropConstrainedForeignId('cree_par');
            $table->dropConstrainedForeignId('valide_par');
            $table->dropColumn(['role', 'statut', 'role_demande', 'valide_le']);
        });
    }
};
