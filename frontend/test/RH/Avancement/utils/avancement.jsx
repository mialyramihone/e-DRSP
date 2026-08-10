import { CLASSES, DUREE_ECHELON_ANNEES, DUREE_CLASSE_ANNEES } from "../constants/avancement"

function dateAvecAjoutAnnees(date, annees) {
  const d = new Date(date)
  d.setFullYear(d.getFullYear() + annees)
  return d
}

function ancienneteEnAnnees(dateDebut, dateReference = new Date()) {
  const debut = new Date(dateDebut)
  return (dateReference - debut) / (1000 * 60 * 60 * 24 * 365.25)
}

export function prochaineEcheanceEchelon(dateEchelonActuel) {
  return dateAvecAjoutAnnees(dateEchelonActuel, DUREE_ECHELON_ANNEES)
}

export function estAuDernierEchelon(classeId, echelonActuel) {
  const classe = CLASSES.find((c) => c.id === classeId)
  return classe ? echelonActuel >= classe.echelons : false
}

export function estEligibleAvancementClasse(agent, dateReference = new Date()) {
  if (!estAuDernierEchelon(agent.classeId, agent.echelonActuel)) return false
  return ancienneteEnAnnees(agent.dateEchelonActuel, dateReference) >= DUREE_CLASSE_ANNEES
}

export function classeSuperieure(classeId) {
  const classe = CLASSES.find((c) => c.id === classeId)
  if (!classe) return null
  return CLASSES.find((c) => c.ordre === classe.ordre + 1) || null
}

export function calculerStatutAvancement(agent, dateReference = new Date()) {
  const eligibleClasse = estEligibleAvancementClasse(agent, dateReference)
  const echeanceEchelon = prochaineEcheanceEchelon(agent.dateEchelonActuel)
  return {
    echeanceEchelon,
    echelonDu: echeanceEchelon <= dateReference,
    eligibleAvancementClasse: eligibleClasse,
    prochaineClasse: eligibleClasse ? classeSuperieure(agent.classeId) : null
  }
}