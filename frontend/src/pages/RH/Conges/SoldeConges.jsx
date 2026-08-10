import React, { useState, useEffect } from "react";
import { FaWallet, FaSearch, FaInfoCircle } from "react-icons/fa";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

const JOURS_PAR_MOIS = 2.5;

async function parseErreur(res) {
  try {
    const body = await res.json();
    return body.message || "Une erreur est survenue.";
  } catch {
    return "Une erreur est survenue.";
  }
}

export default function SoldeConges() {
  const [soldes, setSoldes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchSoldes();
  }, []);

  async function fetchSoldes() {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/conges/soldes", {
        headers: { Accept: "application/json" },
        credentials: "include",
      });
      if (!res.ok) throw new Error(await parseErreur(res));
      setSoldes(await res.json());
    } catch (e) {
      console.error("Erreur de chargement", e);
      setLoadError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const filtres = soldes.filter((s) =>
    `${s.agent?.nom ?? ""} ${s.agent?.prenom ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
          <FaWallet className="text-green-700" />
          Solde des congés
        </h1>
        <p className="text-sm text-gray-500">
          Loi n°2003-011, art. 64 — {JOURS_PAR_MOIS} jours / mois de service
          effectif, cumulable
        </p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-2 text-sm text-blue-900">
        <FaInfoCircle className="mt-0.5 shrink-0" />
        <p>
          Si l'agent n'a pas pu jouir de son congé en raison des nécessités
          de service, une indemnité compensatrice de congé non pris lui est
          due avant sa cessation définitive de fonctions (art. 64 al. 4).
        </p>
      </div>

      {loadError && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-4">
          {loadError}
        </div>
      )}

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
              <th className="text-left px-4 py-3">Ancienneté cumulée</th>
              <th className="text-left px-4 py-3">Jours acquis</th>
              <th className="text-left px-4 py-3">Jours pris</th>
              <th className="text-left px-4 py-3">Reliquat</th>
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
            {!loading && !loadError && filtres.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                  Aucune donnée de solde disponible
                </td>
              </tr>
            )}
            {filtres.map((s) => (
              <tr key={s.agent?.id} className="border-t border-gray-100">
                <td className="px-4 py-3">
                  {s.agent?.nom} {s.agent?.prenom}
                </td>
                <td className="px-4 py-3">{s.moisServiceEffectif} mois</td>
                <td className="px-4 py-3">{s.joursAcquis?.toFixed(1)}</td>
                <td className="px-4 py-3">{s.joursPris?.toFixed(1)}</td>
                <td className="px-4 py-3 font-medium">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      s.reliquat > 30
                        ? "bg-amber-100 text-amber-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {s.reliquat?.toFixed(1)} j
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}