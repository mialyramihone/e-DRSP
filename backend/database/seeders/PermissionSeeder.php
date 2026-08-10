<?php

namespace Database\Seeders;

use App\Models\Permission;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        $directeurMatrix = $this->buildMatrix([
            'voir' => true, 'creer' => false, 'modifier' => false,
            'supprimer' => false, 'valider' => true,
        ]);

        $rhMatrix = $this->buildMatrix([
            'voir' => true, 'creer' => true, 'modifier' => true,
            'supprimer' => true, 'valider' => false,
        ]);

        $consultationMatrix = $this->buildMatrix([
            'voir' => true, 'creer' => false, 'modifier' => false,
            'supprimer' => false, 'valider' => false,
        ]);

        Permission::updateOrCreate(['role' => 'directeur'], ['matrix' => $directeurMatrix]);
        Permission::updateOrCreate(['role' => 'chef_rh'], ['matrix' => $rhMatrix]);
        Permission::updateOrCreate(['role' => 'responsable_RH'], ['matrix' => $rhMatrix]);
        Permission::updateOrCreate(['role' => 'consultation'], ['matrix' => $consultationMatrix]);

    }

    private function buildMatrix(array $actions): array
    {
        $matrix = [];
        foreach (Permission::MODULES as $module) {
            $matrix[$module] = $actions;
        }
        return $matrix;
    }
}