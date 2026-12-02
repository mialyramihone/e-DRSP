function parseDate(s) {
  if (!s) return null;
  const [y, m, j] = String(s).slice(0, 10).split("-").map(Number);
  if (!y || !m || !j) return null;
  return new Date(y, m - 1, j);
}

function categorieDe(d) {
  if (d.categorieLabel) return d.categorieLabel;
  const t = d.type || "";
  if (t.startsWith("Congé")) return "Congés";
  if (t.startsWith("Permission")) return "Permissions d'absence";
  if (t.startsWith("Autorisation")) return "Autorisations d'absence";
  return d.categorie || "—";
}

const pick = (d, ...keys) => {
  for (const k of keys) if (d[k] !== undefined && d[k] !== null && d[k] !== "") return d[k];
  return null;
};

export function enrichir(demandes) {
  return demandes.map((d) => {
    const debut = parseDate(d.dateDebut);
    let fin = parseDate(d.dateFin);
    if (!fin && debut && d.nombreJours) {
      fin = new Date(debut);
      fin.setDate(fin.getDate() + Math.max(1, Math.ceil(Number(d.nombreJours))) - 1);
    }
    const restants = pick(d, "joursRestants", "jours_restants");
    return {
      ...d,
      _debut: debut,
      _fin: fin,
      _categorie: categorieDe(d),
      _annee: pick(d, "annee", "anneeConcernee", "annee_concernee") ?? (debut ? debut.getFullYear() : null),
      _droit: pick(d, "joursDroit", "jours_droit", "nombreJoursAnnee", "droitAnnuel"),
      _restants: restants !== null ? Number(restants) : null,
    };
  });
}

export const formatDate = (d) => (d ? d.toLocaleDateString("fr-FR") : "—");