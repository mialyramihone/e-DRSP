import { useEffect, useState } from "react";
import {
  FaArrowsAltH,
  FaPlus,
  FaSyncAlt,
  FaSearch,
  FaFilter,
  FaUndo,
  FaExclamationTriangle,
} from "react-icons/fa";
import api from "../../../lib/api";
import { API_AGENTS, API_MOUVEMENTS, STATUTS } from "./constants";
import Liste from "./Liste";
import Ajouter from "./Ajouter";

export default function Mutation() {
  const [agents, setAgents] = useState([]);
  const [mouvements, setMouvements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openAjouter, setOpenAjouter] = useState(false);

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    statut: "",
    type: "",
    service: "",
  });
  const [showFilters, setShowFilters] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [agentsRes, mouvementsRes] = await Promise.all([
        api.get(API_AGENTS),
        api.get(`${API_MOUVEMENTS}?type=mutation`),
      ]);
      setAgents(agentsRes.data.data ?? agentsRes.data);
      setMouvements(mouvementsRes.data.data ?? mouvementsRes.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resetFilters = () => {
    setFilters({ statut: "", type: "", service: "" });
    setSearch("");
  };

  const activeFilterCount = Object.values(filters).filter((v) => v).length;

  const filteredMouvements = mouvements.filter((m) => {
    const text = search.toLowerCase();
    const matchSearch =
      !text ||
      m.agent?.nom?.toLowerCase().includes(text) ||
      m.agent?.prenom?.toLowerCase().includes(text) ||
      m.matricule_snapshot?.toLowerCase().includes(text) ||
      m.nouveau_service?.toLowerCase().includes(text);

    const matchStatut = !filters.statut || m.statut === filters.statut;

    const matchType =
      !filters.type ||
      (filters.type === "geographique" ? m.is_geographique : !m.is_geographique);

    const matchService =
      !filters.service ||
      m.nouveau_service?.toLowerCase().includes(filters.service.toLowerCase());

    return matchSearch && matchStatut && matchType && matchService;
  });

  const mutationsBloquees = mouvements.filter(
    (m) =>
      m.is_geographique &&
      m.credit_disponible === false &&
      m.statut !== "refusee"
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 pb-8 space-y-4">
        {/* Petit titre de section */}
        <div className="pb-1">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-700 dark:text-gray-200">
            GESTION DES MUTATIONS
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Suivi des changements d’affectation du personnel
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaArrowsAltH className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Gestion des mutations
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Changement d'affectation des agents — Décret n°2004-841
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                title="Actualiser la liste"
                onClick={fetchData}
                disabled={loading}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
              >
                <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>

              <button
                onClick={() => setOpenAjouter(true)}
                className="inline-flex items-center gap-2 px-4 h-10 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                <FaPlus className="w-3.5 h-3.5" />
                Nouvelle mutation
              </button>
            </div>
          </div>

          {!loading && mutationsBloquees.length > 0 && (
            <div className="mt-4 bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/20 text-orange-800 dark:text-orange-400 text-xs rounded-lg p-3 flex items-center gap-2">
              <FaExclamationTriangle className="w-3 h-3 shrink-0" />
              {mutationsBloquees.length} mutation(s) géographique(s) en attente faute
              de crédits disponibles (indemnités de transport/déménagement, art. 7).
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
            <div className="flex flex-wrap gap-2 items-center">
              <div className="relative flex-1 min-w-40">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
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
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-800">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                    Statut (art. 12)
                  </label>
                  <select
                    value={filters.statut}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, statut: e.target.value }))
                    }
                    className="w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  >
                    <option value="">Tous les statuts</option>
                    {STATUTS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
                    Type de mutation (art. 3)
                  </label>
                  <select
                    value={filters.type}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, type: e.target.value }))
                    }
                    className="w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  >
                    <option value="">Toutes</option>
                    <option value="simple">Mutation simple</option>
                    <option value="geographique">Géographique</option>
                  </select>
                </div>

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
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
          <Liste
            mouvements={filteredMouvements}
            loading={loading}
            refresh={fetchData}
            mode="mutation"
          />
        </div>
      </div>

      {openAjouter && (
        <Ajouter
          agents={agents}
          close={() => setOpenAjouter(false)}
          refresh={fetchData}
        />
      )}
    </div>
  );
}