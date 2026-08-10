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
        Schema::create('conge_annuel_soldes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agent_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('annee');
            $table->decimal('jours_alloues', 5, 1)->default(30);
            $table->decimal('jours_utilises', 5, 1)->default(0);
            $table->boolean('forclos')->default(false);
            $table->timestamps();
            $table->unique(['agent_id', 'annee']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('conge_annuel_soldes');
    }
};
