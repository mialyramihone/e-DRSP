
export const PIECES_PAR_DECISION = {
  Titularisation: [
    { id: "decision_stage", label: "Arrêté / décision de nomination en qualité de stagiaire", obligatoire: true },
    { id: "pv_prise_service", label: "Procès-verbal de prise de service", obligatoire: true },
    { id: "rapport_superieur", label: "Rapport d'appréciation du supérieur hiérarchique direct", obligatoire: true },
    { id: "fiche_notation", label: "Fiche de notation / évaluation du stagiaire", obligatoire: true },
    { id: "pv_cap", label: "Procès-verbal / avis de la CAP", obligatoire: true },
    { id: "attestation_assiduite", label: "Attestation d'assiduité", obligatoire: false },
  ],
  "Redoublement de stage": [
    { id: "rapport_superieur", label: "Rapport motivé du supérieur hiérarchique direct", obligatoire: true },
    { id: "pv_cap", label: "Procès-verbal / avis de la CAP", obligatoire: true },
    { id: "notification_motif", label: "Notification du motif à l'agent (accusé de réception)", obligatoire: true },
    { id: "affectation_nouveau_sup", label: "Désignation du nouveau supérieur hiérarchique", obligatoire: true },
  ],
  Licenciement: [
    { id: "rapport_circonstancie", label: "Rapport circonstancié", obligatoire: true },
    { id: "convocation_agent", label: "Convocation de l'agent / droit de réponse", obligatoire: true },
    { id: "pv_cap", label: "Procès-verbal / avis de la CAP", obligatoire: true },
    { id: "notification_agent", label: "Notification de la décision à l'agent", obligatoire: false },
  ],
};