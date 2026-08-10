export const TYPES_CONGE = {
  absence: {
    label: "Autorisation d'absence",
    baseLegale: "Art. 63",
    dureeFixe: null,
    champsSpecifiques: ["motif", "lieu"]
  },
  annuel: {
    label: "Congé annuel",
    baseLegale: "Art. 64",
    dureeFixe: null,
    champsSpecifiques: ["auTitreAnnee", "pourEnJouirA", "ancienReliquat", "nouveauReliquat", "interim"]
  },
  maladie: {
    label: "Congé de maladie",
    baseLegale: "Art. 65.1",
    dureeFixe: null,
    champsSpecifiques: ["justificatifMedical"]
  },
  maternite: {
    label: "Congé de maternité",
    baseLegale: "Art. 65.2",
    dureeFixe: 90,
    champsSpecifiques: ["dateAccouchementPrevue", "certificatGrossesse"]
  },
  paternite: {
    label: "Congé de paternité",
    baseLegale: "Art. 65.3",
    dureeFixe: 15,
    champsSpecifiques: ["acteNaissance"]
  },
  hospitalisation: {
    label: "Autorisation d'absence spéciale (hospitalisation)",
    baseLegale: "Art. 65.4",
    dureeFixe: null,
    champsSpecifiques: ["personneHospitalisee", "lienParente", "certificatHospitalisation"]
  },
  education: {
    label: "Congé pour éducation",
    baseLegale: "Art. 10",
    dureeFixe: null,
    champsSpecifiques: ["domaine"]
  }
}

export const STATUTS = [
  "En attente",
  "Avis favorable direction",
  "Avis défavorable direction",
  "Validé",
  "Rejeté"
]

export const DOMAINES_EDUCATION = ["Social", "Civique", "Syndical"]