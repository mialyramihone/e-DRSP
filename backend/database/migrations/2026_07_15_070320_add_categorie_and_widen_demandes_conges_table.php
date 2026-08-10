<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('demandes_conges', function (Blueprint $table) {
            $table->string('categorie')->nullable()->after('type');
            $table->string('lieu_cure')->nullable()->after('domaine_education');
            $table->string('evenement_familial')->nullable()->after('lieu_cure');
        });

        Schema::table('demandes_conges', function (Blueprint $table) {
            $table->decimal('nombre_jours', 6, 1)->default(0)->change();
        });
    }

    public function down(): void
    {
        Schema::table('demandes_conges', function (Blueprint $table) {
            $table->dropColumn(['categorie', 'lieu_cure', 'evenement_familial']);
            $table->decimal('nombre_jours', 5, 1)->default(0)->change();
        });
    }
};