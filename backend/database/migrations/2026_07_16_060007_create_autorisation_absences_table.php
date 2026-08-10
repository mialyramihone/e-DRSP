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
        Schema::create('autorisation_absences', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agent_id')->constrained()->cascadeOnDelete();
            $table->date('date_demande');
            $table->decimal('nombre_jours', 3, 1);
            $table->string('motif');
            $table->date('date_depart');
            $table->date('date_reprise');

            
            $table->foreignId('agent_interim_id')->nullable()->constrained('agents')->nullOnDelete();

            
            $table->enum('statut', ['demandee', 'validee_directeur', 'refusee', 'autorisee'])
                  ->default('demandee');
            $table->text('avis_directeur')->nullable();
            $table->timestamp('date_avis_directeur')->nullable();
            $table->timestamp('date_signature_directeur')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('autorisation_absences');
    }
};
