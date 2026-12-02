export const API_AGENTS = "/agents";
export const API_MOUVEMENTS = "/mouvements-personnel";

export const MODES = {
  affectation: {
    label: "Affectation",
    type: "affectation",
    titre: "Affectation des agents",
    sousTitre: "Décret n°2004-841 — Désignation d'un fonctionnaire à un poste",
    icone: "exchange",
  },
  mutation: {
    label: "Mutation",
    type: "mutation",
    titre: "Gestion des mutations",
    sousTitre: "Changement d'affectation des agents — Décret n°2004-841",
    icone: "arrows",
  },
};

export const MOTIFS = [
  { value: "necessites_service", label: "Nécessités de service" },
  { value: "redeploiement_personnel", label: "Redéploiement du personnel" },
  { value: "anciennete_poste", label: "Ancienneté au poste" },
  { value: "profil", label: "Profil de l'agent" },
  { value: "age", label: "Âge" },
  { value: "evaluation", label: "Évaluation de l'agent" },
  { value: "rapprochement_epoux", label: "Rapprochement des époux (art. 9)" },
  { value: "rotation_periodique", label: "Rotation périodique (art. 13)" },
];

export const BASES_JURIDIQUES = [
  { value: "decision_reglementaire", label: "Décision réglementaire — poste ordinaire" },
  { value: "decret", label: "Décret en Conseil des Ministres — haut emploi" },
  { value: "arrete", label: "Arrêté du Ministre / Chef d'Institution — haut emploi" },
];

export const STATUTS = [
  { value: "proposee", label: "Proposée" },
  { value: "validee", label: "Validée" },
  { value: "notifiee", label: "Notifiée" },
  { value: "rejoint", label: "Poste rejoint" },
  { value: "absence_irreguliere", label: "Absence irrégulière" },
  { value: "refusee", label: "Refusée" },
];

export const STATUT_STYLES = {
  proposee: "bg-gray-100 text-gray-600",
  validee: "bg-blue-100 text-blue-700",
  notifiee: "bg-yellow-100 text-yellow-700",
  rejoint: "bg-green-100 text-green-700",
  absence_irreguliere: "bg-red-100 text-red-700",
  refusee: "bg-red-100 text-red-700",
};

export const DELAI_REJOINTE_JOURS = 15;

export const emptyGeo = {
  region: "HAUTE MATSIATRA",
  district: "",
  commune: "",
  nomFS: "",
  typeFS: "",
  service: "",
};

export const emptyForm = {
  agent_id: "",
  geographique: emptyGeo,
  nouvelle_fonction: "",
  base_juridique: "decision_reglementaire",
  motif: "",
  motif_detail: "",
  numero_decision: "",
  date_decision: "",
  date_notification: "",
  voeu_agent_pris_en_compte: false,
  rapprochement_epoux: false,
  credit_disponible: false,
  tient_compte_vacances_scolaires: false,
  indemnite_transport: "",
  indemnite_demenagement: "",
  indemnite_eloignement: "",
  observations: "",
};

export function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("fr-FR");
}

export function toInputDate(d) {
  if (!d) return "";
  return String(d).slice(0, 10);
}