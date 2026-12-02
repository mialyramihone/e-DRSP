
const PIECES_COMMUNES = [
  { id: "cin", label: "Copie de la CIN" },
  { id: "acte_naissance", label: "Acte de naissance" },
  { id: "etat_services", label: "État de services" },
  { id: "dernier_bulletin", label: "Dernier bulletin de solde" },
];

export const TYPES_DOSSIER = [
  {
    valeur: "limite_age",
    label: "Retraite pour limite d'âge",
    description: "Agent ayant atteint la limite d'âge (60 ans)",
    pieces: [
      ...PIECES_COMMUNES,
      { id: "dernier_arrete", label: "Dernier arrêté de situation administrative" },
      { id: "attestation_cessation", label: "Attestation de cessation de service" },
    ],
  },
  {
    valeur: "anticipee",
    label: "Retraite anticipée",
    description: "Sur demande : ancienneté (25 ans), proportionnelle (15 ans) ou 45-55 ans",
    minAnnees: 15,
    pieces: [
      ...PIECES_COMMUNES,
      { id: "demande", label: "Demande de mise à la retraite de l'agent" },
      { id: "dernier_arrete", label: "Dernier arrêté de situation administrative" },
    ],
  },
  {
    valeur: "office_sante",
    label: "Retraite d'office pour raison de santé",
    description: "Inaptitude définitive constatée médicalement",
    pieces: [
      ...PIECES_COMMUNES,
      { id: "certificat_medical", label: "Certificat médical d'inaptitude" },
      { id: "avis_commission", label: "Avis de la commission médicale" },
      { id: "dernier_arrete", label: "Dernier arrêté de situation administrative" },
    ],
  },
  {
    valeur: "releve_services",
    label: "Relevé de services (retraités ou décédés)",
    description: "Établissement du relevé pour un agent retraité ou décédé",
    avecSituation: true,
    pieces: [
      { id: "cin", label: "Copie de la CIN (agent ou ayant droit)" },
      { id: "acte_naissance", label: "Acte de naissance" },
      { id: "etat_services", label: "État de services" },
      { id: "arrete_retraite", label: "Arrêté de mise à la retraite (si retraité)" },
      { id: "acte_deces", label: "Acte de décès (si décédé)" },
      { id: "pieces_ayant_droit", label: "Pièces justificatives de l'ayant droit (si décédé)" },
    ],
  },
];

export const getType = (valeur) => TYPES_DOSSIER.find((t) => t.valeur === valeur);