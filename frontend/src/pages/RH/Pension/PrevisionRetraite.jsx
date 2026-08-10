import React, { useState, useEffect } from "react";
import {
  FaHourglassHalf,
  FaSearch,
  FaCheckCircle,
  FaExclamationTriangle,
} from "react-icons/fa";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

// Réf. art. 75 : nul ne peut servir en qualité de fonctionnaire à partir de
// 60 ans (limite d'âge). Sur demande, l'agent peut être admis à la retraite :
// 1) d'ancienneté après 25 ans de services effectifs, quel que soit l'âge ;
// 2) proportionnelle après 15 ans de services effectifs, quel que soit l'âge ;
// 3) entre 45 et 55 ans s'il n'a pas 15 ans de services effectifs, avec
//    traitement compensateur fixé par décret.
// Dans tous les cas, jouissance immédiate de la pension (régimes 1 et 2).
const AGE_LIMITE = 60;
const ANCIENNETE_MIN = 25;
const PROPORTIONNELLE_MIN = 15;
const AGE_COMPENSATEUR_MIN = 45;
const AGE_COMPENSATEUR_MAX = 55;

function calculerAge(dateNaissance) {
  if (!dateNaissance) return null;
  const naissance = new Date(dateNaissance);
  const aujourdHui = new Date();
  let age = aujourdHui.getFullYear() - naissance.getFullYear();
  const m = aujourdHui.getMonth() - naissance.getMonth();
  if (m < 0 || (m === 0 && aujourdHui.getDate() < naissance.getDate())) age--;
  return age;
}

function dateLimiteAge(dateNaissance) {
  if (!dateNaissance) return null;
  const d = new Date(dateNaissance);
  d.setFullYear(d.getFullYear() + AGE_LIMITE);
  return d;
}

function evaluerEligibilite(agent) {
  const age = calculerAge(agent.dateNaissance);
  const annees = agent.anneesServiceEffectif ?? 0;
  return {
    age,
    ancienneteEligible: annees >= ANCIENNETE_MIN,
    proportionnelleEligible: annees >= PROPORTIONNELLE_MIN,
    compensateurEligible:
      age !== null &&
      age >= AGE_COMPENSATEUR_MIN &&
      age <= AGE_COMPENSATEUR_MAX &&
      annees < PROPORTIONNELLE_MIN,
    limiteAgeAtteinte: age !== null && age >= AGE_LIMITE,
  };
}

export default function PrevisionRetraite() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchAgents();
  }, []);

  async function fetchAgents() {
    setLoading(true);
    try {
      const res = await fetch("/api/pension/previsions");
      setAgents(await res.json());
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  const enrichis = agents
    .map((a) => ({ ...a, eligibilite: evaluerEligibilite(a), dateLimite: dateLimiteAge(a.dateNaissance) }))
    .filter((a) =>
      `${a.nom ?? ""} ${a.prenom ?? ""}`.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => (a.eligibilite.age ?? 0) < (b.eligibilite.age ?? 0) ? 1 : -1);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
          <FaHourglassHalf className="text-green-700" />
          Prévision retraite
        </h1>
        <p className="text-sm text-gray-500">
          Loi n°2003-011, art. 75 — trois régimes distincts : ancienneté (25
          ans), proportionnelle (15 ans), ou 45-55 ans avec traitement
          compensateur
        </p>
      </div>

      <div className="bg-white rounded-xl shadow p-4 flex items-center gap-2">
        <FaSearch className="text-gray-400" />
        <input
          className={inputBase}
          placeholder="Rechercher un agent..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Âge</th>
              <th className="text-left px-4 py-3">Ancienneté</th>
              <th className="text-left px-4 py-3">Limite d'âge (60 ans)</th>
              <th className="text-left px-4 py-3">Régimes éligibles</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                  Chargement...
                </td>
              </tr>
            )}
            {!loading && enrichis.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                  Aucun agent trouvé
                </td>
              </tr>
            )}
            {enrichis.map((a) => (
              <tr key={a.id} className="border-t border-gray-100">
                <td className="px-4 py-3">
                  {a.nom} {a.prenom}
                </td>
                <td className="px-4 py-3">{a.eligibilite.age ?? "—"} ans</td>
                <td className="px-4 py-3">{a.anneesServiceEffectif ?? 0} ans</td>
                <td className="px-4 py-3">
                  {a.eligibilite.limiteAgeAtteinte ? (
                    <span className="flex items-center gap-1 text-red-600 text-xs">
                      <FaExclamationTriangle /> Atteinte
                    </span>
                  ) : (
                    a.dateLimite?.toLocaleDateString("fr-FR")
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {a.eligibilite.ancienneteEligible && (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-800">
                        <FaCheckCircle /> Ancienneté (25 ans)
                      </span>
                    )}
                    {a.eligibilite.proportionnelleEligible &&
                      !a.eligibilite.ancienneteEligible && (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-800">
                          <FaCheckCircle /> Proportionnelle (15 ans)
                        </span>
                      )}
                    {a.eligibilite.compensateurEligible && (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-800">
                        <FaCheckCircle /> 45-55 ans (compensateur)
                      </span>
                    )}
                    {!a.eligibilite.ancienneteEligible &&
                      !a.eligibilite.proportionnelleEligible &&
                      !a.eligibilite.compensateurEligible && (
                        <span className="text-xs text-gray-400">
                          Aucun régime pour l'instant
                        </span>
                      )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}