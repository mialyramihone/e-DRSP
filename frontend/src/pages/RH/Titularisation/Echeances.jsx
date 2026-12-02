import { useState, useEffect, useMemo } from "react";
import {
  FaCalendarCheck,
  FaExclamationTriangle,
  FaArrowRight,
  FaSearch,
  FaUndo,
  FaSyncAlt,
  FaFileExcel,
  FaClock,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import Skeleton from "../../../components/Skeleton";
import api from "../../../lib/api";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const DUREE_STAGE_MOIS = 12;
const SEUIL_ALERTE_JOURS = 30;
const SEUIL_URGENT_JOURS = 7;

function dateFinStage(dateDebut, nbRedoublements) {
  if (!dateDebut) return null;
  const d = new Date(dateDebut);
  d.setMonth(d.getMonth() + DUREE_STAGE_MOIS * (1 + nbRedoublements));
  return d;
}

function joursRestants(date) {
  if (!date) return null;
  return Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

function StatCard({ label, value, icon: Icon, tone }) {
  const tones = {
    gray: "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300",
    amber: "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400",
    green: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    red: "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400",
  };
  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
      <div className={`inline-flex p-2 rounded-lg ${tones[tone]} mb-2`}>
        <Icon className="w-3.5 h-3.5" />
      </div>
      <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
    </div>
  );
}

export default function Echeances({ onTraiter }) {
  const [stagiaires, setStagiaires] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filtreDelai, setFiltreDelai] = useState("");
  const [sortBy, setSortBy] = useState("proche");

  useEffect(() => {
    fetchStagiaires();
  }, []);

  async function fetchStagiaires() {
    setLoading(true);
    try {
      const { data } = await api.get("/titularisation/stagiaires", {
        params: { statut: "En stage" },
      });
      setStagiaires(data);
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  const echeances = useMemo(() => {
    const all = stagiaires
      .map((s) => {
        const fin = dateFinStage(s.dateDebutStage, s.nombreRedoublements);
        return { ...s, dateFin: fin, joursRestants: joursRestants(fin) };
      })
      .filter((s) => s.joursRestants !== null);

    let result = all.filter((s) => {
      const term = search.toLowerCase();
      const matchSearch = `${s.agent?.nom || ""} ${s.agent?.prenom || ""}`.toLowerCase().includes(term);
      let matchDelai = true;
      if (filtreDelai === "urgent") matchDelai = s.joursRestants >= 0 && s.joursRestants <= SEUIL_URGENT_JOURS;
      else if (filtreDelai === "proche") matchDelai = s.joursRestants > 0 && s.joursRestants <= SEUIL_ALERTE_JOURS;
      else if (filtreDelai === "depasse") matchDelai = s.joursRestants < 0;
      else if (filtreDelai === "normal") matchDelai = s.joursRestants > SEUIL_ALERTE_JOURS;
      return matchSearch && matchDelai;
    });

    if (sortBy === "proche") result.sort((a, b) => a.joursRestants - b.joursRestants);
    else if (sortBy === "loin") result.sort((a, b) => b.joursRestants - a.joursRestants);
    else if (sortBy === "nom")
      result.sort((a, b) =>
        `${a.agent?.nom} ${a.agent?.prenom}`.localeCompare(`${b.agent?.nom} ${b.agent?.prenom}`)
      );
    return result;
  }, [stagiaires, search, filtreDelai, sortBy]);

  const stats = useMemo(() => {
    const all = stagiaires
      .map((s) => ({
        ...s,
        joursRestants: joursRestants(dateFinStage(s.dateDebutStage, s.nombreRedoublements)),
      }))
      .filter((s) => s.joursRestants !== null);

    return {
      total: all.length,
      urgents: all.filter((s) => s.joursRestants >= 0 && s.joursRestants <= SEUIL_URGENT_JOURS).length,
      proches: all.filter(
        (s) => s.joursRestants > SEUIL_URGENT_JOURS && s.joursRestants <= SEUIL_ALERTE_JOURS
      ).length,
      depasses: all.filter((s) => s.joursRestants < 0).length,
    };
  }, [stagiaires]);

  const resetFilters = () => {
    setSearch("");
    setFiltreDelai("");
    setSortBy("proche");
  };

  const exportExcel = () => {
    const rows = echeances.map((s) => ({
      Nom: s.agent?.nom || "",
      Prénom: s.agent?.prenom || "",
      "Date fin prévue": s.dateFin?.toLocaleDateString("fr-FR") || "",
      "Jours restants": s.joursRestants,
      Redoublements: s.nombreRedoublements || 0,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Echeances");
    XLSX.writeFile(wb, `echeances_stage_${Date.now()}.xlsx`);
  };

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaCalendarCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Échéances de stage
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Loi n°2003-011, art. 22 — décisions à prendre après avis de la CAP
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={fetchStagiaires} disabled={loading} className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50" title="Actualiser">
                <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button onClick={exportExcel} disabled={loading} className="inline-flex items-center gap-2 px-4 h-10 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium disabled:opacity-50">
                <FaFileExcel className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Exporter
              </button>
            </div>
          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 space-y-2">
                <div className="w-7 h-7 rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse" />
                <div className="h-6 w-12 rounded-md bg-gray-200 dark:bg-gray-700 animate-pulse" />
                <div className="h-3 w-20 rounded-md bg-gray-100 dark:bg-gray-800 animate-pulse" />
              </div>
            ))
          ) : (
            <>
              <StatCard label="Total en cours" value={stats.total} icon={FaClock} tone="gray" />
              <StatCard label="Urgents (≤ 7 j)" value={stats.urgents} icon={FaExclamationTriangle} tone="red" />
              <StatCard label="Proches (≤ 30 j)" value={stats.proches} icon={FaClock} tone="amber" />
              <StatCard label="Échéances dépassées" value={stats.depasses} icon={FaExclamationTriangle} tone="red" />
            </>
          )}
        </div>

        {/* FILTRES */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-3.5 text-gray-400 dark:text-gray-500 w-3.5 h-3.5" />
              <input className={`${inputBase} pl-9`} placeholder="Rechercher par agent..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className={`${inputBase} lg:w-52 appearance-none`} value={filtreDelai} onChange={(e) => setFiltreDelai(e.target.value)}>
              <option value="">Tous les délais</option>
              <option value="urgent">Urgents (≤ 7 j)</option>
              <option value="proche">Proches (≤ 30 j)</option>
              <option value="normal">Normaux (&gt; 30 j)</option>
              <option value="depasse">Dépassés</option>
            </select>
            <select className={`${inputBase} lg:w-44 appearance-none`} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="proche">Plus proches</option>
              <option value="loin">Plus lointains</option>
              <option value="nom">Nom (A→Z)</option>
            </select>
            {(search || filtreDelai) && (
              <button onClick={resetFilters} className="inline-flex items-center gap-2 px-4 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium">
                <FaUndo className="w-3.5 h-3.5" /> Réinitialiser
              </button>
            )}
          </div>
        </div>

        {/* TABLEAU */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
          <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-b border-gray-100 dark:border-gray-800 text-xs">
            {loading ? (
              <span className="text-gray-400 dark:text-gray-500">Chargement…</span>
            ) : (
              <span className="text-gray-500 dark:text-gray-400">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{echeances.length}</span> échéance(s) affichée(s)
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                <tr>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Agent</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Fin de stage prévue</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Délai restant</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Redoublements</th>
                  <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <Skeleton variant="table-rows" rows={8} cols={5} />
                ) : echeances.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                      Aucune échéance de stage à venir
                    </td>
                  </tr>
                ) : (
                  echeances.map((s) => {
                    const urgent = s.joursRestants <= SEUIL_ALERTE_JOURS && s.joursRestants >= 0;
                    const tresUrgent = s.joursRestants <= SEUIL_URGENT_JOURS && s.joursRestants >= 0;
                    const depasse = s.joursRestants < 0;
                    return (
                      <tr key={s.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                          {s.agent?.nom} {s.agent?.prenom}
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                          {s.dateFin?.toLocaleDateString("fr-FR")}
                        </td>
                        <td className="px-4 py-3">
                          {depasse ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400">
                              <FaExclamationTriangle className="w-2.5 h-2.5" /> Dépassée de {Math.abs(s.joursRestants)} j
                            </span>
                          ) : tresUrgent ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400">
                              <FaExclamationTriangle className="w-2.5 h-2.5" /> {s.joursRestants} j
                            </span>
                          ) : urgent ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400">
                              <FaExclamationTriangle className="w-2.5 h-2.5" /> {s.joursRestants} j
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                              {s.joursRestants} j
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {s.nombreRedoublements > 0 ? (
                            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 text-xs font-medium">
                              <FaExclamationTriangle className="w-3 h-3" /> {s.nombreRedoublements}
                            </span>
                          ) : (
                            <span className="text-gray-400 dark:text-gray-500">0</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => onTraiter?.(s.agent)}
                            className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 text-xs font-medium transition-colors"
                          >
                            Traiter <FaArrowRight className="w-2.5 h-2.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}