import { useState, useEffect, useMemo } from "react";
import { FaMedal, FaPlus, FaTimes } from "react-icons/fa";
import Skeleton from "../../../components/Skeleton";
import ComboboxAgent from "../../../components/ComboboxAgent";
import api from "../../../lib/api";

const API_CANDIDATURES = "/ordre-national/candidatures";

const inputBase =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

const TYPES_RECOMPENSE = [
  "Lettre de félicitation ministérielle",
  "Majoration d'ancienneté d'échelon",
  "Surclassement d'échelon",
  "Avancement immédiat de classe",
];

const emptyForm = {
  agent: null,
  typeRecompense: "Lettre de félicitation ministérielle",
  serviceExceptionnel: "",
  dateProposition: "",
  proposePar: "",
};

export default function Candidatures() {
  const [candidatures, setCandidatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchCandidatures();
  }, []);

  async function fetchCandidatures() {
    setLoading(true);
    try {
      const res = await api.get(API_CANDIDATURES);
      const data = res.data.data ?? res.data;
      setCandidatures(Array.isArray(data) ? data : []);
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

  async function handleSave() {
    if (!form.agent || !form.serviceExceptionnel || !form.dateProposition) return;
    try {
      const res = await api.post(API_CANDIDATURES, {
        ...form,
        agent_id: form.agent?.id,
      });
      const created = res.data.data ?? res.data;
      setCandidatures((prev) => [created, ...prev]);
      confirmClose();
    } catch (e) {
      console.error("Erreur d'enregistrement", e);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* HEADER */}
        <div className="pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                <FaMedal className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                  Candidatures à récompense
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Loi n°2003-011, art. 51 — service exceptionnel rendu à la Nation
                </p>
              </div>
            </div>
            <button
              onClick={openModal}
              className="inline-flex items-center gap-2 px-4 h-10 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              <FaPlus className="w-3.5 h-3.5" />
              Nouvelle candidature
            </button>
          </div>
        </div>

        {/* TABLEAU */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
          <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-b border-gray-100 dark:border-gray-800 text-xs">
            {loading ? (
              <span className="text-gray-400 dark:text-gray-500">Chargement…</span>
            ) : (
              <span className="text-gray-500 dark:text-gray-400">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{candidatures.length}</span> candidature(s)
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                <tr>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Agent</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Récompense proposée</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Date</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Proposé par</th>
                  <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Statut</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <Skeleton variant="table-rows" rows={6} cols={5} />
                ) : candidatures.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                      Aucune candidature enregistrée
                    </td>
                  </tr>
                ) : (
                  candidatures.map((c) => (
                    <tr key={c.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">
                        {c.agent?.nom} {c.agent?.prenom}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{c.typeRecompense}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{c.dateProposition}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{c.proposePar}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${
                            c.statut === "Accordée"
                              ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                              : c.statut === "Rejetée"
                              ? "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400"
                              : "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400"
                          }`}
                        >
                          {c.statut || "En attente"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-800">
            <div className="border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between rounded-t-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                  <FaMedal className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Nouvelle candidature</h2>
              </div>
              <button onClick={requestClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <FaTimes className="w-3 h-3" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Agent proposé</label>
                <ComboboxAgent onSelect={(agent) => updateForm({ agent })} value={form.agent} />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Type de récompense</label>
                <select
                  className={`${inputBase} appearance-none`}
                  value={form.typeRecompense}
                  onChange={(e) => updateForm({ typeRecompense: e.target.value })}
                >
                  {TYPES_RECOMPENSE.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description du service exceptionnel</label>
                <textarea
                  className={inputBase}
                  rows={3}
                  value={form.serviceExceptionnel}
                  onChange={(e) => updateForm({ serviceExceptionnel: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Date de la proposition</label>
                  <input
                    type="date"
                    className={inputBase}
                    value={form.dateProposition}
                    onChange={(e) => updateForm({ dateProposition: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Proposé par</label>
                  <input
                    className={inputBase}
                    value={form.proposePar}
                    onChange={(e) => updateForm({ proposePar: e.target.value })}
                  />
                </div>
              </div>

              <p className="text-xs text-gray-500 dark:text-gray-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-lg p-3">
                Ces récompenses ne donnent droit à aucun rappel de solde (art. 51 dernier alinéa).
              </p>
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