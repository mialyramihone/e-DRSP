import React, { useState, useEffect } from "react";
import {
  FaLayerGroup,
  FaGavel,
  FaCalendarAlt,
  FaHourglassHalf,
  FaMedal,
  FaExchangeAlt,
  FaUserClock,
  FaHistory,
} from "react-icons/fa";

// Réf. utilisé dans tous les modules RH pour éviter la duplication de la
// logique d'historique (auparavant un Historique.jsx par module).
const CONFIG_TYPE = {
  avancement: { icone: FaLayerGroup, couleur: "text-green-700", bg: "bg-green-100", label: "Avancement" },
  discipline: { icone: FaGavel, couleur: "text-red-700", bg: "bg-red-100", label: "Discipline" },
  conges: { icone: FaCalendarAlt, couleur: "text-blue-700", bg: "bg-blue-100", label: "Congés" },
  pension: { icone: FaHourglassHalf, couleur: "text-purple-700", bg: "bg-purple-100", label: "Pension" },
  ordreNational: { icone: FaMedal, couleur: "text-amber-700", bg: "bg-amber-100", label: "Ordre National" },
  positions: { icone: FaExchangeAlt, couleur: "text-gray-700", bg: "bg-gray-100", label: "Positions" },
  titularisation: { icone: FaUserClock, couleur: "text-teal-700", bg: "bg-teal-100", label: "Titularisation" },
  tous: { icone: FaHistory, couleur: "text-green-700", bg: "bg-green-100", label: "Historique complet" },
};

/**
 * HistoriqueAgent
 * Frise chronologique réutilisable pour un agent donné. Remplace les
 * Historique.jsx dupliqués dans Personnel, Avancement, OrdreNational et
 * Pension.
 *
 * Props :
 * - agentId : identifiant de l'agent (obligatoire)
 * - type    : "avancement" | "discipline" | "conges" | "pension" |
 *             "ordreNational" | "positions" | "titularisation" | "tous"
 *             ("tous" agrège toutes les catégories, utile pour la fiche
 *             agent dans Personnel/Dossier.jsx)
 */
export default function HistoriqueAgent({ agentId, type = "tous" }) {
  const [evenements, setEvenements] = useState([]);
  const [loading, setLoading] = useState(true);
  const config = CONFIG_TYPE[type] || CONFIG_TYPE.tous;
  const Icone = config.icone;

  useEffect(() => {
    if (agentId) fetchHistorique();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agentId, type]);

  async function fetchHistorique() {
    setLoading(true);
    try {
      const res = await fetch(`/api/historique/${type}/${agentId}`);
      const data = await res.json();
      setEvenements(data);
    } catch (e) {
      console.error("Erreur de chargement de l'historique", e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="font-semibold text-gray-700 flex items-center gap-2 mb-4">
        <Icone className={config.couleur} />
        {config.label}
      </h2>

      {loading && <p className="text-sm text-gray-400">Chargement...</p>}

      {!loading && evenements.length === 0 && (
        <p className="text-sm text-gray-400">Aucun événement enregistré</p>
      )}

      {!loading && evenements.length > 0 && (
        <ol className="relative border-l-2 border-gray-100 ml-3 space-y-6">
          {evenements.map((e) => {
            const c = CONFIG_TYPE[e.categorie] || config;
            const IconeEvenement = c.icone;
            return (
              <li key={e.id} className="ml-4">
                <span
                  className={`absolute -left-2.25 flex items-center justify-center w-4 h-4 rounded-full ${c.bg}`}
                >
                  <IconeEvenement className={`${c.couleur} text-[8px]`} />
                </span>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-800">{e.titre}</p>
                  <span className="text-xs text-gray-400">{e.date}</span>
                </div>
                {e.description && (
                  <p className="text-sm text-gray-500 mt-0.5">{e.description}</p>
                )}
                {e.reference && (
                  <p className="text-xs text-gray-400 mt-0.5">Réf. {e.reference}</p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}