import React, { useState, useEffect } from "react";
import { FaLayerGroup, FaSearch, FaStar } from "react-icons/fa";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

// Réf. art. 46 : hiérarchie uniforme à quatre classes :
// classe exceptionnelle (2 échelons), principalat (3), première classe (3),
// deuxième classe (3).
// Réf. art. 49 : après 2 ans dans l'échelon le plus élevé de la classe
// exceptionnelle, l'agent bénéficie de l'indice immédiatement supérieur dans
// le cadre et l'échelle immédiatement supérieure — sauf Cadre A Échelle A1,
// qui bénéficie d'une majoration de 100 points tous les deux ans, plafonnée
// à 500 points.
const CLASSES = [
  { nom: "Deuxième classe", echelons: 3 },
  { nom: "Première classe", echelons: 3 },
  { nom: "Principalat", echelons: 3 },
  { nom: "Classe exceptionnelle", echelons: 2 },
];

export default function Classe() {
  const [avancements, setAvancements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchAvancements();
  }, []);

  async function fetchAvancements() {
    setLoading(true);
    try {
      const res = await fetch("/api/avancement/classes");
      setAvancements(await res.json());
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  const filtres = avancements.filter((a) =>
    `${a.agent?.nom ?? ""} ${a.agent?.prenom ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
          <FaLayerGroup className="text-green-700" />
          Avancements de classe
        </h1>
        <p className="text-sm text-gray-500">
          Loi n°2003-011, art. 46, 49 — consultation des avancements actés
          (résultat du tableau annuel)
        </p>
      </div>

      <div className="bg-white rounded-xl shadow p-4 grid grid-cols-2 lg:grid-cols-4 gap-3 text-center text-sm">
        {CLASSES.map((c) => (
          <div key={c.nom} className="border border-gray-100 rounded-lg p-3">
            <p className="font-medium text-green-800">{c.nom}</p>
            <p className="text-gray-500 text-xs">{c.echelons} échelons</p>
          </div>
        ))}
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
              <th className="text-left px-4 py-3">Ancienne classe</th>
              <th className="text-left px-4 py-3">Nouvelle classe</th>
              <th className="text-left px-4 py-3">Date d'effet</th>
              <th className="text-left px-4 py-3">Cas particulier</th>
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
                  Aucun avancement de classe enregistré
                </td>
              </tr>
            )}
            {filtres.map((a) => (
              <tr key={a.id} className="border-t border-gray-100">
                <td className="px-4 py-3">
                  {a.agent?.nom} {a.agent?.prenom}
                </td>
                <td className="px-4 py-3">{a.ancienneClasse}</td>
                <td className="px-4 py-3">{a.nouvelleClasse}</td>
                <td className="px-4 py-3">{a.dateEffet}</td>
                <td className="px-4 py-3">
                  {a.art49 && (
                    <span className="flex items-center gap-1 text-xs text-amber-700">
                      <FaStar />
                      {a.cadreEchelle === "A-A1"
                        ? "Cadre A/A1 : +100 pts / 2 ans (plafond 500)"
                        : "Indice supérieur, cadre/échelle sup. (art. 49)"}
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