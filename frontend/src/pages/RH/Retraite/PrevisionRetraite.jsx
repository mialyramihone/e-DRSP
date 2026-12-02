import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaHourglassHalf, FaSearch, FaCheckCircle, FaExclamationTriangle,
  FaUndo, FaSyncAlt, FaFileExcel, FaPlay, FaBell, FaShieldAlt,
  FaCalendarAlt, FaClipboardList, FaHistory,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import api from "../../../lib/api";
import FichePrevision from "./FichePrevision";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const thClass =
  "text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400";

const PHASE_TONE = {
  atteinte: "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400",
  rappel:   "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400",
  a_venir:  "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400",
  inconnu:  "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400",
};

const scoreTone = (s) =>
  s >= 80 ? "text-emerald-700 dark:text-emerald-400"
  : s >= 60 ? "text-amber-700 dark:text-amber-400"
  : "text-red-700 dark:text-red-400";

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("fr-FR") : "—";

export default function PrevisionRetraite() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filtre, setFiltre] = useState("");
  const [page, setPage] = useState(1);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const perPage = 15;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [dash, list] = await Promise.all([
        api.get("/retraite/previsions/dashboard"),
        api.get("/retraite/previsions", { params: { phase: filtre || undefined } }),
      ]);
      setStats(dash.data);
      setRows(list.data.data ?? list.data);
    } catch (e) {
      console.error("Erreur de chargement des prévisions", e);
    } finally {
      setLoading(false);
    }
  }, [filtre]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtres = useMemo(() => {
    return rows.filter((r) => {
      const nom = `${r.agent?.nom ?? ""} ${r.agent?.prenom ?? ""}`.toLowerCase();
      return nom.includes(search.toLowerCase());
    });
  }, [rows, search]);

  const totalPages = Math.max(1, Math.ceil(filtres.length / perPage));
  const paginated = filtres.slice((page - 1) * perPage, page * perPage);
  useEffect(() => setPage(1), [search, filtre]);

  const demarrerProcedure = (agent) =>
    navigate({ search: "?section=dossiers" },
             { state: { demarrer: { agent, typeDossier: "limite_age" } } });

  const exportExcel = () => {
    const data = filtres.map((r) => ({
      Nom: r.agent?.nom || "",
      Prénom: r.agent?.prenom || "",
      "Date prévisionnelle": formatDate(r.date_previsionnelle),
      "Scénario retenu": r.scenario_retenu || "",
      Phase: r.phase,
      "Jours restants": r.jours_restants ?? "",
      "Score fiabilité (%)": r.score_fiabilite,
      "Anomalies": (r.anomalies ?? []).length,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "PrevisionsRetraite");
    XLSX.writeFile(wb, `previsions_${Date.now()}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
              <FaHourglassHalf className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                Prévision intelligente des départs
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Analyse croisée des données administratives, scoring de fiabilité, détection d'anomalies et recommandations
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={fetchData} disabled={loading} className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50" title="Actualiser">
              <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button onClick={exportExcel} className="inline-flex items-center gap-2 px-4 h-10 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium">
              <FaFileExcel className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Exporter
            </button>
          </div>
        </div>

        {/* KPI DASHBOARD */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Agents suivis",           value: stats.total_agents,        icon: FaHourglassHalf, tone: "text-emerald-600" },
              { label: `Départs ${new Date().getFullYear()}`, value: stats.departs_cette_annee, icon: FaCalendarAlt, tone: "text-blue-600" },
              { label: "Départs < 12 mois",       value: stats.departs_12_mois,      icon: FaBell,          tone: "text-amber-600" },
              { label: "À traiter en priorité",   value: stats.a_traiter,            icon: FaExclamationTriangle, tone: "text-red-600" },
              { label: "Données à vérifier",      value: stats.donnees_a_verifier,   icon: FaShieldAlt,     tone: "text-purple-600" },
              { label: "Dossiers incomplets",     value: stats.dossiers_incomplets,  icon: FaClipboardList, tone: "text-indigo-600" },
              { label: "Alertes non lues",        value: stats.alertes_non_lues,     icon: FaBell,          tone: "text-orange-600" },
              { label: "Scénarios calculés",      value: rows.length,                icon: FaHistory,       tone: "text-slate-600" },
            ].map((k, i) => (
              <div key={i} className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">{k.label}</p>
                  <k.icon className={`w-3.5 h-3.5 ${k.tone}`} />
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">{k.value ?? "—"}</p>
              </div>
            ))}
          </div>
        )}

        {/* FILTRES */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-3.5 text-gray-400 w-3.5 h-3.5" />
              <input className={`${inputBase} pl-9`} placeholder="Rechercher un agent..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className={`${inputBase} lg:w-60 appearance-none`} value={filtre} onChange={(e) => setFiltre(e.target.value)}>
              <option value="">Toutes les situations</option>
              <option value="atteinte">Limite atteinte</option>
              <option value="rappel">À anticiper (≤ 6 mois)</option>
              <option value="a_venir">Situation normale</option>
              <option value="inconnu">Données insuffisantes</option>
            </select>
            {(search || filtre) && (
              <button onClick={() => { setSearch(""); setFiltre(""); }} className="inline-flex items-center gap-2 px-4 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium">
                <FaUndo className="w-3.5 h-3.5" /> Réinitialiser
              </button>
            )}
          </div>
        </div>

        {/* TABLEAU */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                <tr>
                  <th className={thClass}>Agent</th>
                  <th className={thClass}>Date prévisionnelle</th>
                  <th className={thClass}>Scénario retenu</th>
                  <th className={thClass}>Phase</th>
                  <th className={thClass}>Fiabilité</th>
                  <th className={thClass}>Anomalies</th>
                  <th className={thClass}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400">Chargement…</td></tr>
                ) : paginated.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400">Aucune prévision</td></tr>
                ) : paginated.map((r) => {
                  const dossierOuvert = r.agent?.dossier_retraite_existe;
                  const prioritaire = ["rappel", "atteinte"].includes(r.phase);
                  return (
                    <tr key={r.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 align-top">
                      <td className="px-4 py-3">
                        <button onClick={() => setSelectedAgent(r)} className="font-medium text-gray-900 dark:text-gray-100 hover:text-emerald-600 dark:hover:text-emerald-400 text-left">
                          {r.agent?.nom} {r.agent?.prenom}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{formatDate(r.date_previsionnelle)}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400 text-xs uppercase">{r.scenario_retenu ?? "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${PHASE_TONE[r.phase] ?? PHASE_TONE.inconnu}`}>
                          {r.phase === "atteinte" ? "Atteinte" : r.phase === "rappel" ? `${r.jours_restants} j` : r.phase}
                        </span>
                      </td>
                      <td className={`px-4 py-3 font-semibold ${scoreTone(r.score_fiabilite)}`}>{r.score_fiabilite}%</td>
                      <td className="px-4 py-3">
                        {(r.anomalies ?? []).length === 0 ? (
                          <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <FaCheckCircle className="w-2.5 h-2.5" /> Aucune
                          </span>
                        ) : (
                          <button onClick={() => setSelectedAgent(r)} className="text-xs text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1">
                            <FaExclamationTriangle className="w-2.5 h-2.5" /> {r.anomalies.length} à vérifier
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3 space-y-2">
                        {dossierOuvert ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                            <FaCheckCircle className="w-2.5 h-2.5" /> Dossier ouvert
                          </span>
                        ) : prioritaire ? (
                          <button onClick={() => demarrerProcedure(r.agent)} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">
                            <FaPlay className="w-2.5 h-2.5" /> Démarrer la procédure
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                        <button onClick={() => setSelectedAgent(r)} className="block text-xs text-gray-500 dark:text-gray-400 hover:underline">
                          Voir le détail du calcul
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
              <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 disabled:opacity-40">← Précédent</button>
              <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 disabled:opacity-40">Suivant →</button>
            </div>
          )}
        </div>
      </div>

      {selectedAgent && (
        <FichePrevision
          agentId={selectedAgent.agent_id ?? selectedAgent.agent?.id}
          onClose={() => setSelectedAgent(null)}
          onRecalculer={() => { setSelectedAgent(null); fetchData(); }}
        />
      )}
    </div>
  );
}