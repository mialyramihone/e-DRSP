
export const DUREE_ECHELON_ANS = 2; 
export const DUREE_ANCIENNETE_CLASSE_ANS = 3; 
export const AGE_LIMITE_RETRAITE = 60;

export const FENETRE_ALERTE_ECHELON_JOURS = 60;
export const FENETRE_ALERTE_CLASSE_JOURS = 60;
export const FENETRE_ALERTE_RETRAITE_JOURS = 21;

export const DOCUMENTS_REQUIS = {
  echelon: [
    "Projet d'arrêté d'avancement d'échelon",
    "Dernier arrêté de nomination / reclassement de l'agent",
    "Fiche individuelle actualisée",
  ],
  classe: [
    "Fiche de proposition d'inscription au tableau annuel",
    "Notations des 2 dernières années (art. 42-44)",
    "Avis de la Commission Administrative Paritaire (CAP)",
    "Dernier arrêté de nomination dans la classe actuelle",
  ],
  retraite: [
    "Extrait d'acte de naissance",
    "État des services / relevé de carrière complet",
    "Trois derniers bulletins de solde",
    "Fiche familiale d'état civil (ayants droit)",
    "Dossier de demande de pension (CPR / CNaPS selon régime)",
    "Projet d'arrêté de mise à la retraite",
  ],
};

export const LABELS_TYPE = {
  echelon: "Avancement d'échelon",
  classe: "Avancement de classe (tableau annuel)",
  retraite: "Départ à la retraite",
};

function joursRestants(date) {
  if (!date) return null;
  return Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

function ajouterAns(dateStr, ans) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  d.setFullYear(d.getFullYear() + ans);
  return d;
}

export function getNotificationsEchelon(agents = []) {
  return agents
    .map((a) => {
      const echeance = ajouterAns(a.dateDernierAvancementEchelon, DUREE_ECHELON_ANS);
      const jours = joursRestants(echeance);
      return { agent: a, echeance, jours };
    })
    .filter((n) => n.jours !== null && n.jours <= FENETRE_ALERTE_ECHELON_JOURS)
    .map((n) => ({
      type: "echelon",
      agentId: n.agent.id,
      nom: `${n.agent.nom ?? ""} ${n.agent.prenom ?? ""}`.trim(),
      echeance: n.echeance,
      jours: n.jours,
      statut: n.jours <= 0 ? "eligible" : "a_venir",
      documents: DOCUMENTS_REQUIS.echelon,
    }))
    .sort((a, b) => a.jours - b.jours);
}


export function getNotificationsClasse(agents = []) {
  return agents
    .map((a) => {
      const echeance = ajouterAns(a.dateAncienneteEchelon, DUREE_ANCIENNETE_CLASSE_ANS);
      const jours = joursRestants(echeance);
      return { agent: a, echeance, jours };
    })
    .filter((n) => n.jours !== null && n.jours <= FENETRE_ALERTE_CLASSE_JOURS)
    .map((n) => ({
      type: "classe",
      agentId: n.agent.id,
      nom: `${n.agent.nom ?? ""} ${n.agent.prenom ?? ""}`.trim(),
      echeance: n.echeance,
      jours: n.jours,
      statut: n.jours <= 0 ? "eligible" : "a_venir",
      documents: DOCUMENTS_REQUIS.classe,
    }))
    .sort((a, b) => a.jours - b.jours);
}


export function getNotificationsRetraite(agents = []) {
  return agents
    .map((a) => {
      if (!a.dateNaissance) return null;
      const d = new Date(a.dateNaissance);
      d.setFullYear(d.getFullYear() + AGE_LIMITE_RETRAITE);
      return { agent: a, echeance: d, jours: joursRestants(d) };
    })
    .filter((n) => n && n.jours !== null && n.jours <= FENETRE_ALERTE_RETRAITE_JOURS)
    .map((n) => ({
      type: "retraite",
      agentId: n.agent.id,
      nom: `${n.agent.nom ?? ""} ${n.agent.prenom ?? ""}`.trim(),
      echeance: n.echeance,
      jours: n.jours,
      statut: n.jours <= 0 ? "eligible" : "a_venir",
      documents: DOCUMENTS_REQUIS.retraite,
    }))
    .sort((a, b) => a.jours - b.jours);
}