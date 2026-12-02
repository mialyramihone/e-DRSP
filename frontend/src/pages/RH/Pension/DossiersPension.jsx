import { useState, useEffect, useMemo } from "react";
import {
  FaFileContract,
  FaPlus,
  FaTimes,
  FaSearch,
  FaUndo,
  FaSyncAlt,
  FaFileExcel,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import Skeleton from "../../../components/Skeleton";
import ComboboxAgent from "../../../components/ComboboxAgent";
import api from "../../../lib/api";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const REGIMES = [
  { valeur: "anciennete", label: "Retraite d'ancienneté (25 ans de services)" },
  { valeur: "proportionnelle", label: "Retraite proportionnelle (15 ans de services)" },
  { valeur: "compensateur", label: "Retraite entre 45 et 55 ans (traitement compensateur)" },
  { valeur: "office", label: "Mise à la retraite d'office (limite d'âge, 60 ans)" },
];

const emptyForm = {
  agent: null,
  regime: "anciennete",
  dateDemande: "",
  anneesServiceEffectif: "",
  motif: "",
};

export default function DossiersPension() {
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const [search, setSearch] = useState("");
  const [filtreRegime, setFiltreRegime] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 15;

  useEffect(() => {
    fetchDossiers();
  }, []);

  async function fetchDossiers() {
    setLoading(true);
    try {
      const res = await api.get("/pension/dossiers");
      const data = res.data.data ?? res.data;
      setDossiers(Array.isArray(data) ? data : []);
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

  const conditionNonRespectee =
    (form.regime === "anciennete" && form.anneesServiceEffectif && Number(form.anneesServiceEffectif) < 25) ||
    (form.regime === "proportionnelle" && form.anneesServiceEffectif && Number(form.anneesServiceEffectif) < 15);

  async function handleSave() {
    if (!form.agent || !form.dateDemande) return;
    if (conditionNonRespectee) {
      alert("Le nombre d'années de services effectifs ne remplit pas la condition légale pour ce régime (art. 75).");
      return;
    }
    try {
      const res = await api.post("/pension/dossiers", {
        ...form,
        agent_id: form.agent?.id,
      });
      const created = res.data.data ?? res.data;
      setDossiers((prev) => [created, ...prev]);
      confirmClose();
    } catch (e) {
      console.error("Erreur d'enregistrement", e);
    }
  }

  const filtres = useMemo(() => {
    return dossiers.filter((d) => {
      const term = search.toLowerCase();
      const matchSearch = `${d.agent?.nom ?? ""} ${d.agent?.prenom ?? ""}`.toLowerCase().includes(term);
      const matchRegime = !filtreRegime || d.regime === filtreRegime;
      const matchStatut = !filtreStatut || (d.statut || "En instruction") === filtreStatut;
      return matchSearch && matchRegime && matchStatut;
    });
  }, [dossiers, search, filtreRegime, filtreStatut]);

  const totalPages = Math.ceil(filtres.length / perPage);
  const paginated = filtres.slice((page - 1) * perPage, page * perPage);

  useEffect(() => setPage(1), [search, filtreRegime, filtreStatut]);

  const resetFilters = () => {
    setSearch("");
    setFiltreRegime("");
    setFiltreStatut("");
  };

  const exportExcel = () => {
    const rows = filtres.map((d) => ({
      Nom: d.agent?.nom || "",
      Prénom: d.agent?.prenom || "",
      Régime: REGIMES.find((r) => r.valeur === d.regime)?.label || d.regime,
      "Date demande": d.dateDemande || "",
      "Années service": d.anneesServiceEffectif || "",
      Statut: d.statut || "En instruction",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "DossiersPension");
    XLSX.writeFile(wb, `dossiers_pension_${Date.now()}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaFileContract className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Dossiers de pension
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Loi n°2003-011, art. 75 — demandes de mise à la retraite
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={fetchDossiers} disabled={loading} className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50" title="Actualiser">
                <FaSyncAlt className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button onClick={exportExcel} disabled={loading} className="inline-flex items-center gap-2 px-4 h-10 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium disabled:opacity-50">
                <FaFileExcel className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Exporter
              </button>
              <button onClick={openModal} className="inline-flex items-center gap-2 px-4 h-10 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors">
                <FaPlus className="w-3.5 h-3.5" /> Nouveau dossier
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
            <select className={`${inputBase} lg:w-72 appearance-none`} value={filtreRegime} onChange={(e) => setFiltreRegime(e.target.value)}>
              <option value="">Tous les régimes</option>
              {REGIMES.map((r) => <option key={r.valeur} value={r.valeur}>{r.label}</option>)}
            </select>
            <select className={`${inputBase} lg:w-52 appearance-none`} value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
              <option value="">Tous les statuts</option>
              <option value="En instruction">En instruction</option>
              <option value="Admis">Admis</option>
              <option value="Rejeté">Rejeté</option>
            </select>
            {(search || filtreRegime || filtreStatut) && (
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
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{filtres.length}</span> dossier(s)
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
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Régime</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Date demande</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Ancienneté</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Statut</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <Skeleton variant="table-rows" rows={8} cols={5} />
                ) : filtres.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                      Aucun dossier de pension enregistré
                    </td>
                  </tr>
                ) : (
                  paginated.map((d) => (
                    <tr key={d.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">{d.agent?.nom} {d.agent?.prenom}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{REGIMES.find((r) => r.valeur === d.regime)?.label || d.regime}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{d.dateDemande}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                        {d.anneesServiceEffectif ? `${d.anneesServiceEffectif} ans` : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${
                          d.statut === "Admis"
                            ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                            : d.statut === "Rejeté"
                            ? "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400"
                            : "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400"
                        }`}>
                          {d.statut || "En instruction"}
                        </span>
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
                  <FaFileContract className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Nouveau dossier de pension</h2>
              </div>
              <button onClick={requestClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <FaTimes className="w-3 h-3" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Agent</label>
                <ComboboxAgent onSelect={(agent) => updateForm({ agent })} value={form.agent} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Régime invoqué</label>
                <select className={`${inputBase} appearance-none`} value={form.regime} onChange={(e) => updateForm({ regime: e.target.value })}>
                  {REGIMES.map((r) => <option key={r.valeur} value={r.valeur}>{r.label}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Date de la demande</label>
                  <input type="date" className={inputBase} value={form.dateDemande} onChange={(e) => updateForm({ dateDemande: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Années de services effectifs</label>
                  <input type="number" className={inputBase} value={form.anneesServiceEffectif} onChange={(e) => updateForm({ anneesServiceEffectif: e.target.value })} />
                </div>
              </div>

              {conditionNonRespectee && (
                <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg p-3">
                  Ce nombre d'années ne remplit pas la condition minimale du régime sélectionné (art. 75).
                </p>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Motif / observations</label>
                <textarea className={inputBase} rows={2} value={form.motif} onChange={(e) => updateForm({ motif: e.target.value })} />
              </div>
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