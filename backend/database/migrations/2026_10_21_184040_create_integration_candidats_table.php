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
        Schema::create('integration_candidats', function (Blueprint $table) {
            $table->id();
            $table->string('nom');
            $table->string('prenom');
            $table->string('cin')->nullable();
            $table->date('date_naissance')->nullable();
            $table->string('poste_actuel')->nullable();
            $table->string('departement_employeur');
            $table->unsignedSmallInteger('anciennete_annees')->nullable();
            $table->boolean('poste_budgetaire_disponible')->default(false);
            $table->string('reference_poste')->nullable();
            $table->text('justification_besoin')->nullable();
            $table->string('statut')->default('Déclaré');

            $table->string('corps')->nullable();
            $table->string('cadre_echelle')->nullable();
            $table->string('classe')->nullable();
            $table->string('echelon')->nullable();
            $table->date('date_effet')->nullable();
            $table->string('reference_arrete')->nullable();
            $table->text('motif_rejet')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('integration_candidats');
    }
};
