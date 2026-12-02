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
        Schema::table('agents', function (Blueprint $table) {
            $table->string('classe_actuelle')->nullable();
            $table->unsignedTinyInteger('echelon_actuel')->default(1);
            $table->date('date_dernier_avancement_echelon')->nullable();
            $table->date('date_anciennete_echelon')->nullable(); 
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('agents', function (Blueprint $table) {
            $table->dropColumn([
                'classe_actuelle', 'echelon_actuel',
                'date_dernier_avancement_echelon', 'date_anciennete_echelon',
            ]);
        });
    }
};
