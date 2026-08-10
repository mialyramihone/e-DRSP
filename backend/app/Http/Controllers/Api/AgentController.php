<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAgentRequest;
use App\Http\Requests\UpdateAgentRequest;
use App\Http\Resources\AgentResource;
use App\Models\Agent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AgentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Agent::query();

            if ($search = $request->query('search')) {
                $query->where(function ($q) use ($search) {
                    $q->where('nom', 'ilike', "%{$search}%")
                        ->orWhere('prenom', 'ilike', "%{$search}%")
                        ->orWhere('matricule', 'ilike', "%{$search}%")
                        ->orWhere('cin_numero', 'ilike', "%{$search}%");
                });
            }

            $filters = [
                'district',
                'commune',
                'service',
                'statut_administratif',
                'corps',
                'categorie'
            ];

            foreach ($filters as $filter) {
                if ($value = $request->query($filter)) {
                    $query->where($filter, $value);
                }
            }

            $perPage = $request->query('per_page', 20);
            $page = $request->query('page', 1);

            $agents = $query
                ->orderBy('nom')
                ->orderBy('prenom')
                ->paginate($perPage, ['*'], 'page', $page);

            return response()->json([
                'data' => AgentResource::collection($agents),
                'total' => $agents->total(),
                'per_page' => $agents->perPage(),
                'current_page' => $agents->currentPage(),
                'last_page' => $agents->lastPage(),
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erreur lors du chargement des agents',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function store(StoreAgentRequest $request): JsonResponse
    {
        try {
            $data = $this->normalize($request->validated());

            $exists = Agent::where(function ($query) use ($data) {
                if (!empty($data['matricule'])) {
                    $query->where('matricule', $data['matricule']);
                }
                if (!empty($data['cin_numero'])) {
                    $query->orWhere('cin_numero', $data['cin_numero']);
                }
            })->exists();

            if ($exists) {
                return response()->json([
                    'message' => 'Cet agent existe déjà (matricule ou CIN déjà enregistré).'
                ], 409);
            }

            $agent = Agent::create($data);

            return response()->json([
                'data' => new AgentResource($agent),
                'message' => 'Agent créé avec succès'
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erreur lors de la création',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function show(Agent $agent): JsonResponse
    {
        try {
            return response()->json([
                'data' => new AgentResource($agent)
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Agent non trouvé',
                'error' => $e->getMessage()
            ], 404);
        }
    }

    public function update(UpdateAgentRequest $request, Agent $agent): JsonResponse
    {
        try {
            $agent->update($this->normalize($request->validated()));

            return response()->json([
                'data' => new AgentResource($agent),
                'message' => 'Agent mis à jour avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erreur lors de la mise à jour',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function destroy(Agent $agent): JsonResponse
    {
        try {
            $agent->delete();

            return response()->json([
                'message' => 'Agent supprimé avec succès.'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erreur lors de la suppression',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function import(Request $request): JsonResponse
    {
        try {
            $rows = $request->input('agents', []);

            if (!is_array($rows) || empty($rows)) {
                return response()->json([
                    'message' => 'Aucune donnée à importer.',
                    'created' => 0,
                    'total' => 0,
                    'errors' => [],
                ], 422);
            }

            $rules = (new StoreAgentRequest())->rules();
            $created = 0;
            $duplicates = 0;
            $errors = [];

            foreach ($rows as $index => $row) {
                if (!is_array($row)) {
                    continue;
                }

                $validator = Validator::make($row, $rules);

                if ($validator->fails()) {
                    $errors[] = [
                        'ligne' => $index + 1,
                        'agent' => trim(
                            ($row['nom'] ?? '') . ' ' . ($row['prenom'] ?? '')
                        ),
                        'erreurs' => $validator->errors()->all(),
                    ];
                    continue;
                }

                $data = $this->normalize($validator->validated());

                $exists = Agent::where(function ($query) use ($data) {
                    if (!empty($data['matricule'])) {
                        $query->where('matricule', $data['matricule']);
                    }
                    if (!empty($data['cin_numero'])) {
                        $query->orWhere('cin_numero', $data['cin_numero']);
                    }
                })->exists();

                if ($exists) {
                    $duplicates++;
                    $errors[] = [
                        'ligne' => $index + 1,
                        'agent' => trim(
                            ($data['nom'] ?? '') . ' ' . ($data['prenom'] ?? '')
                        ),
                        'erreurs' => ['Agent déjà existant'],
                    ];
                    continue;
                }

                Agent::create($data);
                $created++;
            }

            return response()->json([
                'message' => "{$created} agent(s) importé(s), {$duplicates} doublon(s).",
                'created' => $created,
                'duplicates' => $duplicates,
                'total' => count($rows),
                'errors' => $errors,
            ], empty($errors) ? 201 : 207);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erreur lors de l\'import',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    private function normalize(array $data): array
    {
        $fields = ['cin_numero', 'duplicata_numero', 'telephone'];

        foreach ($fields as $field) {
            if (!empty($data[$field])) {
                $data[$field] = preg_replace('/\s+/', ' ', trim($data[$field]));
            }
        }

        if (empty($data['a_duplicata'])) {
            $data['duplicata_numero'] = null;
            $data['duplicata_date'] = null;
            $data['duplicata_lieu'] = null;
        }

        return $data;
    }
}