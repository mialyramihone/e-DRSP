import { useState, useEffect, useMemo } from "react";
import {
  FaLayerGroup,
  FaCheckCircle,
  FaExclamationTriangle,
  FaSearch,
  FaUndo,
  FaSyncAlt,
  FaFileExcel,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import Skeleton from "../../../components/Skeleton";
import DocumentsChecklist from "../../../components/DocumentsChecklist";
import { DOCUMENTS_REQUIS } from "../../../components/avancementNotifications";
import api from "../../../lib/api";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const DUREE_ECHELON_ANS = 2;
const SEUIL_ALERTE_JOURS = 60;

function dateProchainEchelon(dateDernierAvancement) {
  if (!dateDernierAvancement) return null;
  const d = new Date(dateDernierAvancement);
  d.setFullYear(d.getFullYear() + DUREE_ECHELON_ANS);
  return d;
}

function joursRestants(date) {
  if (!date) return null;
  return Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export default function Echelon() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("");
  const [sortBy, setSortBy] = useState("proche");
  const [page, setPage] = useState(1);
  const perPage = 15;

  useEffect(() => {
    fetchAgents();
  }, []);

  async function fetchAgents() {
    setLoading(true);
    try {
      const { data } = await api.get("/avancement/echelons");
      setAgents(data);
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  async function handleValider(id) {
    try {
      const { data: updated } = await api.patch(`/avancement/echelons/${id}/valider`);
      setAgents((prev) => prev.map((a) => (a.id === id ? updated : a)));
    } catch (e) {
      console.error("Erreur de validation", e);
      alert(e.response?.data?.message || "Erreur de validation");
    }
  }

  const enrichis = useMemo(() => {
    let result = agents.map((a) => {
      const prochaine = dateProchainEchelon(a.dateDernierAvancementEchelon);
      return { ...a, dateProchaine: prochaine, joursRestants: joursRestants(prochaine) };
    });

    result = result.filter((a) => {
      const term = search.toLowerCase();
      const matchSearch = `${a.nom ?? ""} ${a.prenom ?? ""}`.toLowerCase().includes(term);
      let matchStatut = true;
      if (filtreStatut === "eligible") matchStatut = a.joursRestants !== null && a.joursRestants <= 0;
      else if (filtreStatut === "proche") matchStatut = a.joursRestants > 0 && a.joursRestants <= SEUIL_ALERTE_JOURS;
      else if (filtreStatut === "attente") matchStatut = a.joursRestants > SEUIL_ALERTE_JOURS;
      return matchSearch && matchStatut;
    });

    if (sortBy === "proche") result.sort((a, b) => (a.joursRestants ?? 9999) - (b.joursRestants ?? 9999));
    else if (sortBy === "loin") result.sort((a, b) => (b.joursRestants ?? 9999) - (a.joursRestants ?? 9999));
    else if (sortBy === "nom") result.sort((a, b) => `${a.nom} ${a.prenom}`.localeCompare(`${b.nom} ${b.prenom}`));

    return result;
  }, [agents, search, filtreStatut, sortBy]);

  const totalPages = Math.ceil(enrichis.length / perPage);
  const paginated = enrichis.slice((page - 1) * perPage, page * perPage);

  useEffect(() => setPage(1), [search, filtreStatut, sortBy]);

  const resetFilters = () => {
    setSearch("");
    setFiltreStatut("");
    setSortBy("proche");
  };

  const exportExcel = () => {
    const rows = enrichis.map((a) => ({
      Nom: a.nom || "",
      Prénom: a.prenom || "",
      "Échelon actuel": a.echelonActuel || "",
      "Dernier avancement": a.dateDernierAvancementEchelon || "",
      "Prochain avancement": a.dateProchaine?.toLocaleDateString("fr-FR") || "",
      "Jours restants": a.joursRestants,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Echelons");
    XLSX.writeFile(wb, `avancements_echelon_${Date.now()}.xlsx`);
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
                  Avancement d'échelon
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Loi n°2003-011, art. 47 — automatique tous les deux ans d'ancienneté
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={fetchAgents} disabled={loading} className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50" title="Actualiser">
                <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button onClick={exportExcel} disabled={loading} className="inline-flex items-center gap-2 px-4 h-10 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium disabled:opacity-50">
                <FaFileExcel className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Exporter
              </button>
            </div>
          </div>
        </div>

        {/* FILTRES */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
              <input className={`${inputBase} pl-9`} placeholder="Rechercher un agent..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className={`${inputBase} lg:w-52 appearance-none`} value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
              <option value="">Tous les statuts</option>
              <option value="eligible">Éligibles</option>
              <option value="proche">Proches (≤ 60 j)</option>
              <option value="attente">En attente</option>
            </select>
            <select className={`${inputBase} lg:w-44 appearance-none`} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="proche">Plus proches</option>
              <option value="loin">Plus lointains</option>
              <option value="nom">Nom (A→Z)</option>
            </select>
            {(search || filtreStatut) && (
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
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{enrichis.length}</span> agent(s)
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
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Échelon actuel</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Dernier avancement</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Prochain avancement</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Délai</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Dossier</th>
                  <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <Skeleton variant="table-rows" rows={8} cols={7} />
                ) : enrichis.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                      Aucun agent trouvé
                    </td>
                  </tr>
                ) : (
                  paginated.map((a) => {
                    const eligible = a.joursRestants !== null && a.joursRestants <= 0;
                    const proche = a.joursRestants !== null && a.joursRestants > 0 && a.joursRestants <= SEUIL_ALERTE_JOURS;
                    return (
                      <tr key={a.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                          {a.nom} {a.prenom}
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{a.echelonActuel}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{a.dateDernierAvancementEchelon}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                          {a.dateProchaine?.toLocaleDateString("fr-FR")}
                        </td>
                        <td className="px-4 py-3">
                          {eligible ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                              <FaCheckCircle className="w-2.5 h-2.5" /> Éligible
                            </span>
                          ) : proche ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400">
                              <FaExclamationTriangle className="w-2.5 h-2.5" /> {a.joursRestants} j
                            </span>
                          ) : (
                            <span className="text-gray-500 dark:text-gray-400 text-xs">{a.joursRestants} j</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {(eligible || proche) && (
                            <DocumentsChecklist
                              type="echelon"
                              agentId={a.id}
                              nom={`${a.nom} ${a.prenom}`}
                              documents={DOCUMENTS_REQUIS.echelon}
                              statut={eligible ? "eligible" : "a_venir"}
                              jours={a.joursRestants}
                              echeance={a.dateProchaine}
                            />
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {eligible && (
                            <button onClick={() => handleValider(a.id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition-colors">
                              Valider
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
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