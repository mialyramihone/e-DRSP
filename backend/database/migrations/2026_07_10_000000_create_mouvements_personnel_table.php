<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;


return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mouvements_personnel', function (Blueprint $table) {
            $table->id();

            $table->foreignId('agent_id')->constrained('agents')->cascadeOnDelete();
            $table->enum('type', ['affectation', 'mutation'])->index();

            $table->string('ancien_region')->nullable();
            $table->string('ancien_district')->nullable();
            $table->string('ancien_commune')->nullable();
            $table->string('ancien_nom_formation_sanitaire')->nullable();
            $table->string('ancien_type_formation_sanitaire')->nullable();
            $table->string('ancien_service')->nullable();
            $table->string('ancien_fonction')->nullable();

            $table->string('nouveau_region');
            $table->string('nouveau_district')->nullable();
            $table->string('nouveau_commune')->nullable();
            $table->string('nouveau_nom_formation_sanitaire')->nullable();
            $table->string('nouveau_type_formation_sanitaire')->nullable();
            $table->string('nouveau_service')->nullable();
            $table->string('nouveau_fonction')->nullable();

            $table->boolean('is_geographique')->default(false);

            $table->string('corps_snapshot')->nullable();
            $table->string('classe_snapshot')->nullable();
            $table->string('echelon_snapshot', 10)->nullable();
            $table->string('matricule_snapshot')->nullable();

            $table->string('numero_decision')->nullable();
            $table->date('date_decision')->nullable();
            $table->enum('base_juridique', ['decision_reglementaire', 'decret_conseil_ministres', 'arrete_ministeriel'])
                  ->default('decision_reglementaire');

            $table->enum('motif', [
                'necessites_service',
                'redeploiement_personnel',
                'anciennete_poste',
                'profil',
                'age',
                'evaluation',
                'rapprochement_epoux',        
                'demission_haut_emploi',      
                'rotation_periodique',        
            ]);
            $table->text('motif_detail')->nullable();

            $table->boolean('voeu_agent_pris_en_compte')->default(false);
            $table->boolean('rapprochement_epoux')->default(false);

            $table->boolean('credit_disponible')->nullable();
            $table->boolean('tient_compte_vacances_scolaires')->default(false);
            $table->decimal('indemnite_transport', 12, 2)->nullable();
            $table->decimal('indemnite_demenagement', 12, 2)->nullable();
            $table->decimal('indemnite_eloignement', 12, 2)->nullable();

            $table->date('date_notification')->nullable();
            $table->date('date_limite_prise_fonction')->nullable();
            $table->date('date_prise_fonction_effective')->nullable();

            $table->enum('statut', [
                'proposee',
                'validee',
                'notifiee',
                'effective',
                'absence_irreguliere',
                'annulee',
            ])->default('proposee')->index();

            $table->text('observations')->nullable();
            $table->foreignId('cree_par')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('valide_par')->nullable()->constrained('users')->nullOnDelete();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mouvements_personnel');
    }
};