<?php

namespace App\Http\Controllers;

use App\Models\AvancementClasse;
use App\Models\DossierAvancement;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class DossierAvancementController extends Controller
{
    public function index(Request $request)
    {
        $query = DossierAvancement::with('agent')->latest();

        if ($statut = $request->query('statut')) {
            $query->where('statut', $statut);
        }
        if ($type = $request->query('type')) {
            $query->where('type_dossier', $type);
        }

        return response()->json($query->get()->map->toFront());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'agent.id' => 'required|exists:agents,id',
            'typeDossier' => ['required', Rule::in(DossierAvancement::TYPES)],
            'dateDemande' => 'required|date',
            'dateEffet' => 'nullable|date',
            'referenceArrete' => 'nullable|string|max:255',
            'observations' => 'nullable|string',
            'pieces' => 'nullable|array',
            'pieces.*' => 'string',
            'nouvelEchelon' => 'required_if:typeDossier,echelon|nullable|integer|min:1|max:3',
            'nouvelleClasse' => [
                'required_if:typeDossier,classe', 'nullable',
                Rule::in(array_keys(DossierAvancement::MAX_ECHELONS)),
            ],
            'ancienIndice' => 'nullable|integer|min:0',
            'nouvelIndice' => 'required_if:typeDossier,reclassement|nullable|integer|min:0',
            'typeBonification' => 'required_if:typeDossier,rasm_bonification|nullable|in:service_militaire,autre',
            'dureeBonificationMois' => 'required_if:typeDossier,rasm_bonification|nullable|integer|min:1|max:120',
        ]);

        $existe = DossierAvancement::where('agent_id', $data['agent']['id'])
            ->where('type_dossier', $data['typeDossier'])
            ->where('statut', 'En instruction')
            ->exists();

        if ($existe) {
            return response()->json(
                ['message' => 'Un dossier de ce type est déjà en instruction pour cet agent.'], 422
            );
        }

        $details = array_filter(
            Arr::only($data, DossierAvancement::DETAIL_KEYS),
            fn ($v) => $v !== null
        );

        $dossier = DossierAvancement::create([
            'agent_id' => $data['agent']['id'],
            'type_dossier' => $data['typeDossier'],
            'statut' => 'En instruction',
            'date_demande' => $data['dateDemande'],
            'date_effet' => $data['dateEffet'] ?? null,
            'reference_arrete' => $data['referenceArrete'] ?? null,
            'observations' => $data['observations'] ?? null,
            'pieces' => $data['pieces'] ?? [],
            'details' => $details,
        ]);

        return response()->json($dossier->load('agent')->toFront(), 201);
    }

    public function pieces(Request $request, $id)
    {
        $data = $request->validate([
            'pieces' => 'present|array',
            'pieces.*' => 'string',
        ]);

        $dossier = DossierAvancement::with('agent')->findOrFail($id);

        if ($dossier->statut !== 'En instruction') {
            return response()->json(['message' => 'Ce dossier est déjà clôturé.'], 422);
        }

        $dossier->update(['pieces' => array_values(array_unique($data['pieces']))]);

        return response()->json($dossier->toFront());
    }

    public function appliquer(Request $request, $id)
    {
        $data = $request->validate([
            'dateEffet' => 'required|date',
            'referenceArrete' => 'nullable|string|max:255',
        ]);

        $dossier = DossierAvancement::with('agent')->findOrFail($id);

        if ($dossier->statut !== 'En instruction') {
            return response()->json(['message' => 'Ce dossier est déjà clôturé.'], 422);
        }

        $agent = $dossier->agent;
        $details = $dossier->details ?? [];
        $dateEffet = Carbon::parse($data['dateEffet']);

        try {
            DB::transaction(function () use ($dossier, $agent, $details, $dateEffet, $data) {
                switch ($dossier->type_dossier) {
                    case 'echelon':
                        $max = DossierAvancement::MAX_ECHELONS[$agent->classe_actuelle] ?? 3;
                        $nouvel = (int) ($details['nouvelEchelon'] ?? 0);
                        if ($nouvel <= $agent->echelon_actuel || $nouvel > $max) {
                            throw new \DomainException("Échelon invalide : l'agent est à l'échelon {$agent->echelon_actuel} (maximum {$max}).");
                        }
                        $agent->forceFill([
                            'echelon_actuel' => $nouvel,
                            'date_dernier_avancement_echelon' => $dateEffet->toDateString(),
                            'date_anciennete_echelon' => $nouvel === $max
                                ? $dateEffet->toDateString()
                                : $agent->date_anciennete_echelon,
                        ])->save();
                        break;

                    case 'classe':
                        $nouvelle = $details['nouvelleClasse'] ?? null;
                        if (! $nouvelle) {
                            throw new \DomainException('Nouvelle classe manquante.');
                        }
                        AvancementClasse::create([
                            'agent_id' => $agent->id,
                            'ancienne_classe' => $agent->classe_actuelle ?? 'Non renseignée',
                            'nouvelle_classe' => $nouvelle,
                            'date_effet' => $dateEffet->toDateString(),
                            'art49' => false,
                        ]);
                        $agent->forceFill([
                            'classe_actuelle' => $nouvelle,
                            'echelon_actuel' => 1,
                            'date_dernier_avancement_echelon' => $dateEffet->toDateString(),
                            'date_anciennete_echelon' => null,
                        ])->save();
                        break;

                    case 'reclassement':
                        $indice = $details['nouvelIndice'] ?? null;
                        if ($indice === null) {
                            throw new \DomainException('Nouvel indice manquant.');
                        }
                        $details['ancienIndice'] = $details['ancienIndice'] ?? $agent->indice;
                        $dossier->details = $details;
                        $agent->forceFill(['indice' => (int) $indice])->save();
                        break;

                    case 'rasm_bonification':
                        // Rappel d'ancienneté : on recule les dates d'ancienneté de la durée accordée,
                        // ce qui avance d'autant les prochaines échéances d'échelon et de classe.
                        $mois = (int) ($details['dureeBonificationMois'] ?? 0);
                        if ($mois < 1) {
                            throw new \DomainException('Durée de bonification manquante.');
                        }
                        $maj = [];
                        if ($agent->date_dernier_avancement_echelon) {
                            $maj['date_dernier_avancement_echelon'] = Carbon::parse($agent->date_dernier_avancement_echelon)
                                ->subMonths($mois)->toDateString();
                        }
                        if ($agent->date_anciennete_echelon) {
                            $maj['date_anciennete_echelon'] = Carbon::parse($agent->date_anciennete_echelon)
                                ->subMonths($mois)->toDateString();
                        }
                        if ($maj) {
                            $agent->forceFill($maj)->save();
                        }
                        break;
                }

                $dossier->statut = 'Appliqué';
                $dossier->date_effet = $dateEffet->toDateString();
                $dossier->reference_arrete = $data['referenceArrete'] ?? null;
                $dossier->save();
            });
        } catch (\DomainException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json($dossier->fresh('agent')->toFront());
    }

    public function rejeter(Request $request, $id)
    {
        $data = $request->validate(['motifRejet' => 'required|string']);

        $dossier = DossierAvancement::with('agent')->findOrFail($id);

        if ($dossier->statut !== 'En instruction') {
            return response()->json(['message' => 'Ce dossier est déjà clôturé.'], 422);
        }

        $dossier->update(['statut' => 'Rejeté', 'motif_rejet' => $data['motifRejet']]);

        return response()->json($dossier->toFront());
    }
}