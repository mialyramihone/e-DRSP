export const TYPES_PENSION = {
  anciennete: {
    label: "Retraite d'ancienneté",
    baseLegale: "Art. 75.1",
    description: "25 ans de services effectifs, quel que soit l'âge, jouissance immédiate",
    conditionAnneesMin: 25,
    conditionAgeMin: null,
    conditionAgeMax: null
  },
  proportionnelle: {
    label: "Retraite proportionnelle",
    baseLegale: "Art. 75.2",
    description: "15 ans de services effectifs, quel que soit l'âge, jouissance immédiate",
    conditionAnneesMin: 15,
    conditionAgeMin: null,
    conditionAgeMax: null
  },
  compensatoire: {
    label: "Retraite avec traitement compensateur",
    baseLegale: "Art. 75.3",
    description: "Entre 45 et 55 ans, moins de 15 ans de service",
    conditionAnneesMin: 0,
    conditionAnneesMax: 15,
    conditionAgeMin: 45,
    conditionAgeMax: 55
  },
  office_limite_age: {
    label: "Retraite d'office (limite d'âge)",
    baseLegale: "Art. 75 al. 1",
    description: "Nul ne peut servir au-delà de 60 ans",
    conditionAgeMin: 60,
    conditionAgeMax: null,
    conditionAnneesMin: 0
  },
  disciplinaire: {
    label: "Mise à la retraite d'office (sanction)",
    baseLegale: "Art. 52",
    description: "Sanction disciplinaire du 2ème degré, après avis du Conseil de Discipline",
    conditionAnneesMin: 0
  },
  deces: {
    label: "Décès du fonctionnaire",
    baseLegale: "Art. 37",
    description: "Droits ouverts aux ayants droit : secours décès, pension de veuvage et d'orphelinat",
    conditionAnneesMin: 0
  },
  inaptitude: {
    label: "Inaptitude définitive",
    baseLegale: "Art. 73",
    description: "Constatée par la Commission de Réforme",
    conditionAnneesMin: 0
  }
}

export const STATUTS_PENSION = [
  "En instruction",
  "Avis Commission de Réforme",
  "Arrêté en préparation",
  "Validé",
  "Rejeté"
]

export const AGE_LIMITE_SERVICE = 60
export const PLAFOND_INDEMNITE_INSTALLATION_MOIS = 12
export const SECOURS_DECES_MOIS_SOLDE = 12

export const AGENTS_MOCK_PENSION = [
  { im: "IM-2001-0098", nom: "Rabemananjara", prenom: "Solo", corps: "Personnel administratif", grade: "Chef de service", dateNaissance: "1965-03-12", dateEntreeFonction: "1996-04-01", dernierSalaire: 1450000 },
  { im: "IM-2011-0142", nom: "Rasoa", prenom: "Voahangy", corps: "Personnel paramédical", grade: "Infirmier principal", dateNaissance: "1978-07-20", dateEntreeFonction: "2011-06-10", dernierSalaire: 980000 },
  { im: "IM-2014-0231", nom: "Randria", prenom: "Fanja", corps: "Personnel administratif", grade: "Attaché d'administration", dateNaissance: "1985-11-05", dateEntreeFonction: "2014-03-15", dernierSalaire: 850000 }
]