import React, { useState, useEffect } from "react";
import { FaFolderOpen, FaSearch } from "react-icons/fa";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

const STATUTS = ["Déclaré", "En instruction", "Validé", "Rejeté"];

export default function Dossiers() {
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("");

  useEffect(() => {
    fetchDossiers();
  }, []);

  async function fetchDossiers() {
    setLoading(true);
    try {
      const res = await fetch("/api/integration/candidats");
      setDossiers(await res.json());
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatut(id, statut) {
    try {
      const res = await fetch(`/api/integration/candidats/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statut }),
      });
      const updated = await res.json();
      setDossiers((prev) => prev.map((d) => (d.id === id ? updated : d)));
    } catch (e) {
      console.error("Erreur de mise à jour", e);
    }
  }

  const filtres = dossiers.filter((d) => {
    const matchSearch = `${d.nom ?? ""} ${d.prenom ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchStatut = !filtreStatut || d.statut === filtreStatut;
    return matchSearch && matchStatut;
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
          <FaFolderOpen className="text-green-700" />
          Dossiers d'intégration
        </h1>
        <p className="text-sm text-gray-500">
          Suivi de l'instruction des dossiers déclarés (art. 18)
        </p>
      </div>

      <div className="bg-white rounded-xl shadow p-4 flex flex-col lg:flex-row gap-3">
        <div className="flex items-center gap-2 flex-1">
          <FaSearch className="text-gray-400" />
          <input
            className={inputBase}
            placeholder="Rechercher un agent..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className={`${inputBase} lg:w-56`}
          value={filtreStatut}
          onChange={(e) => setFiltreStatut(e.target.value)}
        >
          <option value="">Tous les statuts</option>
          {STATUTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Département</th>
              <th className="text-left px-4 py-3">Poste budgétaire</th>
              <th className="text-left px-4 py-3">Statut</th>
              <th className="px-4 py-3"></th>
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
                  Aucun dossier trouvé
                </td>
              </tr>
            )}
            {filtres.map((d) => (
              <tr key={d.id} className="border-t border-gray-100">
                <td className="px-4 py-3">
                  {d.nom} {d.prenom}
                </td>
                <td className="px-4 py-3">{d.departementEmployeur}</td>
                <td className="px-4 py-3">
                  {d.posteBudgetaireDisponible ? "Disponible" : "Indisponible"}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      d.statut === "Validé"
                        ? "bg-green-100 text-green-800"
                        : d.statut === "Rejeté"
                        ? "bg-red-100 text-red-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {d.statut || "Déclaré"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {d.statut !== "Validé" && d.statut !== "Rejeté" && (
                    <button
                      onClick={() => updateStatut(d.id, "En instruction")}
                      className="text-green-700 hover:text-green-900 text-xs"
                    >
                      Passer en instruction
                    </button>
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