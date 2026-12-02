export const STATUTS = ["Déclaré", "En instruction", "Validé", "Rejeté"];

export const statutTone = (statut) => {
  switch (statut) {
    case "Validé":
      return "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
    case "Rejeté":
      return "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400";
    case "En instruction":
      return "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400";
    default:
      return "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400";
  }
};

// ⚠️ À vérifier avec la Loi n°2003-011 (art. 18) et la Loi n°94-025 du 17 novembre 1994.
// "obligatoire" peut être un booléen ou une fonction du dossier (ex. avenants).
const PIECES = [
  { id: "engagement_ecd", label: "Contrat d'engagement ECD", obligatoire: true },
  {
    id: "avenants",
    label: "Avenant(s) au contrat",
    obligatoire: (d) => (d.avenants?.length || 0) > 0,
  },
  {
    id: "renouvellements",
    label: "Décision(s) de renouvellement de contrat",
    obligatoire: (d) => (d.renouvellements?.length || 0) > 0,
  },
  { id: "attestation_services", label: "Attestation de services / d'ancienneté", obligatoire: true },
  { id: "cin", label: "Copie de la CIN", obligatoire: true },
  { id: "acte_naissance", label: "Extrait d'acte de naissance", obligatoire: true },
  { id: "diplome", label: "Diplôme / titre requis pour le corps visé", obligatoire: true },
  { id: "casier", label: "Bulletin n°3 du casier judiciaire", obligatoire: true },
  { id: "certificat_medical", label: "Certificat médical d'aptitude", obligatoire: true },
  { id: "besoin_departement", label: "Demande / justification du département employeur", obligatoire: true },
  { id: "attestation_poste", label: "Attestation de disponibilité du poste budgétaire", obligatoire: true },
];

export function getPieces(dossier = {}) {
  return PIECES.map((p) => ({
    ...p,
    obligatoire: typeof p.obligatoire === "function" ? p.obligatoire(dossier) : p.obligatoire,
  }));
}

export function completude(dossier = {}) {
  const requises = getPieces(dossier).filter((p) => p.obligatoire);
  const manquantes = requises.filter((p) => !dossier.pieces?.[p.id]);
  return {
    total: requises.length,
    fournies: requises.length - manquantes.length,
    manquantes,
    complet: manquantes.length === 0,
  };
}

export function ancienneteAnnees(dateEngagement) {
  if (!dateEngagement) return 0;
  const d = new Date(dateEngagement);
  const now = new Date();
  let years = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) years--;
  return Math.max(years, 0);
}

export function ancienneteDossier(d) {
  return d.dateEngagement ? ancienneteAnnees(d.dateEngagement) : Number(d.ancienneteAnnees) || 0;
}