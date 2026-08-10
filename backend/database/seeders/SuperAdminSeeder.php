<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Seeder;

class SuperAdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'ramihonemialy@gmail.com'],
            [
                'name' => 'Super Administrateur',
                'password' => Hash::make('Voasary_2026!'),
                'role' => 'super_admin',
                'statut' => 'active',
                'valide_le' => now(),
            ]
        );
    }
}
