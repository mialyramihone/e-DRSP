<?php

namespace App\Http\Controllers;

use App\Models\Agent;
use App\Models\AvancementClasse;
use App\Models\Notation;
use App\Models\TableauAnnuelInscription;
use Illuminate\Http\Request;

class AvancementController extends Controller
{
    private const MAX_ECHELONS = [
        'Deuxième classe' => 3,
        'Première classe' => 3,
        'Principalat' => 3,
        'Classe exceptionnelle' => 2,
    ];

    private function agentRef($agent): array
    {
        return ['id' => $agent?->id, 'nom' => $agent?->nom, 'prenom' => $agent?->prenom];
    }

    private function echelonFront(Agent $a): array
    {
        return [
            'id' => $a->id,
            'nom' => $a->nom,
            'prenom' => $a->prenom,
            'classeActuelle' => $a->classe_actuelle,
            'echelonActuel' => $a->echelon_actuel,
            'dateDernierAvancementEchelon' => $a->date_dernier_avancement_echelon,
            'dateAncienneteEchelon' => $a->date_anciennete_echelon,
        ];
    }

    private function inscriptionFront(TableauAnnuelInscription $i): array
    {
        return [
            'id' => $i->id,
            'agent' => $this->agentRef($i->agent),
            'classeActuelle' => $i->classe_actuelle,
            'dateAncienneteEchelon' => $i->date_anciennete_echelon?->format('Y-m-d'),
            'avisCAP' => $i->avis_cap,
            'merite' => $i->merite,
            'statut' => $i->statut,
        ];
    }

    // ---------- Classes ----------
    public function classes()
    {
        return response()->json(
            AvancementClasse::with('agent')->latest()->get()->map(fn ($a) => [
                'id' => $a->id,
                'agent' => $this->agentRef($a->agent),
                'ancienneClasse' => $a->ancienne_classe,
                'nouvelleClasse' => $a->nouvelle_classe,
                'dateEffet' => $a->date_effet?->format('Y-m-d'),
                'art49' => $a->art49,
                'cadreEchelle' => $a->cadre_echelle,
            ])
        );
    }

    // ---------- Échelons ----------
    public function echelons()
    {
        return response()->json(
            Agent::orderBy('nom')->get()->map(fn ($a) => $this->echelonFront($a))
        );
    }

    public function validerEchelon($id)
    {
        $agent = Agent::findOrFail($id);

        if (! $agent->date_dernier_avancement_echelon
            || now()->lt(\Carbon\Carbon::parse($agent->date_dernier_avancement_echelon)->addYears(2))) {
            return response()->json(['message' => "L'agent n'a pas encore 2 ans d'ancienneté dans l'échelon (art. 47)."], 422);
        }

        $max = self::MAX_ECHELONS[$agent->classe_actuelle] ?? 3;
        if ($agent->echelon_actuel >= $max) {
            return response()->json(['message' => "Dernier échelon de la classe atteint : l'avancement se fait par la classe (art. 48)."], 422);
        }

        $nouvel = $agent->echelon_actuel + 1;
        $agent->update([
            'echelon_actuel' => $nouvel,
            'date_dernier_avancement_echelon' => now()->toDateString(),
            'date_anciennete_echelon' => $nouvel === $max ? now()->toDateString() : $agent->date_anciennete_echelon,
        ]);

        return response()->json($this->echelonFront($agent->fresh()));
    }

    // ---------- Notations ----------
    public function notations()
    {
        return response()->json(
            Notation::with('agent')->latest()->get()->map(fn ($n) => $this->notationFront($n))
        );
    }

    public function storeNotation(Request $request)
    {
        $data = $request->validate([
            'agent.id' => 'required|exists:agents,id',
            'annee' => 'required|integer|min:2000|max:2100',
            'noteChiffree' => 'required|numeric|min:0|max:20',
            'appreciation' => 'required|string',
            'noteurDirect' => 'nullable|string|max:255',
            'notationOffice' => 'boolean',
        ]);

        $office = (bool) ($data['notationOffice'] ?? false);
        if (! $office && empty($data['noteurDirect'])) {
            return response()->json(['message' => "Le notateur direct est requis, sauf notation d'office (art. 44)."], 422);
        }

        if (Notation::where('agent_id', $data['agent']['id'])->where('annee', $data['annee'])->exists()) {
            return response()->json(['message' => 'Cet agent a déjà une notation pour cette année.'], 422);
        }

        $n = Notation::create([
            'agent_id' => $data['agent']['id'],
            'annee' => $data['annee'],
            'note_chiffree' => $data['noteChiffree'],
            'appreciation' => $data['appreciation'],
            'noteur_direct' => $office ? null : $data['noteurDirect'],
            'notation_office' => $office,
        ]);

        return response()->json($this->notationFront($n->load('agent')), 201);
    }

    private function notationFront(Notation $n): array
    {
        return [
            'id' => $n->id,
            'agent' => $this->agentRef($n->agent),
            'annee' => $n->annee,
            'noteChiffree' => $n->note_chiffree,
            'appreciation' => $n->appreciation,
            'noteurDirect' => $n->noteur_direct,
            'notationOffice' => $n->notation_office,
        ];
    }

    // ---------- Tableau annuel ----------
    public function tableauAnnuel()
    {
        return response()->json(
            TableauAnnuelInscription::with('agent')->latest()->get()->map(fn ($i) => $this->inscriptionFront($i))
        );
    }

    public function storeInscription(Request $request)
    {
        $data = $request->validate([
            'agent.id' => 'required|exists:agents,id',
            'classeActuelle' => 'required|in:' . implode(',', array_keys(self::MAX_ECHELONS)),
            'dateAncienneteEchelon' => 'required|date',
            'merite' => 'nullable|string',
        ]);

        $existe = TableauAnnuelInscription::where('agent_id', $data['agent']['id'])
            ->where('statut', 'Inscrit')->exists();
        if ($existe) {
            return response()->json(['message' => 'Cet agent est déjà inscrit au tableau annuel.'], 422);
        }

        $i = TableauAnnuelInscription::create([
            'agent_id' => $data['agent']['id'],
            'classe_actuelle' => $data['classeActuelle'],
            'date_anciennete_echelon' => $data['dateAncienneteEchaelon'],
            'merite' => $data['merite'] ?? null,
        ]);

        return response()->json($this->inscriptionFront($i->load('agent')), 201);
    }

    public function validerAvis($id)
    {
        $i = TableauAnnuelInscription::with('agent')->findOrFail($id);
        $i->update(['statut' => 'Avis rendu']);

        return response()->json($this->inscriptionFront($i));
    }

    // ---------- Éligibilité à l'avancement de classe ----------
    public function eligibiliteClasse()
    {
        $agents = Agent::whereNotNull('date_anciennete_echelon')
            ->whereNotNull('classe_actuelle')
            ->get()
            ->map(fn ($a) => $this->echelonFront($a));

        return response()->json($agents);
    }
}