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
        Schema::table('integration_candidats', function (Blueprint $table) {
            $table->date('date_engagement')->nullable();
            $table->string('reference_engagement')->nullable();
            $table->json('avenants')->nullable();
            $table->json('renouvellements')->nullable();
            $table->json('pieces')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('integration_candidats', function (Blueprint $table) {
            $table->dropColumn([
                'date_engagement',
                'reference_engagement',
                'avenants',
                'renouvellements',
                'pieces',
            ]);
        });
    }
};
