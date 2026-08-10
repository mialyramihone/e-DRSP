import React, { useState, useEffect } from "react";
import { FaAward, FaSearch, FaStar } from "react-icons/fa";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

// Réf. art. 51 : la lettre de félicitation ministérielle donne droit, à
// titre exceptionnel, à la nomination ou à la promotion de l'agent dans
// l'Ordre National. Les autres récompenses (majoration/surclassement
// d'échelon, avancement immédiat de classe) sont accordées par arrêté du
// Ministre, sans droit à rappel de solde.
export default function Distinctions() {
  const [distinctions, setDistinctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchDistinctions();
  }, []);

  async function fetchDistinctions() {
    setLoading(true);
    try {
      const res = await fetch("/api/ordre-national/distinctions");
      setDistinctions(await res.json());
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  const filtres = distinctions.filter((d) =>
    `${d.agent?.nom ?? ""} ${d.agent?.prenom ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
          <FaAward className="text-green-700" />
          Distinctions accordées
        </h1>
        <p className="text-sm text-gray-500">
          Loi n°2003-011, art. 51 — récompenses actées par arrêté ministériel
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
              <th className="text-left px-4 py-3">Récompense</th>
              <th className="text-left px-4 py-3">Référence arrêté</th>
              <th className="text-left px-4 py-3">Date</th>
              <th className="text-left px-4 py-3">Ordre National</th>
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
            {!loading && filtres.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                  Aucune distinction accordée
                </td>
              </tr>
            )}
            {filtres.map((d) => (
              <tr key={d.id} className="border-t border-gray-100">
                <td className="px-4 py-3">
                  {d.agent?.nom} {d.agent?.prenom}
                </td>
                <td className="px-4 py-3">{d.typeRecompense}</td>
                <td className="px-4 py-3">{d.referenceArrete}</td>
                <td className="px-4 py-3">{d.dateArrete}</td>
                <td className="px-4 py-3">
                  {d.typeRecompense === "Lettre de félicitation ministérielle" &&
                    d.nominationOrdreNational && (
                      <span className="flex items-center gap-1 text-xs text-amber-700">
                        <FaStar /> Nomination/promotion dans l'Ordre National
                        (art. 51, à titre exceptionnel)
                      </span>
                    )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}