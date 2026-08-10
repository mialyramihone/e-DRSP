import React, { useState, useEffect, useMemo } from "react";
import { FaWallet, FaSearch, FaInfoCircle, FaChevronLeft } from "react-icons/fa";
import api from "../../../lib/api";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

const JOURS_PAR_MOIS = 2.5;

const MOIS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

export default function SoldeConges() {
  const [soldes, setSoldes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    fetchSoldes();
  }, []);

  async function fetchSoldes() {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await api.get("/conges/soldes");
      setSoldes(res.data);
    } catch (e) {
      console.error("Erreur de chargement", e);
      setLoadError(e.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  }

  const filtres = soldes.filter((s) =>
    `${s.agent?.nom ?? ""} ${s.agent?.prenom ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const selected = useMemo(
    () => soldes.find((s) => s.agent?.id === selectedId) || null,
    [soldes, selectedId]
  );

  // Répartit l'accumulation sur les mois de service effectif, pour affichage calendrier
  const moisCalendrier = useMemo(() => {
    if (!selected) return [];
    const moisServis = Math.min(Math.round(selected.moisServiceEffectif || 0), 12);
    const anneeCourante = new Date().getFullYear();
    let cumulAcquis = 0;

    return MOIS.map((label, idx) => {
      const estServi = idx < moisServis;
      if (estServi) cumulAcquis += JOURS_PAR_MOIS;
      return {
        label,
        annee: anneeCourante,
        estServi,
        estMoisCourant: idx === new Date().getMonth(),
        cumulAcquis: estServi ? cumulAcquis : null,
      };
    });
  }, [selected]);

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

      {!selected && (
        <>
          <div className="bg-white rounded-xl shadow p-4 flex items-center gap-2">
            <FaSearch className="text-gray-400" />
            <input
              className={inputBase}
              placeholder="Rechercher un agent..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="bg-white rounded-xl shadow divide-y divide-gray-100">
            {loading && (
              <div className="px-4 py-6 text-center text-gray-400">
                Chargement...
              </div>
            )}
            {!loading && !loadError && filtres.length === 0 && (
              <div className="px-4 py-6 text-center text-gray-400">
                Aucune donnée de solde disponible
              </div>
            )}
            {filtres.map((s) => (
              <button
                key={s.agent?.id}
                onClick={() => setSelectedId(s.agent?.id)}
                className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-green-50 transition"
              >
                <span className="text-sm font-medium">
                  {s.agent?.nom} {s.agent?.prenom}
                </span>
                <span
                  className={`px-2 py-1 rounded-full text-xs ${
                    s.reliquat > 30
                      ? "bg-amber-100 text-amber-800"
                      : "bg-green-100 text-green-800"
                  }`}
                >
                  {s.reliquat?.toFixed(1)} j restants
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {selected && (
        <div className="space-y-4">
          <button
            onClick={() => setSelectedId(null)}
            className="flex items-center gap-2 text-sm text-green-700 hover:underline"
          >
            <FaChevronLeft /> Retour à la liste
          </button>

          <div className="bg-white rounded-xl shadow p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">
                {selected.agent?.nom} {selected.agent?.prenom}
              </h2>
              <p className="text-sm text-gray-500">
                {selected.moisServiceEffectif} mois de service effectif
              </p>
            </div>
            <div className="flex gap-3 text-sm">
              <div className="bg-gray-50 rounded-lg px-3 py-2 text-center">
                <div className="text-gray-400 text-xs">Acquis</div>
                <div className="font-semibold">{selected.joursAcquis?.toFixed(1)} j</div>
              </div>
              <div className="bg-gray-50 rounded-lg px-3 py-2 text-center">
                <div className="text-gray-400 text-xs">Pris</div>
                <div className="font-semibold">{selected.joursPris?.toFixed(1)} j</div>
              </div>
              <div
                className={`rounded-lg px-3 py-2 text-center ${
                  selected.reliquat > 30 ? "bg-amber-100" : "bg-green-100"
                }`}
              >
                <div className="text-gray-500 text-xs">Reliquat</div>
                <div className="font-semibold">{selected.reliquat?.toFixed(1)} j</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-4">
            <h3 className="text-sm font-medium text-gray-600 mb-3">
              Calendrier d'accumulation {new Date().getFullYear()}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {moisCalendrier.map((m) => (
                <div
                  key={m.label}
                  className={`rounded-lg border p-3 text-sm ${
                    m.estMoisCourant
                      ? "border-green-600 bg-green-50"
                      : m.estServi
                      ? "border-gray-200 bg-white"
                      : "border-gray-100 bg-gray-50 text-gray-300"
                  }`}
                >
                  <div className="font-medium">{m.label}</div>
                  {m.estServi ? (
                    <div className="text-xs text-gray-500 mt-1">
                      Cumul : {m.cumulAcquis.toFixed(1)} j
                    </div>
                  ) : (
                    <div className="text-xs mt-1">Non servi</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}