import { useState, useRef, useEffect } from "react";
import Liste from "./Liste";
import Ajouter from "./Ajouter";
import api from "../../../../lib/api";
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
    const [ajouterMode, setAjouterMode] = useState(null); // null | "poste" | "haut_emploi"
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
        api.get(API_AGENTS)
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
        <div className="p-4 space-y-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <div className="flex flex-wrap justify-between items-center gap-3">
                    <div className="flex items-center gap-3">
                        <div className="bg-green-900 p-2.5 rounded-xl shadow-sm">
                            <FaExchangeAlt className="text-white" size={16} />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-gray-900">
                                Affectation des agents
                            </h1>
                            <p className="text-xs text-gray-500">
                                Décret n°2004-841 — Désignation d'un fonctionnaire à un poste
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <button
                            title="Actualiser la liste"
                            onClick={() => setRefreshKey((k) => k + 1)}
                            className="border border-gray-200 text-gray-600 p-2 rounded-lg hover:bg-gray-50 hover:text-green-900 hover:border-green-900/30 transition-colors"
                        >
                            <FaSyncAlt size={12} />
                        </button>

                        <div className="w-px h-6 bg-gray-200 mx-1" />

                        <div className="relative" ref={menuRef}>
                            <button
                                onClick={() => setShowAjouterMenu((v) => !v)}
                                className="bg-green-900 text-white px-3 py-2 rounded-lg flex gap-1.5 items-center text-xs font-medium hover:bg-green-800 active:scale-[0.98] transition-all shadow-sm"
                            >
                                <FaPlus size={11} />
                                Ajouter
                                <FaChevronDown size={9} className={`transition-transform ${showAjouterMenu ? "rotate-180" : ""}`} />
                            </button>

                            {showAjouterMenu && (
                                <div className="absolute right-0 mt-1.5 w-64 bg-white border border-gray-100 rounded-xl shadow-lg z-20 overflow-hidden animate-fadeIn">
                                    <button
                                        onClick={() => {
                                            setAjouterMode("poste");
                                            setShowAjouterMenu(false);
                                        }}
                                        className="w-full flex items-start gap-3 p-3 hover:bg-green-50 transition-colors text-left"
                                    >
                                        <div className="bg-green-100 text-green-800 p-2 rounded-lg shrink-0">
                                            <FaFileAlt size={12} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-gray-900">Nouvelle affectation</p>
                                            <p className="text-[10px] text-gray-500 mt-0.5">
                                                Poste vacant — Décision réglementaire (art. 4)
                                            </p>
                                        </div>
                                    </button>

                                    <div className="h-px bg-gray-100" />

                                    <button
                                        onClick={() => {
                                            setAjouterMode("haut_emploi");
                                            setShowAjouterMenu(false);
                                        }}
                                        className="w-full flex items-start gap-3 p-3 hover:bg-amber-50 transition-colors text-left"
                                    >
                                        <div className="bg-amber-100 text-amber-800 p-2 rounded-lg shrink-0">
                                            <FaCrown size={12} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-gray-900">Haut emploi de l'État</p>
                                            <p className="text-[10px] text-gray-500 mt-0.5">
                                                Décret ou arrêté du Ministre (art. 4)
                                            </p>
                                        </div>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex flex-wrap gap-2 items-center">
                        <div className="relative flex-1 min-w-40">
                            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={12} />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setFilters((prev) => ({ ...prev, search: e.target.value }));
                                }}
                                placeholder="Rechercher un agent, un matricule ou un service..."
                                className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-900/20 focus:border-green-900 transition-all"
                            />
                        </div>

                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition ${
                                showFilters || activeFilterCount > 0
                                    ? "bg-green-900 text-white border-green-900"
                                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                            }`}
                        >
                            <FaFilter size={10} />
                            Filtres
                            {activeFilterCount > 0 && (
                                <span className="bg-white text-green-900 text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                                    {activeFilterCount}
                                </span>
                            )}
                        </button>

                        {activeFilterCount > 0 && (
                            <button
                                onClick={resetFilters}
                                className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs text-gray-500 hover:text-red-600 hover:bg-red-50 transition"
                            >
                                <FaUndo size={10} />
                                Réinitialiser
                            </button>
                        )}
                    </div>

                    {showFilters && (
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                            <div>
                                <label className="block text-[10px] font-medium text-gray-600 mb-0.5">
                                    Service
                                </label>
                                <input
                                    type="text"
                                    value={filters.service}
                                    onChange={(e) => setFilters((prev) => ({ ...prev, service: e.target.value }))}
                                    placeholder="Filtrer par service..."
                                    className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-green-900/20"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-medium text-gray-600 mb-0.5">
                                    Statut
                                </label>
                                <input
                                    type="text"
                                    value={filters.statut}
                                    onChange={(e) => setFilters((prev) => ({ ...prev, statut: e.target.value }))}
                                    placeholder="Filtrer par statut..."
                                    className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-green-900/20"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-medium text-gray-600 mb-0.5">
                                    Région
                                </label>
                                <input
                                    type="text"
                                    value={filters.region}
                                    onChange={(e) => setFilters((prev) => ({ ...prev, region: e.target.value }))}
                                    placeholder="Filtrer par région..."
                                    className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-green-900/20"
                                />
                            </div>
                            <div className="flex items-end">
                                <button
                                    onClick={resetFilters}
                                    className="w-full px-3 py-1.5 bg-gray-200 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-300 transition"
                                >
                                    Effacer tous les filtres
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <Liste key={refreshKey} search={search} filters={filters} />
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