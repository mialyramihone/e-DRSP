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

import api from "../../../../lib/api";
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

    useEffect(() => { fetchData(); }, []);

    const resetFilters = () => {
        setFilters({ statut: "", type: "", service: "" });
        setSearch("");
    };

    const activeFilterCount = Object.values(filters).filter((v) => v).length;

    const filteredMouvements = mouvements.filter((m) => {
        const text = search.toLowerCase();
        const matchSearch = !text
            || m.agent?.nom?.toLowerCase().includes(text)
            || m.agent?.prenom?.toLowerCase().includes(text)
            || m.matricule_snapshot?.toLowerCase().includes(text)
            || m.nouveau_service?.toLowerCase().includes(text);

        const matchStatut = !filters.statut || m.statut === filters.statut;

        const matchType = !filters.type
            || (filters.type === "geographique" ? m.is_geographique : !m.is_geographique);

        const matchService = !filters.service
            || m.nouveau_service?.toLowerCase().includes(filters.service.toLowerCase());

        return matchSearch && matchStatut && matchType && matchService;
    });

   
    const mutationsBloquees = mouvements.filter(
        (m) => m.is_geographique && m.credit_disponible === false && m.statut !== "refusee"
    );

    return (
        <div className="p-4 space-y-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                <div className="flex flex-wrap justify-between items-center gap-3">
                    <div className="flex items-center gap-3">
                        <div className="bg-green-900 p-2.5 rounded-xl shadow-sm">
                            <FaArrowsAltH className="text-white" size={16} />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-gray-900">
                                Gestion des mutations
                            </h1>
                            <p className="text-xs text-gray-500">
                                Changement d'affectation des agents — Décret n°2004-841
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <button
                            title="Actualiser la liste"
                            onClick={fetchData}
                            className="border border-gray-200 text-gray-600 p-2 rounded-lg hover:bg-gray-50 hover:text-green-900 hover:border-green-900/30 transition-colors"
                        >
                            <FaSyncAlt size={12} />
                        </button>

                        <div className="w-px h-6 bg-gray-200 mx-1" />

                        <button
                            onClick={() => setOpenAjouter(true)}
                            className="bg-green-900 text-white px-3 py-2 rounded-lg flex gap-1.5 items-center text-xs font-medium hover:bg-green-800 active:scale-[0.98] transition-all shadow-sm"
                        >
                            <FaPlus size={11} />
                            Nouvelle mutation
                        </button>
                    </div>
                </div>

                {mutationsBloquees.length > 0 && (
                    <div className="mt-4 bg-orange-50 border border-orange-200 text-orange-800 text-xs rounded-lg p-3 flex items-center gap-2">
                        <FaExclamationTriangle size={12} />
                        {mutationsBloquees.length} mutation(s) géographique(s) en attente faute de crédits
                        disponibles (indemnités de transport/déménagement, art. 7).
                    </div>
                )}

                <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex flex-wrap gap-2 items-center">
                        <div className="relative flex-1 min-w-40">
                            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={12} />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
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
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                            <div>
                                <label className="block text-[10px] font-medium text-gray-600 mb-0.5">
                                    Statut (art. 12)
                                </label>
                                <select
                                    value={filters.statut}
                                    onChange={(e) => setFilters((prev) => ({ ...prev, statut: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-green-900/20"
                                >
                                    <option value="">Tous les statuts</option>
                                    {STATUTS.map((s) => (
                                        <option key={s.value} value={s.value}>{s.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-[10px] font-medium text-gray-600 mb-0.5">
                                    Type de mutation (art. 3)
                                </label>
                                <select
                                    value={filters.type}
                                    onChange={(e) => setFilters((prev) => ({ ...prev, type: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-green-900/20"
                                >
                                    <option value="">Toutes</option>
                                    <option value="simple">Mutation simple</option>
                                    <option value="geographique">Géographique</option>
                                </select>
                            </div>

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
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <Liste
                    mouvements={filteredMouvements}
                    loading={loading}
                    refresh={fetchData}
                />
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