import React, { useState, useEffect } from "react";
import {
  FaClipboardCheck,
  FaPlus,
  FaTimes,
  FaExclamationTriangle,
} from "react-icons/fa";
import ComboboxAgent from "../components/ComboboxAgent";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

const TYPES_DECISION = ["Titularisation", "Redoublement de stage", "Licenciement"];

const emptyForm = {
  agent: null,
  typeDecision: "Titularisation",
  dateDecision: "",
  avisCAP: "",
  motifRedoublement: "",
  ancienSuperieur: "",
  nouveauSuperieur: "",
};

export default function Decisions() {
  const [decisions, setDecisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchDecisions();
  }, []);

  async function fetchDecisions() {
    setLoading(true);
    try {
      const res = await fetch("/api/titularisation/decisions");
      setDecisions(await res.json());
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
    form.ancienSuperieur.trim().toLowerCase() ===
      form.nouveauSuperieur.trim().toLowerCase();

  async function handleSave() {
    if (!form.agent || !form.dateDecision || !form.avisCAP) return;
    if (form.typeDecision === "Redoublement de stage") {
      if (!form.motifRedoublement) {
        alert("Le motif du redoublement doit être notifié à l'agent (art. 22).");
        return;
      }
      if (memeSuperieur) {
        alert(
          "Le redoublement ne doit pas être effectué sous l'autorité du même supérieur hiérarchique direct (art. 22)."
        );
        return;
      }
    }
    try {
      const res = await fetch("/api/titularisation/decisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const created = await res.json();
      setDecisions((prev) => [created, ...prev]);
      confirmClose();
    } catch (e) {
      console.error("Erreur d'enregistrement", e);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
            <FaClipboardCheck className="text-green-700" />
            Décisions de titularisation
          </h1>
          <p className="text-sm text-gray-500">
            Loi n°2003-011, art. 22 — arrêté pris après avis de la CAP
          </p>
        </div>
        <button
          onClick={openModal}
          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl shadow"
        >
          <FaPlus /> Nouvelle décision
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Décision</th>
              <th className="text-left px-4 py-3">Date</th>
              <th className="text-left px-4 py-3">Avis CAP</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-gray-400">
                  Chargement...
                </td>
              </tr>
            )}
            {!loading && decisions.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-gray-400">
                  Aucune décision enregistrée
                </td>
              </tr>
            )}
            {decisions.map((d) => (
              <tr key={d.id} className="border-t border-gray-100">
                <td className="px-4 py-3">
                  {d.agent?.nom} {d.agent?.prenom}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      d.typeDecision === "Titularisation"
                        ? "bg-green-100 text-green-800"
                        : d.typeDecision === "Licenciement"
                        ? "bg-red-100 text-red-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {d.typeDecision}
                  </span>
                </td>
                <td className="px-4 py-3">{d.dateDecision}</td>
                <td className="px-4 py-3 max-w-xs truncate">{d.avisCAP}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-xl">
              <h2 className="text-lg font-semibold text-green-800">
                Nouvelle décision
              </h2>
              <button onClick={requestClose} className="text-gray-400 hover:text-gray-600">
                <FaTimes />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Agent stagiaire concerné
                </label>
                <ComboboxAgent
                  onSelect={(agent) => updateForm({ agent })}
                  value={form.agent}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type de décision
                </label>
                <select
                  className={inputBase}
                  value={form.typeDecision}
                  onChange={(e) => updateForm({ typeDecision: e.target.value })}
                >
                  {TYPES_DECISION.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date de la décision
                </label>
                <input
                  type="date"
                  className={inputBase}
                  value={form.dateDecision}
                  onChange={(e) => updateForm({ dateDecision: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Avis de la Commission Administrative Paritaire
                </label>
                <textarea
                  className={inputBase}
                  rows={2}
                  value={form.avisCAP}
                  onChange={(e) => updateForm({ avisCAP: e.target.value })}
                />
              </div>

              {form.typeDecision === "Redoublement de stage" && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-amber-900 mb-1">
                      Motif du redoublement (à notifier à l'agent)
                    </label>
                    <textarea
                      className={inputBase}
                      rows={2}
                      value={form.motifRedoublement}
                      onChange={(e) =>
                        updateForm({ motifRedoublement: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-amber-900 mb-1">
                        Ancien supérieur hiérarchique
                      </label>
                      <input
                        className={inputBase}
                        value={form.ancienSuperieur}
                        onChange={(e) =>
                          updateForm({ ancienSuperieur: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-amber-900 mb-1">
                        Nouveau supérieur hiérarchique
                      </label>
                      <input
                        className={inputBase}
                        value={form.nouveauSuperieur}
                        onChange={(e) =>
                          updateForm({ nouveauSuperieur: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  {memeSuperieur && (
                    <p className="flex items-center gap-2 text-sm text-red-600">
                      <FaExclamationTriangle /> Le redoublement ne peut pas se
                      faire sous le même supérieur hiérarchique direct (art. 22).
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="border-t border-gray-100 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={requestClose}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 rounded-lg bg-green-700 hover:bg-green-800 text-white"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      {showConfirmClose && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-60 p-4">
          <div className="bg-white rounded-xl shadow-lg p-6 max-w-sm w-full space-y-4">
            <p className="text-sm text-gray-700">
              Des modifications non enregistrées seront perdues. Confirmer la
              fermeture ?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirmClose(false)}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
              >
                Continuer la saisie
              </button>
              <button
                onClick={confirmClose}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white"
              >
                Fermer sans enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}