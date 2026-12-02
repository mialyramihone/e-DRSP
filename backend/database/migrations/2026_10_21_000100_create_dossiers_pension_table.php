<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dossiers_pension', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agent_id')->constrained('agents')->cascadeOnDelete();
            $table->string('regime', 30);
            $table->date('date_demande');
            $table->unsignedSmallInteger('annees_service_effectif')->nullable();
            $table->text('motif')->nullable();
            $table->string('statut', 20)->default('En instruction');
            $table->date('date_effet')->nullable();
            $table->string('reference_arrete', 100)->nullable();
            $table->decimal('dernier_salaire', 14, 2)->nullable();
            $table->unsignedTinyInteger('mois_indemnite')->nullable();
            $table->decimal('indemnite', 14, 2)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dossiers_pension');
    }
};