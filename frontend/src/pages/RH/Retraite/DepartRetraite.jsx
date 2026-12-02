import { useState, useEffect, useMemo } from "react";
import {
  FaDoorOpen,
  FaTimes,
  FaExclamationTriangle,
  FaInfoCircle,
  FaSearch,
  FaUndo,
  FaSyncAlt,
  FaFileExcel,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import Skeleton from "../../../components/Skeleton";
import api from "../../../lib/api";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const MOIS_MAX_INDEMNITE = 12;

export default function DepartRetraite() {
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filtreRegime, setFiltreRegime] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 15;

  const [selection, setSelection] = useState(null);
  const [decision, setDecision] = useState({
    dateEffet: "",
    referenceArrete: "",
    dernierSalaire: "",
    moisIndemnite: "",
  });

  useEffect(() => {
    fetchDossiersEnInstruction();
  }, []);

  async function fetchDossiersEnInstruction() {
    setLoading(true);
    try {
      const res = await api.get("/pension/dossiers", { params: { statut: "En instruction" } });
      const data = res.data.data ?? res.data;
      setDossiers(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Erreur de chargement", e);
    } finally {
      setLoading(false);
    }
  }

  function ouvrirDossier(d) {
    setSelection(d);
    setDecision({ dateEffet: "", referenceArrete: "", dernierSalaire: "", moisIndemnite: "" });
  }

  const moisDepasse = Number(decision.moisIndemnite) > MOIS_MAX_INDEMNITE;
  const indemniteEstimee =
    decision.dernierSalaire && decision.moisIndemnite
      ? Number(decision.dernierSalaire) * Number(decision.moisIndemnite)
      : null;

  async function handleAdmettre() {
    if (!decision.dateEffet || !decision.referenceArrete) return;
    if (moisDepasse) {
      alert(`L'indemnité d'installation ne peut pas dépasser ${MOIS_MAX_INDEMNITE} mois du dernier salaire (art. 75).`);
      return;
    }
    try {
      await api.patch(`/pension/dossiers/${selection.id}/admettre`, decision);
      setDossiers((prev) => prev.filter((d) => d.id !== selection.id));
      setSelection(null);
    } catch (e) {
      console.error("Erreur d'admission à la retraite", e);
    }
  }

  const regimesDisponibles = useMemo(
    () => [...new Set(dossiers.map((d) => d.regime).filter(Boolean))].sort(),
    [dossiers]
  );

  const filtres = useMemo(() => {
    return dossiers.filter((d) => {
      const term = search.toLowerCase();
      const matchSearch = `${d.agent?.nom ?? ""} ${d.agent?.prenom ?? ""}`.toLowerCase().includes(term);
      const matchRegime = !filtreRegime || d.regime === filtreRegime;
      return matchSearch && matchRegime;
    });
  }, [dossiers, search, filtreRegime]);

  const totalPages = Math.ceil(filtres.length / perPage);
  const paginated = filtres.slice((page - 1) * perPage, page * perPage);

  useEffect(() => setPage(1), [search, filtreRegime]);

  const resetFilters = () => {
    setSearch("");
    setFiltreRegime("");
  };

  const exportExcel = () => {
    const rows = filtres.map((d) => ({
      Nom: d.agent?.nom || "",
      Prénom: d.agent?.prenom || "",
      Régime: d.regime || "",
      "Date demande": d.dateDemande || "",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "DepartRetraite");
    XLSX.writeFile(wb, `departs_retraite_${Date.now()}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaDoorOpen className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Départ à la retraite
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Loi n°2003-011, art. 75 — admission par arrêté et indemnité d'installation
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={fetchDossiersEnInstruction} disabled={loading} className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50" title="Actualiser">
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
              <input
                className={`${inputBase} pl-9`}
                placeholder="Rechercher un agent..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select className={`${inputBase} lg:w-64 appearance-none`} value={filtreRegime} onChange={(e) => setFiltreRegime(e.target.value)}>
              <option value="">Tous les régimes</option>
              {regimesDisponibles.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            {(search || filtreRegime) && (
              <button onClick={resetFilters} className="inline-flex items-center gap-2 px-4 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium">
                <FaUndo className="w-3.5 h-3.5" /> Réinitialiser
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LISTE */}
          <div className="lg:col-span-1 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
            <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-b border-gray-100 dark:border-gray-800 text-xs font-medium flex items-center justify-between">
              <span className="text-gray-500 dark:text-gray-400">Dossiers en instruction</span>
              {!loading && (
                <span className="bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[10px] px-2 py-0.5 rounded-full font-semibold">
                  {filtres.length}
                </span>
              )}
            </div>
            <div className="max-h-125 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
              {loading ? (
                <div className="p-4 space-y-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-lg">
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-3/4 rounded-md bg-gray-200 dark:bg-gray-700 animate-pulse" />
                        <div className="h-2.5 w-1/2 rounded-md bg-gray-100 dark:bg-gray-800 animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filtres.length === 0 ? (
                <p className="p-6 text-sm text-gray-400 dark:text-gray-500 text-center">
                  Aucun dossier en instruction
                </p>
              ) : (
                paginated.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => ouvrirDossier(d)}
                    className={`w-full text-left px-4 py-3 text-sm hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors ${
                      selection?.id === d.id ? "bg-emerald-50 dark:bg-emerald-500/10 border-l-2 border-emerald-600" : ""
                    }`}
                  >
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {d.agent?.nom} {d.agent?.prenom}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{d.regime}</p>
                  </button>
                ))
              )}
            </div>

            {!loading && totalPages > 1 && (
              <div className="bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 px-3 py-2 flex justify-between items-center text-xs">
                <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="px-2 py-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 transition-colors">
                  ←
                </button>
                <span className="text-gray-500 dark:text-gray-400">{page} / {totalPages}</span>
                <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="px-2 py-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 transition-colors">
                  →
                </button>
              </div>
            )}
          </div>

          {/* DETAIL */}
          <div className="lg:col-span-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-6">
            {!selection ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3">
                  <FaDoorOpen className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-sm text-gray-400 dark:text-gray-500">
                  Sélectionnez un dossier à traiter
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    {selection.agent?.nom} {selection.agent?.prenom}
                  </h2>
                  <button onClick={() => setSelection(null)} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <FaTimes className="w-3 h-3" />
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Date d'effet du départ</label>
                    <input type="date" className={inputBase} value={decision.dateEffet} onChange={(e) => setDecision((d) => ({ ...d, dateEffet: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Référence de l'arrêté</label>
                    <input className={inputBase} value={decision.referenceArrete} onChange={(e) => setDecision((d) => ({ ...d, referenceArrete: e.target.value }))} />
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800 rounded-lg p-4 space-y-3">
                  <p className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    <FaInfoCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Indemnité d'installation de retraite
                  </p>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Dernier salaire mensuel</label>
                      <input type="number" className={inputBase} value={decision.dernierSalaire} onChange={(e) => setDecision((d) => ({ ...d, dernierSalaire: e.target.value }))} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Nombre de mois (max {MOIS_MAX_INDEMNITE})</label>
                      <input type="number" max={MOIS_MAX_INDEMNITE} className={inputBase} value={decision.moisIndemnite} onChange={(e) => setDecision((d) => ({ ...d, moisIndemnite: e.target.value }))} />
                    </div>
                  </div>
                  {moisDepasse && (
                    <p className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
                      <FaExclamationTriangle className="w-3 h-3" /> Le plafond légal de {MOIS_MAX_INDEMNITE} mois est dépassé (art. 75).
                    </p>
                  )}
                  {indemniteEstimee !== null && !moisDepasse && (
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      Indemnité estimée :{" "}
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {indemniteEstimee.toLocaleString("fr-FR")} Ar
                      </span>
                    </p>
                  )}
                </div>

                <div className="flex justify-end pt-2">
                  <button onClick={handleAdmettre} className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors">
                    Admettre à la retraite
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}