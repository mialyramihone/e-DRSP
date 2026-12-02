import { useState, useEffect, useMemo } from "react";
import {
  FaClipboardCheck,
  FaPlus,
  FaTimes,
  FaExclamationTriangle,
  FaSearch,
  FaUndo,
  FaSyncAlt,
  FaFileExcel,
  FaCheckCircle,
  FaRedo,
  FaTimesCircle,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import Skeleton from "../../../components/Skeleton";
import ComboboxAgent from "../../../components/ComboboxAgent";
import api from "../../../lib/api";
import DossierChecklist from "./components/DossierChecklist";
import { PIECES_PAR_DECISION } from "./constants/pieces";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const TYPES_DECISION = ["Titularisation", "Redoublement de stage", "Licenciement"];

const emptyForm = {
  agent: null,
  typeDecision: "Titularisation",
  dateDecision: "",
  avisCAP: "",
  motifRedoublement: "",
  ancienSuperieur: "",
  nouveauSuperieur: "",
  pieces: {},
};

const typeTone = (type) => {
  switch (type) {
    case "Titularisation":
      return "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
    case "Licenciement":
      return "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400";
    default:
      return "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400";
  }
};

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

function DossierBadge({ decision }) {
  const requises = (PIECES_PAR_DECISION[decision.typeDecision] || []).filter((p) => p.obligatoire);
  const ok = requises.filter((p) => decision.pieces?.[p.id]).length;
  const complet = ok === requises.length;
  return (
    <span
      className={`text-xs font-medium ${
        complet
          ? "text-emerald-600 dark:text-emerald-400"
          : "text-amber-600 dark:text-amber-400"
      }`}
    >
      {ok}/{requises.length}
    </span>
  );
}

export default function Decisions({ prefillAgent, onPrefillConsumed }) {
  const [decisions, setDecisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const [search, setSearch] = useState("");
  const [filtreType, setFiltreType] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [page, setPage] = useState(1);
  const perPage = 15;

  useEffect(() => {
    fetchDecisions();
  }, []);

 useEffect(() => {
    if (!prefillAgent) return;
    setForm({ ...emptyForm, agent: prefillAgent });
    setDirty(false);
    setShowModal(true);
    onPrefillConsumed?.();  
  }, [prefillAgent]);

  async function fetchDecisions() {
    setLoading(true);
    try {
      const { data } = await api.get("/titularisation/decisions");
      setDecisions(data);
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  function updateForm(patch) {
    setForm((f) => ({ ...f, ...patch }));
    setDirty(true);
  }

  function openModal() {
    setForm(emptyForm);
    setDirty(false);
    setShowModal(true);
  }

  function requestClose() {
    dirty ? setShowConfirmClose(true) : setShowModal(false);
  }

  function confirmClose() {
    setShowConfirmClose(false);
    setShowModal(false);
    setForm(emptyForm);
    setDirty(false);
  }

  const memeSuperieur =
    form.typeDecision === "Redoublement de stage" &&
    form.ancienSuperieur &&
    form.nouveauSuperieur &&
    form.ancienSuperieur.trim().toLowerCase() === form.nouveauSuperieur.trim().toLowerCase();

  const piecesRequises = PIECES_PAR_DECISION[form.typeDecision] || [];
  const piecesManquantes = piecesRequises.filter((p) => p.obligatoire && !form.pieces[p.id]);

  async function handleSave() {
    if (!form.agent || !form.dateDecision || !form.avisCAP) return;
    if (form.typeDecision === "Redoublement de stage") {
      if (!form.motifRedoublement) {
        alert("Le motif du redoublement doit être notifié à l'agent (art. 22).");
        return;
      }
      if (memeSuperieur) {
        alert("Le redoublement ne doit pas être effectué sous l'autorité du même supérieur hiérarchique direct (art. 22).");
        return;
      }
    }
    if (piecesManquantes.length > 0) {
      alert(
        `Dossier incomplet. Pièces obligatoires manquantes :\n- ${piecesManquantes
          .map((p) => p.label)
          .join("\n- ")}`
      );
      return;
    }
    try {
      const { data: created } = await api.post("/titularisation/decisions", form);
      setDecisions((prev) => [created, ...prev]);
      confirmClose();
    } catch (e) {
      console.error("Erreur d'enregistrement", e);
      alert(e.response?.data?.message || "Erreur d'enregistrement");
    }
  }

  const stats = useMemo(
    () => ({
      total: decisions.length,
      titularisations: decisions.filter((d) => d.typeDecision === "Titularisation").length,
      redoublements: decisions.filter((d) => d.typeDecision === "Redoublement de stage").length,
      licenciements: decisions.filter((d) => d.typeDecision === "Licenciement").length,
    }),
    [decisions]
  );

  const filtres = useMemo(() => {
    let result = decisions.filter((d) => {
      const term = search.toLowerCase();
      const matchSearch = `${d.agent?.nom || ""} ${d.agent?.prenom || ""}`.toLowerCase().includes(term);
      const matchType = !filtreType || d.typeDecision === filtreType;
      return matchSearch && matchType;
    });

    if (sortBy === "nom") {
      result = [...result].sort((a, b) =>
        `${a.agent?.nom} ${a.agent?.prenom}`.localeCompare(`${b.agent?.nom} ${b.agent?.prenom}`)
      );
    } else if (sortBy === "ancien") {
      result = [...result].reverse();
    }
    return result;
  }, [decisions, search, filtreType, sortBy]);

  const totalPages = Math.ceil(filtres.length / perPage);
  const paginated = filtres.slice((page - 1) * perPage, page * perPage);

  useEffect(() => setPage(1), [search, filtreType, sortBy]);

  const resetFilters = () => {
    setSearch("");
    setFiltreType("");
    setSortBy("recent");
  };

  const exportExcel = () => {
    const rows = filtres.map((d) => {
      const requises = (PIECES_PAR_DECISION[d.typeDecision] || []).filter((p) => p.obligatoire);
      const ok = requises.filter((p) => d.pieces?.[p.id]).length;
      return {
        Nom: d.agent?.nom || "",
        Prénom: d.agent?.prenom || "",
        Décision: d.typeDecision || "",
        Date: d.dateDecision || "",
        "Avis CAP": d.avisCAP || "",
        "Pièces obligatoires": `${ok}/${requises.length}`,
      };
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Decisions");
    XLSX.writeFile(wb, `decisions_titularisation_${Date.now()}.xlsx`);
  };

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaClipboardCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Décisions de titularisation
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Loi n°2003-011, art. 22 — arrêté pris après avis de la CAP
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={fetchDecisions} disabled={loading} className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50" title="Actualiser">
                <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button onClick={exportExcel} disabled={loading} className="inline-flex items-center gap-2 px-4 h-10 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium disabled:opacity-50">
                <FaFileExcel className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Exporter
              </button>
              <button onClick={openModal} className="inline-flex items-center gap-2 px-4 h-10 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors">
                <FaPlus className="w-3.5 h-3.5" /> Nouvelle décision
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
              <StatCard label="Total décisions" value={stats.total} icon={FaClipboardCheck} tone="gray" />
              <StatCard label="Titularisations" value={stats.titularisations} icon={FaCheckCircle} tone="green" />
              <StatCard label="Redoublements" value={stats.redoublements} icon={FaRedo} tone="amber" />
              <StatCard label="Licenciements" value={stats.licenciements} icon={FaTimesCircle} tone="red" />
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
            <select className={`${inputBase} lg:w-56 appearance-none`} value={filtreType} onChange={(e) => setFiltreType(e.target.value)}>
              <option value="">Tous les types</option>
              {TYPES_DECISION.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <select className={`${inputBase} lg:w-44 appearance-none`} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="recent">Plus récents</option>
              <option value="ancien">Plus anciens</option>
              <option value="nom">Nom (A→Z)</option>
            </select>
            {(search || filtreType) && (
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
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{filtres.length}</span> décision(s)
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
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Décision</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Date</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Avis CAP</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Dossier</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <Skeleton variant="table-rows" rows={8} cols={5} />
                ) : filtres.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                      Aucune décision enregistrée
                    </td>
                  </tr>
                ) : (
                  paginated.map((d) => (
                    <tr key={d.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                        {d.agent?.nom} {d.agent?.prenom}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${typeTone(d.typeDecision)}`}>
                          {d.typeDecision}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{d.dateDecision}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400 max-w-xs truncate">{d.avisCAP}</td>
                      <td className="px-4 py-3">
                        <DossierBadge decision={d} />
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

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-800">
            <div className="border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between rounded-t-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                  <FaClipboardCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Nouvelle décision</h2>
              </div>
              <button onClick={requestClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <FaTimes className="w-3 h-3" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Agent stagiaire concerné</label>
                <ComboboxAgent onSelect={(agent) => updateForm({ agent })} value={form.agent} />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Type de décision</label>
                <select
                  className={`${inputBase} appearance-none`}
                  value={form.typeDecision}
                  onChange={(e) => updateForm({ typeDecision: e.target.value, pieces: {} })}
                >
                  {TYPES_DECISION.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Date de la décision</label>
                <input type="date" className={inputBase} value={form.dateDecision} onChange={(e) => updateForm({ dateDecision: e.target.value })} />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Avis de la Commission Administrative Paritaire</label>
                <textarea className={inputBase} rows={2} value={form.avisCAP} onChange={(e) => updateForm({ avisCAP: e.target.value })} />
              </div>

              {form.typeDecision === "Redoublement de stage" && (
                <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-lg p-3 space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-amber-900 dark:text-amber-400 mb-1.5">
                      Motif du redoublement (à notifier à l'agent)
                    </label>
                    <textarea className={inputBase} rows={2} value={form.motifRedoublement} onChange={(e) => updateForm({ motifRedoublement: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-amber-900 dark:text-amber-400 mb-1.5">Ancien supérieur hiérarchique</label>
                      <input className={inputBase} value={form.ancienSuperieur} onChange={(e) => updateForm({ ancienSuperieur: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-amber-900 dark:text-amber-400 mb-1.5">Nouveau supérieur hiérarchique</label>
                      <input className={inputBase} value={form.nouveauSuperieur} onChange={(e) => updateForm({ nouveauSuperieur: e.target.value })} />
                    </div>
                  </div>
                  {memeSuperieur && (
                    <p className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
                      <FaExclamationTriangle className="w-3 h-3" /> Le redoublement ne peut pas se faire sous le même supérieur hiérarchique direct (art. 22).
                    </p>
                  )}
                </div>
              )}

              <DossierChecklist
                items={piecesRequises}
                value={form.pieces}
                onChange={(pieces) => updateForm({ pieces })}
              />
            </div>

            <div className="border-t border-gray-100 dark:border-gray-800 px-6 py-4 flex justify-end gap-3">
              <button onClick={requestClose} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                Annuler
              </button>
              <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors">
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      {showConfirmClose && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-60 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-6 max-w-sm w-full space-y-4 border border-gray-200 dark:border-gray-800">
            <p className="text-sm text-gray-700 dark:text-gray-300">Des modifications non enregistrées seront perdues. Confirmer la fermeture ?</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowConfirmClose(false)} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                Continuer la saisie
              </button>
              <button onClick={confirmClose} className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors">
                Fermer sans enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}