
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('dossiers_retraite', function (Blueprint $table) {
            $table->date('date_effet')->nullable();
            $table->string('reference_arrete')->nullable();
            $table->decimal('dernier_salaire', 15, 2)->nullable();
            $table->unsignedTinyInteger('mois_indemnite')->nullable();
            $table->decimal('indemnite_estimee', 15, 2)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('dossiers_retraite', function (Blueprint $table) {
            $table->dropColumn([
                'date_effet',
                'reference_arrete',
                'dernier_salaire',
                'mois_indemnite',
                'indemnite_estimee',
            ]);
        });
    }
};
