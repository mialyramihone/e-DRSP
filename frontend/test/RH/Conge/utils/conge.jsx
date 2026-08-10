const DOTATION_ANNUELLE = 30 

export function calculerJoursConsommesAnnee(im, conges, annee = new Date().getFullYear()) {
  return conges
    .filter((c) => {
      if (c.im !== im || c.type !== "annuel" || c.statut === "Rejeté") return false
      const anneeConge = c.dateDepart
        ? new Date(c.dateDepart).getFullYear()
        : c.auTitreAnnee
      return Number(anneeConge) === Number(annee)
    })
    .reduce((total, c) => total + parseFloat(c.nombreJours || 0), 0)
}

export function calculerDotationAnnee(dateEntreeFonction, annee = new Date().getFullYear()) {
  const debut = new Date(dateEntreeFonction)
  const anneeEntree = debut.getFullYear()

  if (annee < anneeEntree) return 0
  if (annee > anneeEntree) return DOTATION_ANNUELLE

  const moisRestants = 12 - debut.getMonth()
  return Math.min(moisRestants * 2.5, DOTATION_ANNUELLE)
}

export function calculerReliquat(agent, conges, annee = new Date().getFullYear()) {
  if (!agent?.dateEntreeFonction) return 0
  const dotation = calculerDotationAnnee(agent.dateEntreeFonction, annee)
  const consommes = calculerJoursConsommesAnnee(agent.im, conges, annee)
  return Math.max(dotation - consommes, 0)
}