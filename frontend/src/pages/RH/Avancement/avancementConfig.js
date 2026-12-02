// Types de dossiers d'avancement et pièces à fournir.
// ATTENTION : listes de pièces proposées, à valider avec la liste officielle
// (Fonction Publique / DRSP) puis à ajuster ici.

export const CLASSES = [
  { nom: "Deuxième classe", echelons: 3 },
  { nom: "Première classe", echelons: 3 },
  { nom: "Principalat", echelons: 3 },
  { nom: "Classe exceptionnelle", echelons: 2 },
];

const PIECES_BASE = [
  { id: "etat_services", label: "État de services" },
  { id: "dernier_arrete", label: "Copie du dernier arrêté de situation administrative" },
];

export const TYPES_DOSSIER = [
  {
    valeur: "echelon",
    label: "Avancement d'échelon",
    description: "Automatique tous les 2 ans d'ancienneté (art. 47)",
    pieces: [
      ...PIECES_BASE,
      { id: "notations", label: "Fiches de notation des 2 dernières années" },
    ],
  },
  {
    valeur: "classe",
    label: "Avancement de classe",
    description: "Au mérite, après inscription au tableau annuel et avis CAP (art. 48)",
    pieces: [
      ...PIECES_BASE,
      { id: "notations", label: "Fiches de notation des dernières années" },
      { id: "avis_cap", label: "Extrait du tableau annuel / avis de la CAP" },
      { id: "attestation_anciennete", label: "Attestation d'ancienneté dans l'échelon" },
    ],
  },
  {
    valeur: "reclassement",
    label: "Reclassement indiciaire ou majoration",
    description: "Changement d'indice ou majoration indiciaire",
    pieces: [
      ...PIECES_BASE,
      { id: "justificatif", label: "Décision ou texte justifiant le reclassement / la majoration" },
      { id: "diplome", label: "Diplôme ou titre justificatif (si applicable)" },
    ],
  },
  {
    valeur: "rasm_bonification",
    label: "Rappel d'ancienneté (RASM) ou autres bonifications",
    description: "Rappel d'ancienneté pour service militaire, ou autre bonification d'ancienneté",
    pieces: [
      ...PIECES_BASE,
      { id: "attestation_bonification", label: "Attestation de service militaire ou pièce justifiant la bonification" },
    ],
  },
];

export const TYPES_BONIFICATION = [
  { valeur: "service_militaire", label: "Service militaire (RASM)" },
  { valeur: "autre", label: "Autre bonification" },
];

export const getType = (valeur) => TYPES_DOSSIER.find((t) => t.valeur === valeur);

export function resumeDossier(d) {
  switch (d.typeDossier) {
    case "classe":
      return d.nouvelleClasse ? `→ ${d.nouvelleClasse}` : "";
    case "echelon":
      return d.nouvelEchelon ? `→ échelon ${d.nouvelEchelon}` : "";
    case "reclassement":
      return d.nouvelIndice ? `Indice ${d.ancienIndice ?? "?"} → ${d.nouvelIndice}` : "";
    case "rasm_bonification":
      return d.dureeBonificationMois
        ? `${d.typeBonification === "service_militaire" ? "Service militaire" : "Bonification"} : ${d.dureeBonificationMois} mois`
        : "";
    default:
      return "";
  }
}