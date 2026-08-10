import {
  TYPES_PENSION,
  AGE_LIMITE_SERVICE,
  PLAFOND_INDEMNITE_INSTALLATION_MOIS,
  SECOURS_DECES_MOIS_SOLDE
} from "../constants/pension"

/**
 * Âge actuel à partir de la date de naissance
 */
export function calculerAge(dateNaissance, dateReference = new Date()) {
  const naissance = new Date(dateNaissance)
  let age = dateReference.getFullYear() - naissance.getFullYear()
  const moisDiff = dateReference.getMonth() - naissance.getMonth()
  if (moisDiff < 0 || (moisDiff === 0 && dateReference.getDate() < naissance.getDate())) {
    age -= 1
  }
  return age
}

/**
 * Années de service effectif depuis la date d'entrée en fonction
 */
export function calculerAnneesService(dateEntreeFonction, dateReference = new Date()) {
  const debut = new Date(dateEntreeFonction)
  const diffMs = dateReference - debut
  return diffMs / (1000 * 60 * 60 * 24 * 365.25)
}

/**
 * Détermine tous les types de départ auxquels l'agent est éligible
 * en fonction de son âge et de son ancienneté (Art. 75)
 */
export function determinerEligibilites(agent, dateReference = new Date()) {
  const age = calculerAge(agent.dateNaissance, dateReference)
  const annees = calculerAnneesService(agent.dateEntreeFonction, dateReference)

  const eligibilites = []

  if (annees >= TYPES_PENSION.anciennete.conditionAnneesMin) {
    eligibilites.push("anciennete")
  }

  if (annees >= TYPES_PENSION.proportionnelle.conditionAnneesMin) {
    eligibilites.push("proportionnelle")
  }

  const cond = TYPES_PENSION.compensatoire
  if (age >= cond.conditionAgeMin && age <= cond.conditionAgeMax && annees < cond.conditionAnneesMax) {
    eligibilites.push("compensatoire")
  }

  if (age >= AGE_LIMITE_SERVICE) {
    eligibilites.push("office_limite_age")
  }

  return { age, annees: Math.floor(annees), eligibilites }
}

/**
 * Indemnité d'installation (Art. 75 al. 4)
 * Proportionnelle aux années de service, plafonnée à 12 mois du dernier salaire
 * Hypothèse de calcul : 1 mois de salaire par tranche de ~2,5 ans de service (ajustable),
 * plafonné au maximum légal de 12 mois.
 */
export function calculerIndemniteInstallation(anneesService, dernierSalaire) {
  const moisParAnnee = 12 / 30 // hypothèse : 30 ans de service = 12 mois plein (à ajuster selon décret réel)
  const moisDus = Math.min(anneesService * moisParAnnee, PLAFOND_INDEMNITE_INSTALLATION_MOIS)
  return {
    moisDus: Number(moisDus.toFixed(2)),
    montant: Math.round(moisDus * dernierSalaire)
  }
}

/**
 * Secours décès (Art. 37) : forfaitaire, 12 mois de solde
 */
export function calculerSecoursDeces(dernierSalaire) {
  return SECOURS_DECES_MOIS_SOLDE * dernierSalaire
}

/**
 * Nombre d'années restantes avant la limite d'âge de 60 ans
 */
export function anneesAvantLimiteAge(dateNaissance, dateReference = new Date()) {
  const age = calculerAge(dateNaissance, dateReference)
  return Math.max(AGE_LIMITE_SERVICE - age, 0)
}