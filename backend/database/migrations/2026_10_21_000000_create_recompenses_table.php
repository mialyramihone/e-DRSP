<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('recompenses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agent_id')->constrained('agents')->cascadeOnDelete();
            $table->string('type_recompense', 100);
            $table->text('service_exceptionnel');
            $table->date('date_proposition');
            $table->string('propose_par', 150)->nullable();
            $table->string('statut', 20)->default('En attente');
            $table->string('reference_arrete', 100)->nullable();
            $table->date('date_arrete')->nullable();
            $table->boolean('nomination_ordre_national')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('recompenses');
    }
};