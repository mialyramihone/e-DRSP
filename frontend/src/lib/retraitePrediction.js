export const AGE_LIMITE = 60;
export const RAPPEL_JOURS = 30;

export const ANCIENNETE_MIN = 25;
export const PROPORTIONNELLE_MIN = 15;
export const AGE_COMPENSATEUR_MIN = 45;
export const AGE_COMPENSATEUR_MAX = 55;

const JOUR_MS = 24 * 60 * 60 * 1000;

export const unwrap = (res) => {
  const d = res?.data?.data ?? res?.data;
  return Array.isArray(d) ? d : [];
};

export function addYears(date, n) {
  const d = new Date(date);
  d.setFullYear(d.getFullYear() + n);
  return d;
}

export function calculerAge(dateNaissance) {
  if (!dateNaissance) return null;
  const naissance = new Date(dateNaissance);
  const now = new Date();
  let age = now.getFullYear() - naissance.getFullYear();
  const m = now.getMonth() - naissance.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < naissance.getDate())) age--;
  return age;
}

export function joursRestants(date) {
  if (!date) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const cible = new Date(date);
  cible.setHours(0, 0, 0, 0);
  return Math.round((cible - today) / JOUR_MS);
}

export const formatDate = (d) => (d ? new Date(d).toLocaleDateString("fr-FR") : "—");

export function delaiLisible(jours) {
  if (jours === null || jours === undefined) return "";
  if (jours < 0) return `dépassée de ${-jours} j`;
  if (jours === 0) return "aujourd'hui";
  if (jours <= 90) return `dans ${jours} j`;
  const mois = Math.round(jours / 30.44);
  if (mois < 24) return `dans ${mois} mois`;
  const ans = Math.floor(jours / 365.25);
  const resteMois = Math.floor((jours - ans * 365.25) / 30.44);
  return resteMois ? `dans ${ans} ans ${resteMois} mois` : `dans ${ans} ans`;
}

function regime(agent, seuil, annees) {
  if (annees >= seuil) return { atteint: true, date: null };
  let date = null;
  if (agent.datePriseService) date = addYears(agent.datePriseService, seuil);
  else if (agent.anneesServiceEffectif !== undefined && agent.anneesServiceEffectif !== null)
    date = addYears(new Date(), seuil - annees);
  return { atteint: false, date };
}


export function predireRetraite(agent) {
  const age = calculerAge(agent.dateNaissance);
  const annees = Number(agent.anneesServiceEffectif) || 0;
  const dateLimite = agent.dateNaissance ? addYears(agent.dateNaissance, AGE_LIMITE) : null;
  const jours = joursRestants(dateLimite);

  let phase = "a_venir";
  if (jours !== null) {
    if (jours <= 0) phase = "atteinte";
    else if (jours <= RAPPEL_JOURS) phase = "rappel";
  }

  return {
    age,
    annees,
    dateLimite,
    jours,
    phase,
    anciennete: regime(agent, ANCIENNETE_MIN, annees),
    proportionnelle: regime(agent, PROPORTIONNELLE_MIN, annees),
    compensateur:
      age !== null &&
      age >= AGE_COMPENSATEUR_MIN &&
      age <= AGE_COMPENSATEUR_MAX &&
      annees < PROPORTIONNELLE_MIN,
  };
}

export function agentIdsAvecDossier(dossiers) {
  return new Set(
    dossiers
      .filter((d) => (d.statut || "En instruction") !== "Rejeté")
      .map((d) => d.agent?.id ?? d.agent_id)
      .filter(Boolean)
  );
}