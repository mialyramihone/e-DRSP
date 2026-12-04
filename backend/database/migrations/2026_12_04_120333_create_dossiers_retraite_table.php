
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dossiers_retraite', function (Blueprint $table) {
            $table->id();

            $table->foreignId('agent_id')
                ->constrained('agents')
                ->cascadeOnDelete();

            $table->string('type_dossier', 50);
            $table->string('situation', 30)->nullable();

            $table->date('date_demande');

            $table->unsignedSmallInteger('annees_service_effectif')
                ->nullable();

            $table->text('motif')->nullable();

            $table->json('pieces')->nullable();

            $table->string('statut', 30)->default('En instruction');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dossiers_retraite');
    }
};
