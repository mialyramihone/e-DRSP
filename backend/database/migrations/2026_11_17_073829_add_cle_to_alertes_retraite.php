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
       DB::table('alertes_retraite')->whereNull('lue_le')->delete();

        Schema::table('alertes_retraite', function (Blueprint $t) {
            $t->string('cle')->nullable()->after('type');
            $t->index(['agent_id', 'type', 'cle']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('alertes_retraite', function (Blueprint $t) {
            $t->dropIndex(['agent_id', 'type', 'cle']);
            $t->dropColumn('cle');
        });
    }
};
