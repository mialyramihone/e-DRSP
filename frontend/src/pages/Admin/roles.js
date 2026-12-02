export const ROLES = [
  { key: "directeur", label: "Directeur" },
  { key: "chef_rh", label: "Chef RH" },
  { key: "responsable_RH", label: "Responsable RH" },
  { key: "chef_saf", label: "Chef SAF" },
  { key: "consultation", label: "Consultation" },
];

export const MODULES = [
  { key: "personnel", label: "Personnel" },
  { key: "affectation", label: "Affectation" },
  { key: "mutation", label: "Mutation" },
  { key: "integration", label: "Intégration" },
  { key: "titularisation", label: "Titularisation" },
  { key: "avancement", label: "Avancement" },
  { key: "conges", label: "Congés" },
  { key: "ordre_national", label: "Ordre National" },
  { key: "pension", label: "Pension" },
  { key: "rapports", label: "Rapports" },
];

export const ACTIONS = [
  { key: "voir", label: "Voir" },
  { key: "creer", label: "Créer" },
  { key: "modifier", label: "Modifier" },
  { key: "supprimer", label: "Supprimer" },
  { key: "valider", label: "Valider" },
];

export function labelRole(key) {
  return ROLES.find((r) => r.key === key)?.label || key;
}