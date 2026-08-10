import React, { useState, useEffect } from "react";
import {
  FaLayerGroup,
  FaCheckCircle,
  FaExclamationTriangle,
  FaSearch,
} from "react-icons/fa";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

// Réf. art. 47 : avancement automatique d'échelon au bout de deux ans
// d'ancienneté dans l'échelon en cours. Contrairement à l'avancement de
// classe (soumis au tableau annuel et au mérite), celui-ci est de droit :
// pas d'avis CAP requis pour le déclencher.
const DUREE_ECHELON_ANS = 2;
const SEUIL_ALERTE_JOURS = 60;

function dateProchainEchelon(dateDernierAvancement) {
  if (!dateDernierAvancement) return null;
  const d = new Date(dateDernierAvancement);
  d.setFullYear(d.getFullYear() + DUREE_ECHELON_ANS);
  return d;
}

function joursRestants(date) {
  if (!date) return null;
  return Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export default function Echelon() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchAgents();
  }, []);

  async function fetchAgents() {
    setLoading(true);
    try {
      const res = await fetch("/api/avancement/echelons");
      setAgents(await res.json());
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  async function handleValider(id) {
    // L'avancement d'échelon est automatique (art. 47) : cette action
    // enregistre simplement la date d'effet et réinitialise le compteur.
    try {
      const res = await fetch(`/api/avancement/echelons/${id}/valider`, {
        method: "PATCH",
      });
      const updated = await res.json();
      setAgents((prev) => prev.map((a) => (a.id === id ? updated : a)));
    } catch (e) {
      console.error("Erreur de validation", e);
    }
  }

  const enrichis = agents
    .map((a) => {
      const prochaine = dateProchainEchelon(a.dateDernierAvancementEchelon);
      return { ...a, dateProchaine: prochaine, joursRestants: joursRestants(prochaine) };
    })
    .filter((a) =>
      `${a.nom ?? ""} ${a.prenom ?? ""}`.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => (a.joursRestants ?? 9999) - (b.joursRestants ?? 9999));

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
          <FaLayerGroup className="text-green-700" />
          Avancement d'échelon
        </h1>
        <p className="text-sm text-gray-500">
          Loi n°2003-011, art. 47 — automatique tous les deux ans d'ancienneté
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
              <th className="text-left px-4 py-3">Échelon actuel</th>
              <th className="text-left px-4 py-3">Dernier avancement</th>
              <th className="text-left px-4 py-3">Prochain avancement</th>
              <th className="text-left px-4 py-3">Délai</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  Chargement...
                </td>
              </tr>
            )}
            {!loading && enrichis.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  Aucun agent trouvé
                </td>
              </tr>
            )}
            {enrichis.map((a) => {
              const eligible = a.joursRestants !== null && a.joursRestants <= 0;
              const proche =
                a.joursRestants !== null &&
                a.joursRestants > 0 &&
                a.joursRestants <= SEUIL_ALERTE_JOURS;
              return (
                <tr key={a.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    {a.nom} {a.prenom}
                  </td>
                  <td className="px-4 py-3">{a.echelonActuel}</td>
                  <td className="px-4 py-3">{a.dateDernierAvancementEchelon}</td>
                  <td className="px-4 py-3">
                    {a.dateProchaine?.toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-4 py-3">
                    {eligible ? (
                      <span className="flex items-center gap-1 text-green-700">
                        <FaCheckCircle /> Éligible
                      </span>
                    ) : proche ? (
                      <span className="flex items-center gap-1 text-amber-700">
                        <FaExclamationTriangle /> {a.joursRestants} j
                      </span>
                    ) : (
                      `${a.joursRestants} j`
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {eligible && (
                      <button
                        onClick={() => handleValider(a.id)}
                        className="px-3 py-1 rounded-lg bg-green-700 hover:bg-green-800 text-white text-xs"
                      >
                        Valider
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}