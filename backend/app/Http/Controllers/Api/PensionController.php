<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Agent;
use App\Models\DossierPension;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PensionController extends Controller
{
    private const REGIMES = ['anciennete', 'proportionnelle', 'compensateur', 'office'];

    /** Années de services minimales par régime (art. 75). */
    private const ANNEES_MIN = ['anciennete' => 25, 'proportionnelle' => 15];

    /** Plafond de l'indemnité d'installation, en mois du dernier salaire (art. 75). */
    private const MOIS_MAX_INDEMNITE = 12;

    /** Dossiers de pension, filtrables par ?statut=. */
    public function dossiers(Request $request): JsonResponse
    {
        $query = DossierPension::with('agent:id,nom,prenom')->latest('id');

        if ($request->filled('statut')) {
            $query->where('statut', $request->query('statut'));
        }

        return response()->json(
            $query->get()->map(fn (DossierPension $d) => $this->formatDossier($d))
        );
    }

    /** Nouveau dossier (statut « En instruction »). */
    public function store(Request $request): JsonResponse
    {
        $donnees = $request->validate([
            'agent_id' => 'required|exists:agents,id',
            'regime' => ['required', Rule::in(self::REGIMES)],
            'dateDemande' => 'required|date',
            'anneesServiceEffectif' => 'nullable|integer|min:0|max:60',
            'motif' => 'nullable|string',
        ]);

        $annees = $donnees['anneesServiceEffectif'] ?? null;
        $minimum = self::ANNEES_MIN[$donnees['regime']] ?? null;

        if ($minimum !== null && $annees !== null && $annees < $minimum) {
            return response()->json([
                'message' => "Le nombre d'années de services effectifs ne remplit pas la condition légale pour ce régime (art. 75).",
                'errors' => ['anneesServiceEffectif' => ["Minimum {$minimum} ans pour ce régime."]],
            ], 422);
        }

        $dossier = DossierPension::create([
            'agent_id' => $donnees['agent_id'],
            'regime' => $donnees['regime'],
            'date_demande' => $donnees['dateDemande'],
            'annees_service_effectif' => $annees,
            'motif' => $donnees['motif'] ?? null,
            'statut' => 'En instruction',
        ]);

        return response()->json($this->formatDossier($dossier->load('agent:id,nom,prenom')), 201);
    }

    /** Admission à la retraite par arrêté, avec indemnité d'installation. */
    public function admettre(Request $request, DossierPension $dossierPension): JsonResponse
    {
        $donnees = $request->validate([
            'dateEffet' => 'required|date',
            'referenceArrete' => 'required|string|max:100',
            'dernierSalaire' => 'nullable|numeric|min:0',
            'moisIndemnite' => 'nullable|integer|min:0|max:' . self::MOIS_MAX_INDEMNITE,
        ]);

        if ($dossierPension->statut !== 'En instruction') {
            return response()->json(['message' => 'Ce dossier a déjà été traité.'], 422);
        }

        $salaire = $donnees['dernierSalaire'] ?? null;
        $mois = $donnees['moisIndemnite'] ?? null;

        $dossierPension->update([
            'statut' => 'Admis',
            'date_effet' => $donnees['dateEffet'],
            'reference_arrete' => $donnees['referenceArrete'],
            'dernier_salaire' => $salaire,
            'mois_indemnite' => $mois,
            'indemnite' => ($salaire !== null && $mois !== null) ? $salaire * $mois : null,
        ]);

        return response()->json($this->formatDossier($dossierPension->load('agent:id,nom,prenom')));
    }

    /** Agents avec date de naissance et ancienneté, pour la page Prévision retraite. */
    public function previsions(): JsonResponse
    {
        $agents = Agent::orderBy('nom')->get()->map(fn (Agent $a) => [
            'id' => $a->id,
            'nom' => $a->nom,
            'prenom' => $a->prenom,
            'dateNaissance' => $this->dateIso($a->date_naissance),
            'anneesServiceEffectif' => $this->anneesService($a),
        ]);

        return response()->json($agents);
    }

    /**
     * Années de services effectifs d'un agent.
     * À adapter : liste ici le nom de la colonne « date d'entrée en service » de ta table agents.
     */
    private function anneesService(Agent $a): int
    {
        foreach (['date_prise_service', 'date_entree', 'date_recrutement', 'date_integration'] as $colonne) {
            $valeur = $a->getAttribute($colonne);
            if ($valeur) {
                return (int) Carbon::parse($valeur)->diffInYears(now());
            }
        }

        return 0;
    }

    private function dateIso($valeur): ?string
    {
        return $valeur ? Carbon::parse($valeur)->toDateString() : null;
    }

    /** Clés au format attendu par le front (camelCase). */
    private function formatDossier(DossierPension $d): array
    {
        return [
            'id' => $d->id,
            'agent' => $d->agent ? [
                'id' => $d->agent->id,
                'nom' => $d->agent->nom,
                'prenom' => $d->agent->prenom,
            ] : null,
            'regime' => $d->regime,
            'dateDemande' => $d->date_demande?->toDateString(),
            'anneesServiceEffectif' => $d->annees_service_effectif,
            'motif' => $d->motif,
            'statut' => $d->statut,
            'dateEffet' => $d->date_effet?->toDateString(),
            'referenceArrete' => $d->reference_arrete,
            'dernierSalaire' => $d->dernier_salaire,
            'moisIndemnite' => $d->mois_indemnite,
            'indemnite' => $d->indemnite,
        ];
    }
}