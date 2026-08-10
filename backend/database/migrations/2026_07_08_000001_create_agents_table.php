<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agents', function (Blueprint $table) {
            $table->id();

            $table->string('region')->default('HAUTE MATSIATRA');
            $table->string('district')->nullable();
            $table->string('commune')->nullable();
            $table->string('nom_formation_sanitaire')->nullable();
            $table->string('type_formation_sanitaire')->nullable();
            $table->string('service')->nullable();

            $table->string('nom');
            $table->string('prenom');
            $table->enum('genre', ['M', 'F'])->nullable();
            $table->date('date_naissance')->nullable();
            $table->string('lieu_naissance')->nullable();
            $table->string('nationalite')->default('Malagasy');
            $table->string('situation_matrimoniale')->nullable();

            $table->string('adresse')->nullable();
            $table->string('telephone', 20)->nullable();
            $table->string('email')->nullable();

            $table->string('cin_numero', 20)->nullable();
            $table->date('cin_date')->nullable();
            $table->string('cin_lieu')->nullable();

            $table->boolean('a_duplicata')->default(false);
            $table->string('duplicata_numero', 20)->nullable();
            $table->date('duplicata_date')->nullable();
            $table->string('duplicata_lieu')->nullable();

            $table->string('matricule')->nullable()->index();
            $table->string('statut_administratif')->nullable();
            $table->string('corps')->nullable();
            $table->date('date_entree_administration')->nullable();

            $table->string('categorie_fonction')->nullable();
            $table->string('specialite')->nullable();
            $table->string('fonction')->nullable();
            $table->string('categorie')->nullable();
            $table->string('classe')->nullable();
            $table->string('echelon', 10)->nullable();
            $table->date('date_effet')->nullable();
            $table->string('derniere_distinction')->nullable();
            $table->date('date_obtention')->nullable();

            $table->text('observations')->nullable();

            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agents');
    }
};
