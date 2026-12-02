import { useState, useRef, useEffect } from "react";
import Liste from "./Liste";
import Ajouter from "./Ajouter";
import api from "../../../lib/api";
import { API_AGENTS } from "./constants";

import {
  FaExchangeAlt,
  FaPlus,
  FaSyncAlt,
  FaSearch,
  FaFilter,
  FaUndo,
  FaCrown,
  FaFileAlt,
  FaChevronDown,
} from "react-icons/fa";

export default function Affectation() {
  const [agents, setAgents] = useState([]);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    service: "",
    statut: "",
    region: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [showAjouterMenu, setShowAjouterMenu] = useState(false);
  const [ajouterMode, setAjouterMode] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowAjouterMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    api
      .get(API_AGENTS)
      .then((r) => setAgents(r.data.data ?? r.data))
      .catch((e) => console.error("Erreur chargement agents :", e));
  }, []);

  const resetFilters = () => {
    setFilters({ search: "", service: "", statut: "", region: "" });
    setSearch("");
  };

  const activeFilterCount = Object.values(filters).filter((v) => v).length;

  const refreshListe = async () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 pb-8 space-y-4">
        {/* Petit titre de section */}
        <div className="pb-1">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-700 dark:text-gray-200">
            AFFECTATION DES AGENTS
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Gestion des postes et des affectations du personnel
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaExchangeAlt className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Affectation des agents
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Décret n°2004-841 — Désignation d'un fonctionnaire à un poste
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                title="Actualiser la liste"
                onClick={() => setRefreshKey((k) => k + 1)}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <FaSyncAlt className="w-3.5 h-3.5" />
              </button>

              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setShowAjouterMenu((v) => !v)}
                  className="inline-flex items-center gap-2 px-4 h-10 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  <FaPlus className="w-3 h-3" />
                  Ajouter
                  <FaChevronDown
                    className={`w-2.5 h-2.5 transition-transform ${
                      showAjouterMenu ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {showAjouterMenu && (
                  <div className="absolute right-0 mt-1.5 w-64 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-lg z-30 overflow-hidden">
                    <button
                      onClick={() => {
                        setAjouterMode("poste");
                        setShowAjouterMenu(false);
                      }}
                      className="w-full flex items-start gap-3 p-3 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors text-left"
                    >
                      <div className="bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 p-2 rounded-lg shrink-0">
                        <FaFileAlt className="w-3 h-3" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                          Nouvelle affectation
                        </p>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                          Poste vacant — Décision réglementaire (art. 4)
                        </p>
                      </div>
                    </button>

                    <div className="h-px bg-gray-100 dark:bg-gray-800" />

                    <button
                      onClick={() => {
                        setAjouterMode("haut_emploi");
                        setShowAjouterMenu(false);
                      }}
                      className="w-full flex items-start gap-3 p-3 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-colors text-left"
                    >
                      <div className="bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 p-2 rounded-lg shrink-0">
                        <FaCrown className="w-3 h-3" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                          Haut emploi de l'État
                        </p>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                          Décret ou arrêté du Ministre (art. 4)
                        </p>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
            <div className="flex flex-wrap gap-2 items-center">
              <div className="relative flex-1 min-w-40">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setFilters((prev) => ({ ...prev, search: e.target.value }));
                  }}
                  placeholder="Rechercher un agent, un matricule ou un service..."
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500"
                />
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-sm font-medium border transition ${
                  showFilters || activeFilterCount > 0
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                }`}
              >
                <FaFilter className="w-3 h-3" />
                Filtres
                {activeFilterCount > 0 && (
                  <span
                    className={`inline-flex items-center justify-center text-[10px] font-bold rounded-full w-4 h-4 ${
                      showFilters || activeFilterCount > 0
                        ? "bg-white text-emerald-700"
                        : "bg-emerald-600 text-white"
                    }`}
                  >
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {activeFilterCount > 0 && (
                <button
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 px-2.5 py-2.5 rounded-lg text-sm text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition"
                >
                  <FaUndo className="w-3 h-3" />
                  Réinitialiser
                </button>
              )}
            </div>

            {showFilters && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-800">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                    Service
                  </label>
                  <input
                    type="text"
                    value={filters.service}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, service: e.target.value }))
                    }
                    placeholder="Filtrer par service..."
                    className="w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                    Statut
                  </label>
                  <input
                    type="text"
                    value={filters.statut}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, statut: e.target.value }))
                    }
                    placeholder="Filtrer par statut..."
                    className="w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                    Région
                  </label>
                  <input
                    type="text"
                    value={filters.region}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, region: e.target.value }))
                    }
                    placeholder="Filtrer par région..."
                    className="w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={resetFilters}
                    className="w-full px-3 py-1.5 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 rounded-lg text-xs font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                  >
                    Effacer tous les filtres
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
          <Liste key={refreshKey} search={search} filters={filters} mode="affectation" />
        </div>
      </div>

      {ajouterMode && (
        <Ajouter
          agents={agents}
          mode={ajouterMode}
          close={() => setAjouterMode(null)}
          refresh={refreshListe}
        />
      )}
    </div>
  );
}