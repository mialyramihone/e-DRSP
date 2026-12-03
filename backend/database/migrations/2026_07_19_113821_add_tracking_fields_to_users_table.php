<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('users', 'cree_par')) {
            Schema::table('users', function (Blueprint $table) {
                $table->foreignId('cree_par')->nullable()->after('personnel_id')
                    ->constrained('users')->nullOnDelete();
            });
        }

        if (!Schema::hasColumn('users', 'valide_par')) {
            Schema::table('users', function (Blueprint $table) {
                $table->foreignId('valide_par')->nullable()->after('cree_par')
                    ->constrained('users')->nullOnDelete();
            });
        }

        if (!Schema::hasColumn('users', 'valide_le')) {
            Schema::table('users', function (Blueprint $table) {
                $table->timestamp('valide_le')->nullable()->after('valide_par');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('users', 'cree_par')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropConstrainedForeignId('cree_par');
            });
        }

        if (Schema::hasColumn('users', 'valide_par')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropConstrainedForeignId('valide_par');
            });
        }

        if (Schema::hasColumn('users', 'valide_le')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('valide_le');
            });
        }
    }
};