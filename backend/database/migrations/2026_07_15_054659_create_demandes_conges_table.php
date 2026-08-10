<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('demandes_conges', function (Blueprint $table) {
            $table->id();

            $table->foreignId('agent_id')
                ->constrained('agents')
                ->cascadeOnDelete();
                
            $table->string('type');

            $table->date('date_debut');
            $table->date('date_fin')->nullable();
            $table->decimal('nombre_jours', 5, 1);

            $table->boolean('option_cumule')->default(false);

            $table->string('domaine_education')->nullable();

            $table->text('motif')->nullable();

            $table->string('statut')->default('En attente');

            $table->text('motif_refus')->nullable();

            $table->boolean('notifier_directeur')->default(true);

            $table->foreignId('traite_par_id')->nullable()
                ->constrained('agents')->nullOnDelete();
            $table->timestamp('traite_le')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index(['agent_id', 'statut']);
            $table->index(['date_debut', 'date_fin']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('demandes_conges');
    }
};