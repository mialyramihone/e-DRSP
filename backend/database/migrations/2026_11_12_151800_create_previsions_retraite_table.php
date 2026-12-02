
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
        Schema::create('previsions_retraite', function (Blueprint $table) {
            $table->id();

            $table->foreignId('agent_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->date('date_limite_age')->nullable();
            $table->date('date_anciennete')->nullable();
            $table->date('date_proportionnelle')->nullable();

            $table->boolean('compensateur_applicable')->default(false);

            $table->date('date_previsionnelle')->nullable();
            $table->string('scenario_retenu')->nullable();

            $table->string('phase')->default('a_venir');
            $table->integer('jours_restants')->nullable();

            $table->unsignedTinyInteger('score_fiabilite')->default(0);

            $table->json('raisons')->nullable();
            $table->json('anomalies')->nullable();

            $table->json('snapshot_donnees');
            $table->string('empreinte_donnees', 64);
            $table->timestamp('calculee_le');

            $table->timestamps();

            $table->unique('agent_id');
        });

        Schema::create('previsions_retraite_historique', function (Blueprint $table) {
            $table->id();

            $table->foreignId('agent_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->json('payload');
            $table->string('cause');

            $table->foreignId('user_id')
                ->nullable()
                ->constrained();

            $table->timestamp('calculee_le');

            $table->timestamps();
        });

        Schema::create('alertes_retraite', function (Blueprint $table) {
            $table->id();

            $table->foreignId('agent_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->string('type');
            $table->string('severite');
            $table->string('message');

            $table->json('meta')->nullable();

            $table->timestamp('lue_le')->nullable();

            $table->timestamps();

            $table->index(['type', 'lue_le']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('alertes_retraite');
        Schema::dropIfExists('previsions_retraite_historique');
        Schema::dropIfExists('previsions_retraite');
    }
};
