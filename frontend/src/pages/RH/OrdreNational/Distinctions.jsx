import { useState, useEffect, useMemo } from "react";
import {
  FaAward,
  FaSearch,
  FaStar,
  FaSyncAlt,
  FaFileExcel,
  FaUndo,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import Skeleton from "../../../components/Skeleton";
import api from "../../../lib/api";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

export default function Distinctions() {
  const [distinctions, setDistinctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filtreType, setFiltreType] = useState("");
  const [filtreOrdre, setFiltreOrdre] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [page, setPage] = useState(1);
  const perPage = 15;

  useEffect(() => {
    fetchDistinctions();
  }, []);

  async function fetchDistinctions() {
    setLoading(true);
    try {
      const res = await api.get("/ordre-national/distinctions");
      const data = res.data.data ?? res.data;
      setDistinctions(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  const typesDisponibles = useMemo(
    () => [...new Set(distinctions.map((d) => d.typeRecompense).filter(Boolean))].sort(),
    [distinctions]
  );

  const filtres = useMemo(() => {
    let result = distinctions.filter((d) => {
      const term = search.toLowerCase();
      const matchSearch = `${d.agent?.nom ?? ""} ${d.agent?.prenom ?? ""}`
        .toLowerCase()
        .includes(term);
      const matchType = !filtreType || d.typeRecompense === filtreType;
      let matchOrdre = true;
      if (filtreOrdre === "oui") matchOrdre = !!d.nominationOrdreNational;
      else if (filtreOrdre === "non") matchOrdre = !d.nominationOrdreNational;
      return matchSearch && matchType && matchOrdre;
    });

    if (sortBy === "nom")
      result = [...result].sort((a, b) =>
        `${a.agent?.nom} ${a.agent?.prenom}`.localeCompare(
          `${b.agent?.nom} ${b.agent?.prenom}`
        )
      );
    else if (sortBy === "ancien") result = [...result].reverse();

    return result;
  }, [distinctions, search, filtreType, filtreOrdre, sortBy]);

  const totalPages = Math.ceil(filtres.length / perPage);
  const paginated = filtres.slice((page - 1) * perPage, page * perPage);

  useEffect(() => setPage(1), [search, filtreType, filtreOrdre, sortBy]);

  const resetFilters = () => {
    setSearch("");
    setFiltreType("");
    setFiltreOrdre("");
    setSortBy("recent");
  };

  const exportExcel = () => {
    const rows = filtres.map((d) => ({
      Nom: d.agent?.nom || "",
      Prénom: d.agent?.prenom || "",
      Récompense: d.typeRecompense || "",
      "Référence arrêté": d.referenceArrete || "",
      Date: d.dateArrete || "",
      "Ordre National": d.nominationOrdreNational ? "Oui" : "Non",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Distinctions");
    XLSX.writeFile(wb, `distinctions_${Date.now()}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER — toujours visible */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaAward className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Distinctions accordées
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Loi n°2003-011, art. 51 — récompenses actées par arrêté ministériel
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={fetchDistinctions}
                disabled={loading}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
                title="Actualiser"
              >
                <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button
                onClick={exportExcel}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 h-10 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium disabled:opacity-50"
              >
                <FaFileExcel className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Exporter
              </button>
            </div>
          </div>
        </div>

        {/* FILTRES — toujours visibles */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
              <input
                className={`${inputBase} pl-9`}
                placeholder="Rechercher un agent..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className={`${inputBase} lg:w-64 appearance-none`}
              value={filtreType}
              onChange={(e) => setFiltreType(e.target.value)}
            >
              <option value="">Toutes les récompenses</option>
              {typesDisponibles.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <select
              className={`${inputBase} lg:w-52 appearance-none`}
              value={filtreOrdre}
              onChange={(e) => setFiltreOrdre(e.target.value)}
            >
              <option value="">Ordre National (tous)</option>
              <option value="oui">Nommé dans l'Ordre</option>
              <option value="non">Non nommé</option>
            </select>
            <select
              className={`${inputBase} lg:w-44 appearance-none`}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="recent">Plus récents</option>
              <option value="ancien">Plus anciens</option>
              <option value="nom">Nom (A→Z)</option>
            </select>
            {(search || filtreType || filtreOrdre) && (
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-2 px-4 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium"
              >
                <FaUndo className="w-3.5 h-3.5" />
                Réinitialiser
              </button>
            )}
          </div>
        </div>

        {/* TABLEAU — skeleton uniquement dans tbody */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
          <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
            {loading ? (
              <span className="text-gray-400 dark:text-gray-500">Chargement…</span>
            ) : (
              <>
                <span className="text-gray-500 dark:text-gray-400">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{filtres.length}</span> distinction(s)
                </span>
                <span className="text-gray-500 dark:text-gray-400">
                  Page <span className="font-semibold text-gray-700 dark:text-gray-300">{page}</span> / {totalPages || 1}
                </span>
              </>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                <tr>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Agent</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Récompense</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Référence arrêté</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Date</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Ordre National</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <Skeleton variant="table-rows" rows={8} cols={5} />
                ) : filtres.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                      Aucune distinction accordée
                    </td>
                  </tr>
                ) : (
                  paginated.map((d) => (
                    <tr key={d.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                        {d.agent?.nom} {d.agent?.prenom}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{d.typeRecompense}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400 font-mono text-xs">
                        {d.referenceArrete}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{d.dateArrete}</td>
                      <td className="px-4 py-3">
                        {d.typeRecompense === "Lettre de félicitation ministérielle" &&
                          d.nominationOrdreNational && (
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400">
                              <FaStar className="w-2.5 h-2.5" /> Nommé
                            </span>
                          )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {!loading && totalPages > 1 && (
            <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                ← Précédent
              </button>
              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Suivant →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}