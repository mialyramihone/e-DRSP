import React, { useState, useEffect } from "react";
import { FaLayerGroup } from "react-icons/fa";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

export default function Avancements() {
  const [donnees, setDonnees] = useState(null);
  const [loading, setLoading] = useState(true);
  const [annee, setAnnee] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchAvancements();
  }, [annee]);

  async function fetchAvancements() {
    setLoading(true);
    try {
      const res = await fetch(`/api/rapports/avancements?annee=${annee}`);
      setDonnees(await res.json());
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
            <FaLayerGroup className="text-green-700" />
            Avancements
          </h1>
          <p className="text-sm text-gray-500">
            Échelon (art. 47) et classe (art. 48) — année {annee}
          </p>
        </div>
        <select
          className={`${inputBase} lg:w-40`}
          value={annee}
          onChange={(e) => setAnnee(Number(e.target.value))}
        >
          {[0, 1, 2, 3].map((offset) => {
            const a = new Date().getFullYear() - offset;
            return (
              <option key={a} value={a}>
                {a}
              </option>
            );
          })}
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Chargement...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-2xl font-bold text-gray-800">
              {donnees?.echelonsValides ?? 0}
            </p>
            <p className="text-sm text-gray-500">Avancements d'échelon validés</p>
          </div>
          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-2xl font-bold text-gray-800">
              {donnees?.inscriptionsTableau ?? 0}
            </p>
            <p className="text-sm text-gray-500">Inscriptions au tableau annuel</p>
          </div>
          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-2xl font-bold text-gray-800">
              {donnees?.classesActees ?? 0}
            </p>
            <p className="text-sm text-gray-500">Avancements de classe actés</p>
          </div>
          <div className="bg-white rounded-xl shadow p-5">
            <p className="text-2xl font-bold text-gray-800">
              {donnees?.notationsEnAttente ?? 0}
            </p>
            <p className="text-sm text-gray-500">Notations annuelles en attente</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Classe</th>
              <th className="text-left px-4 py-3">Effectif</th>
            </tr>
          </thead>
          <tbody>
            {donnees?.parClasse?.length ? (
              donnees.parClasse.map((c) => (
                <tr key={c.nom} className="border-t border-gray-100">
                  <td className="px-4 py-3">{c.nom}</td>
                  <td className="px-4 py-3">{c.effectif}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={2} className="px-4 py-6 text-center text-gray-400">
                  Aucune donnée disponible
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}