<?php

namespace App\Http\Controllers;

use App\Models\IntegrationCandidat;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class IntegrationCandidatController extends Controller
{
    private const STATUTS = ['Déclaré', 'En instruction', 'Validé', 'Rejeté'];

    public function index(Request $request)
    {
        $query = IntegrationCandidat::query()->latest();

        if ($statut = $request->query('statut')) {
            $query->where('statut', $statut);
        }

        return response()->json($query->get()->map->toFront());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom' => 'required|string|max:255',
            'prenom' => 'required|string|max:255',
            'cin' => 'nullable|string|max:50',
            'dateNaissance' => 'nullable|date',
            'posteActuel' => 'nullable|string|max:255',
            'departementEmployeur' => 'required|string|max:255',
            'ancienneteAnnees' => 'nullable|integer|min:0',
            'posteBudgetaireDisponible' => 'accepted', // art. 18
            'referencePoste' => 'nullable|string|max:255',
            'justificationBesoin' => 'nullable|string',
        ]);

        $candidat = IntegrationCandidat::create([
            'nom' => $data['nom'],
            'prenom' => $data['prenom'],
            'cin' => $data['cin'] ?? null,
            'date_naissance' => $data['dateNaissance'] ?? null,
            'poste_actuel' => $data['posteActuel'] ?? null,
            'departement_employeur' => $data['departementEmployeur'],
            'anciennete_annees' => $data['ancienneteAnnees'] ?? null,
            'poste_budgetaire_disponible' => true,
            'reference_poste' => $data['referencePoste'] ?? null,
            'justification_besoin' => $data['justificationBesoin'] ?? null,
            'statut' => 'Déclaré',
        ]);

        return response()->json($candidat->toFront(), 201);
    }

    public function update(Request $request, $id)
    {
        $data = $request->validate([
            'statut' => ['required', Rule::in(self::STATUTS)],
        ]);

        $candidat = IntegrationCandidat::findOrFail($id);
        $candidat->update($data);

        return response()->json($candidat->toFront());
    }

    public function valider(Request $request, $id)
    {
        $data = $request->validate([
            'corps' => 'required|string|max:255',
            'cadreEchelle' => 'required|string|max:255',
            'classe' => 'required|string|max:100',
            'echelon' => 'required|string|max:20',
            'dateEffet' => 'required|date',
            'referenceArrete' => 'nullable|string|max:255',
        ]);

        $candidat = IntegrationCandidat::findOrFail($id);

        if (! $candidat->poste_budgetaire_disponible) {
            return response()->json(
                ['message' => "Poste budgétaire non confirmé (art. 18)."],
                422
            );
        }

        $candidat->update([
            'corps' => $data['corps'],
            'cadre_echelle' => $data['cadreEchelle'],
            'classe' => $data['classe'],
            'echelon' => $data['echelon'],
            'date_effet' => $data['dateEffet'],
            'reference_arrete' => $data['referenceArrete'] ?? null,
            'statut' => 'Validé',
        ]);

        return response()->json($candidat->toFront());
    }

    public function rejeter(Request $request, $id)
    {
        $data = $request->validate([
            'motifRejet' => 'required|string',
        ]);

        $candidat = IntegrationCandidat::findOrFail($id);
        $candidat->update([
            'motif_rejet' => $data['motifRejet'],
            'statut' => 'Rejeté',
        ]);

        return response()->json($candidat->toFront());
    }
}