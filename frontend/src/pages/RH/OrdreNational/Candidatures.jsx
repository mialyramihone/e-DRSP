import React, { useState, useEffect } from "react";
import { FaMedal, FaPlus, FaTimes } from "react-icons/fa";
import ComboboxAgent from "../components/ComboboxAgent";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

// Réf. art. 51 : tout service exceptionnel rendu à la Nation ouvre droit à
// l'une des récompenses suivantes, accordées par arrêté du Ministre dont
// relève l'agent. Elles ne donnent droit à aucun rappel de solde.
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
      const res = await fetch("/api/ordre-national/candidatures");
      setCandidatures(await res.json());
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
      const res = await fetch("/api/ordre-national/candidatures", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const created = await res.json();
      setCandidatures((prev) => [created, ...prev]);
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
            <FaMedal className="text-green-700" />
            Candidatures à récompense
          </h1>
          <p className="text-sm text-gray-500">
            Loi n°2003-011, art. 51 — service exceptionnel rendu à la Nation
          </p>
        </div>
        <button
          onClick={openModal}
          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl shadow"
        >
          <FaPlus /> Nouvelle candidature
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Récompense proposée</th>
              <th className="text-left px-4 py-3">Date</th>
              <th className="text-left px-4 py-3">Proposé par</th>
              <th className="text-left px-4 py-3">Statut</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                  Chargement...
                </td>
              </tr>
            )}
            {!loading && candidatures.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                  Aucune candidature enregistrée
                </td>
              </tr>
            )}
            {candidatures.map((c) => (
              <tr key={c.id} className="border-t border-gray-100">
                <td className="px-4 py-3">
                  {c.agent?.nom} {c.agent?.prenom}
                </td>
                <td className="px-4 py-3">{c.typeRecompense}</td>
                <td className="px-4 py-3">{c.dateProposition}</td>
                <td className="px-4 py-3">{c.proposePar}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      c.statut === "Accordée"
                        ? "bg-green-100 text-green-800"
                        : c.statut === "Rejetée"
                        ? "bg-red-100 text-red-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {c.statut || "En attente"}
                  </span>
                </td>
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
                Nouvelle candidature
              </h2>
              <button onClick={requestClose} className="text-gray-400 hover:text-gray-600">
                <FaTimes />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Agent proposé
                </label>
                <ComboboxAgent
                  onSelect={(agent) => updateForm({ agent })}
                  value={form.agent}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type de récompense
                </label>
                <select
                  className={inputBase}
                  value={form.typeRecompense}
                  onChange={(e) =>
                    updateForm({ typeRecompense: e.target.value })
                  }
                >
                  {TYPES_RECOMPENSE.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description du service exceptionnel
                </label>
                <textarea
                  className={inputBase}
                  rows={3}
                  value={form.serviceExceptionnel}
                  onChange={(e) =>
                    updateForm({ serviceExceptionnel: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de la proposition
                  </label>
                  <input
                    type="date"
                    className={inputBase}
                    value={form.dateProposition}
                    onChange={(e) =>
                      updateForm({ dateProposition: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Proposé par
                  </label>
                  <input
                    className={inputBase}
                    value={form.proposePar}
                    onChange={(e) => updateForm({ proposePar: e.target.value })}
                  />
                </div>
              </div>

              <p className="text-xs text-gray-500">
                Ces récompenses ne donnent droit à aucun rappel de solde
                (art. 51 dernier alinéa).
              </p>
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