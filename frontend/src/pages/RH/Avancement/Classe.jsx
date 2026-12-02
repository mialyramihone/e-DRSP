import { useState, useEffect, useMemo } from "react";
import {
  FaLayerGroup,
  FaSearch,
  FaStar,
  FaSyncAlt,
  FaFileExcel,
  FaUndo,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import Skeleton from "../../../components/Skeleton";
import api from "../../../lib/api";

import PrevisionsClasse from "./PrevisionsClasse";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const CLASSES = [
  { nom: "Deuxième classe", echelons: 3 },
  { nom: "Première classe", echelons: 3 },
  { nom: "Principalat", echelons: 3 },
  { nom: "Classe exceptionnelle", echelons: 2 },
];

export default function Classe() {
  const [avancements, setAvancements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filtreClasse, setFiltreClasse] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [page, setPage] = useState(1);
  const perPage = 15;

  useEffect(() => {
    fetchAvancements();
  }, []);

  async function fetchAvancements() {
    setLoading(true);
    try {
      const { data } = await api.get("/avancement/classes");
      setAvancements(data);
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  const filtres = useMemo(() => {
    let result = avancements.filter((a) => {
      const term = search.toLowerCase();
      const matchSearch = `${a.agent?.nom ?? ""} ${a.agent?.prenom ?? ""}`.toLowerCase().includes(term);
      const matchClasse = !filtreClasse || a.nouvelleClasse === filtreClasse;
      return matchSearch && matchClasse;
    });

    if (sortBy === "nom") {
      result = [...result].sort((a, b) =>
        `${a.agent?.nom} ${a.agent?.prenom}`.localeCompare(`${b.agent?.nom} ${b.agent?.prenom}`)
      );
    } else if (sortBy === "ancien") {
      result = [...result].reverse();
    }
    return result;
  }, [avancements, search, filtreClasse, sortBy]);

  const totalPages = Math.ceil(filtres.length / perPage);
  const paginated = filtres.slice((page - 1) * perPage, page * perPage);

  useEffect(() => setPage(1), [search, filtreClasse, sortBy]);

  const resetFilters = () => {
    setSearch("");
    setFiltreClasse("");
    setSortBy("recent");
  };

  const exportExcel = () => {
    const rows = filtres.map((a) => ({
      Nom: a.agent?.nom || "",
      Prénom: a.agent?.prenom || "",
      "Ancienne classe": a.ancienneClasse || "",
      "Nouvelle classe": a.nouvelleClasse || "",
      "Date d'effet": a.dateEffet || "",
      "Cas particulier": a.art49 ? "Art. 49" : "",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "AvancementsClasse");
    XLSX.writeFile(wb, `avancements_classe_${Date.now()}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaLayerGroup className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Avancements de classe
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Loi n°2003-011, art. 46, 49 — consultation des avancements actés
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={fetchAvancements} disabled={loading} className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50" title="Actualiser">
                <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button onClick={exportExcel} disabled={loading} className="inline-flex items-center gap-2 px-4 h-10 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium disabled:opacity-50">
                <FaFileExcel className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Exporter
              </button>
            </div>
          </div>
        </div>

        {/* CARTES CLASSES */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {CLASSES.map((c) => (
            <div key={c.nom} className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
              <p className="font-semibold text-gray-900 dark:text-gray-100">{c.nom}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{c.echelons} échelons</p>
            </div>
          ))}
        </div>

        {/* FILTRES */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
              <input className={`${inputBase} pl-9`} placeholder="Rechercher un agent..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className={`${inputBase} lg:w-56 appearance-none`} value={filtreClasse} onChange={(e) => setFiltreClasse(e.target.value)}>
              <option value="">Toutes les nouvelles classes</option>
              {CLASSES.map((c) => <option key={c.nom} value={c.nom}>{c.nom}</option>)}
            </select>
            <select className={`${inputBase} lg:w-44 appearance-none`} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="recent">Plus récents</option>
              <option value="ancien">Plus anciens</option>
              <option value="nom">Nom (A→Z)</option>
            </select>
            {(search || filtreClasse) && (
              <button onClick={resetFilters} className="inline-flex items-center gap-2 px-4 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium">
                <FaUndo className="w-3.5 h-3.5" /> Réinitialiser
              </button>
            )}
          </div>
        </div>

        {/* TABLEAU */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
          <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
            {loading ? (
              <span className="text-gray-400 dark:text-gray-500">Chargement…</span>
            ) : (
              <>
                <span className="text-gray-500 dark:text-gray-400">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{filtres.length}</span> avancement(s)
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
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Ancienne classe</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Nouvelle classe</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Date d'effet</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Cas particulier</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <Skeleton variant="table-rows" rows={8} cols={5} />
                ) : filtres.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                      Aucun avancement de classe enregistré
                    </td>
                  </tr>
                ) : (
                  paginated.map((a) => (
                    <tr key={a.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                        {a.agent?.nom} {a.agent?.prenom}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{a.ancienneClasse || "—"}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{a.nouvelleClasse || "—"}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{a.dateEffet || "—"}</td>
                      <td className="px-4 py-3">
                        {a.art49 && (
                          <span className="inline-flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400">
                            <FaStar className="w-2.5 h-2.5" />
                            {a.cadreEchelle === "A-A1" ? "Cadre A/A1 : +100 pts / 2 ans (plafond 500)" : "Indice supérieur, cadre/échelle sup. (art. 49)"}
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
              <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                ← Précédent
              </button>
              <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                Suivant →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}