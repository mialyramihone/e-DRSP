import { useState, useEffect, useRef } from "react";
import {
  FaPlus,
  FaSyncAlt,
  FaSearch,
  FaFilter,
  FaUndo,
  FaCrown,
  FaFileAlt,
  FaChevronDown,
  FaExclamationTriangle,
  FaFileExcel,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import { STATUTS } from "./constants";
import useMouvements from "./useMouvements";
import Liste from "./Liste";
import Ajouter from "./Ajouter";

const FILTRES_VIDES = { statut: "", type: "", service: "", region: "" };

const inputCls =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent";
const labelCls =
  "block text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1";

export default function Demandes({ mode = "affectation" }) {
  const { config, agents, mouvements, loading, fetchData } = useMouvements(mode);

  const [openAjouter, setOpenAjouter] = useState(false);
  const [ajouterMode, setAjouterMode] = useState("poste");
  const [showAjouterMenu, setShowAjouterMenu] = useState(false);

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(FILTRES_VIDES);
  const [showFilters, setShowFilters] = useState(false);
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

  const setFilter = (key) => (e) => setFilters((prev) => ({ ...prev, [key]: e.target.value }));

  const resetFilters = () => {
    setFilters(FILTRES_VIDES);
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
    const matchRegion =
      !filters.region ||
      m.nouveau_region?.toLowerCase().includes(filters.region.toLowerCase());
    return matchSearch && matchStatut && matchType && matchService && matchRegion;
  });

  const bloques = mouvements.filter(
    (m) => m.is_geographique && m.credit_disponible === false && m.statut !== "refusee"
  );

  const exportExcel = () => {
    const rows = filteredMouvements.map((m) => ({
      Nom: m.agent?.nom || "",
      Prénom: m.agent?.prenom || "",
      Matricule: m.matricule_snapshot || "",
      "Ancien service": m.ancien_service || "",
      "Nouveau service": m.nouveau_service || "",
      "Nouvelle région": m.nouveau_region || "",
      Géographique: m.is_geographique ? "Oui" : "Non",
      "N° décision": m.numero_decision || "",
      Statut: STATUTS.find((s) => s.value === m.statut)?.label || m.statut,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, config.label);
    XLSX.writeFile(wb, `${config.type}s_${Date.now()}.xlsx`);
  };

  const ouvrirAjout = (m) => {
    setAjouterMode(m);
    setShowAjouterMenu(false);
    setOpenAjouter(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-4">
      {/* Barre d'actions */}
      <div className="flex items-center justify-end gap-2">
        <button
          onClick={fetchData}
          disabled={loading}
          title="Actualiser"
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
        >
          <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
        </button>
        <button
          onClick={exportExcel}
          disabled={loading}
          title="Exporter Excel"
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
        >
          <FaFileExcel className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
        </button>

        <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1" />

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowAjouterMenu((v) => !v)}
            className="inline-flex items-center gap-2 px-4 h-10 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            <FaPlus className="w-3 h-3" />
            Ajouter
            <FaChevronDown
              className={`w-2.5 h-2.5 transition-transform ${showAjouterMenu ? "rotate-180" : ""}`}
            />
          </button>

          {showAjouterMenu && (
            <div className="absolute right-0 mt-1.5 w-64 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-lg z-30 overflow-hidden">
              <button
                onClick={() => ouvrirAjout("poste")}
                className="w-full flex items-start gap-3 p-3 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors text-left"
              >
                <div className="bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 p-2 rounded-lg shrink-0">
                  <FaFileAlt className="w-3 h-3" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                    {mode === "mutation" ? "Nouvelle mutation" : "Nouvelle affectation"}
                  </p>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                    Poste vacant — Décision réglementaire (art. 4)
                  </p>
                </div>
              </button>

              <div className="h-px bg-gray-100 dark:bg-gray-800" />

              <button
                onClick={() => ouvrirAjout("haut_emploi")}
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

      {!loading && bloques.length > 0 && (
        <div className="bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/20 text-orange-800 dark:text-orange-400 text-xs rounded-lg p-3 flex items-center gap-2">
          <FaExclamationTriangle className="w-3 h-3 shrink-0" />
          {bloques.length} {config.label.toLowerCase()}(s) géographique(s) en attente faute de
          crédits disponibles (art. 7).
        </div>
      )}

      {/* Recherche et filtres */}
      <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4">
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
              <span className="inline-flex items-center justify-center text-[10px] font-bold rounded-full w-4 h-4 bg-white text-emerald-700">
                {activeFilterCount}
              </span>
            )}
          </button>

          {(activeFilterCount > 0 || search) && (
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
              <label className={labelCls}>Statut (art. 12)</label>
              <select value={filters.statut} onChange={setFilter("statut")} className={inputCls}>
                <option value="">Tous les statuts</option>
                {STATUTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Type (art. 3)</label>
              <select value={filters.type} onChange={setFilter("type")} className={inputCls}>
                <option value="">Toutes</option>
                <option value="simple">Simple</option>
                <option value="geographique">Géographique</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Service</label>
              <input
                type="text"
                value={filters.service}
                onChange={setFilter("service")}
                placeholder="Filtrer par service..."
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Région</label>
              <input
                type="text"
                value={filters.region}
                onChange={setFilter("region")}
                placeholder="Filtrer par région..."
                className={inputCls}
              />
            </div>
          </div>
        )}
      </div>

      {/* Liste */}
      <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
        <Liste
          mouvements={filteredMouvements}
          loading={loading}
          refresh={fetchData}
          mode={mode}
        />
      </div>

      {openAjouter && (
        <Ajouter
          agents={agents}
          mode={ajouterMode}
          type={config.type}
          close={() => setOpenAjouter(false)}
          refresh={fetchData}
        />
      )}
    </div>
  );
}
