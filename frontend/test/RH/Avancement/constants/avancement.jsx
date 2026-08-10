export const CLASSES = [
  { id: "2eme_classe", label: "Deuxième classe", ordre: 1, echelons: 3 },
  { id: "1ere_classe", label: "Première classe", ordre: 2, echelons: 3 },
  { id: "principalat", label: "Principalat", ordre: 3, echelons: 3 },
  { id: "classe_exceptionnelle", label: "Classe exceptionnelle", ordre: 4, echelons: 2 }
]

export const DUREE_ECHELON_ANNEES = 2
export const DUREE_CLASSE_ANNEES = 3

export const TYPES_AVANCEMENT = {
  echelon: {
    label: "Avancement d'échelon",
    baseLegale: "Art. 47",
    description: "Automatique tous les 2 ans d'ancienneté"
  },
  classe: {
    label: "Avancement de classe",
    baseLegale: "Art. 48",
    description: "Sur inscription au tableau, après avis CAP, au mérite"
  }
}

export const STATUTS_AVANCEMENT = [
  "En attente",
  "Inscrit au tableau",
  "Avis CAP favorable",
  "Avis CAP défavorable",
  "Validé",
  "Rejeté"
]

export const AGENTS_MOCK_AVANCEMENT = [
  { im: "IM-2014-0231", nom: "Randria", prenom: "Fanja", corps: "Personnel administratif", grade: "Attaché d'administration", classeId: "1ere_classe", echelonActuel: 3, dateEchelonActuel: "2023-01-10" },
  { im: "IM-2011-0142", nom: "Rasoa", prenom: "Voahangy", corps: "Personnel paramédical", grade: "Infirmier principal", classeId: "principalat", echelonActuel: 3, dateEchelonActuel: "2022-05-02" },
  { im: "IM-2016-0587", nom: "Rakoto", prenom: "Hery", corps: "Personnel médical", grade: "Médecin de santé publique", classeId: "2eme_classe", echelonActuel: 2, dateEchelonActuel: "2024-11-01" },
  { im: "IM-2019-0765", nom: "Andriamampianina", prenom: "Tojo", corps: "Personnel administratif", grade: "Secrétaire d'administration", classeId: "2eme_classe", echelonActuel: 1, dateEchelonActuel: "2025-02-15" }
]