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
        Schema::create('dossiers_avancement', function (Blueprint $table) {
            $table->id();
            $table->foreignId('agent_id')->constrained('agents')->cascadeOnDelete();
            $table->string('type_dossier'); 
            $table->string('statut')->default('En instruction');
            $table->boolean('automatique')->default(false);
            $table->date('date_demande')->nullable();
            $table->date('date_effet')->nullable();
            $table->string('reference_arrete')->nullable();
            $table->text('observations')->nullable();
            $table->text('motif_rejet')->nullable();
            $table->json('pieces')->nullable();
            $table->json('details')->nullable();
            $table->timestamps();
        });
    
        if (! Schema::hasColumn('agents', 'indice')) {
            Schema::table('agents', function (Blueprint $table) {
                $table->unsignedInteger('indice')->nullable();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('dossiers_avancement');
 
        if (Schema::hasColumn('agents', 'indice')) {
            Schema::table('agents', function (Blueprint $table) {
                $table->dropColumn('indice');
            });
        }
    }
};
