import React, { useState, useEffect } from "react";
import {
  FaExchangeAlt,
  FaPlus,
  FaTimes,
  FaCheckCircle,
  FaUndo,
} from "react-icons/fa";
import ComboboxAgent from "../components/ComboboxAgent";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

const EFFETS = { maintientAvancement: true, maintientRetraite: true };

const emptyForm = {
  agent: null,
  organismeAccueil: "",
  dateDebut: "",
  dateFinPrevue: "",
  remunerationProvenanceSuperieure: false, 
  motif: "",
};

export default function Detachement() {
  const [detachements, setDetachements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchDetachements();
  }, []);

  async function fetchDetachements() {
    setLoading(true);
    try {
      const res = await fetch("/api/positions/detachements");
      setDetachements(await res.json());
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
    if (!form.agent || !form.organismeAccueil || !form.dateDebut) return;
    try {
      const res = await fetch("/api/positions/detachements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          positionReglementaire: "detachement",
          ...EFFETS,
        }),
      });
      const created = await res.json();
      setDetachements((prev) => [created, ...prev]);
      confirmClose();
    } catch (e) {
      console.error("Erreur d'enregistrement", e);
    }
  }

  async function handleReintegrer(id) {
   
    if (
      !window.confirm(
        "Confirmer la réintégration ? Cela suppose l'aptitude de l'agent, une vacance d'emploi et un poste budgétaire disponible (art. 71)."
      )
    )
      return;
    try {
      const res = await fetch(`/api/positions/detachements/${id}/reintegrer`, {
        method: "PATCH",
      });
      const updated = await res.json();
      setDetachements((prev) => prev.map((d) => (d.id === id ? updated : d)));
    } catch (e) {
      console.error("Erreur de réintégration", e);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
            <FaExchangeAlt className="text-green-700" />
            Détachement
          </h1>
          <p className="text-sm text-gray-500">
            Loi n°2003-011, art. 67, 71 — position réglementaire
          </p>
        </div>
        <button
          onClick={openModal}
          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl shadow"
        >
          <FaPlus /> Nouveau détachement
        </button>
      </div>

      <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-900">
        En détachement, l'agent conserve ses droits à l'avancement et à la
        retraite dans son corps d'origine (art. 67 al. 2). Ces effets sont
        fixés par la loi et ne sont pas modifiables agent par agent.
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Organisme d'accueil</th>
              <th className="text-left px-4 py-3">Début</th>
              <th className="text-left px-4 py-3">Fin prévue</th>
              <th className="text-left px-4 py-3">Rémunération</th>
              <th className="text-left px-4 py-3">Statut</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-400">
                  Chargement...
                </td>
              </tr>
            )}
            {!loading && detachements.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-400">
                  Aucun détachement en cours
                </td>
              </tr>
            )}
            {detachements.map((d) => (
              <tr key={d.id} className="border-t border-gray-100">
                <td className="px-4 py-3">
                  {d.agent?.nom} {d.agent?.prenom}
                </td>
                <td className="px-4 py-3">{d.organismeAccueil}</td>
                <td className="px-4 py-3">{d.dateDebut}</td>
                <td className="px-4 py-3">{d.dateFinPrevue || "—"}</td>
                <td className="px-4 py-3">
                  {d.remunerationProvenanceSuperieure
                    ? "Provenance (maintenue)"
                    : "Nouvel emploi"}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      d.statut === "Réintégré"
                        ? "bg-gray-100 text-gray-600"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {d.statut || "En cours"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {d.statut !== "Réintégré" && (
                    <button
                      onClick={() => handleReintegrer(d.id)}
                      className="flex items-center gap-1 text-green-700 hover:text-green-900 text-xs"
                    >
                      <FaUndo /> Réintégrer
                    </button>
                  )}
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
                Nouveau détachement
              </h2>
              <button onClick={requestClose} className="text-gray-400 hover:text-gray-600">
                <FaTimes />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Agent concerné
                </label>
                <ComboboxAgent
                  onSelect={(agent) => updateForm({ agent })}
                  value={form.agent}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Organisme d'accueil
                </label>
                <input
                  className={inputBase}
                  value={form.organismeAccueil}
                  onChange={(e) =>
                    updateForm({ organismeAccueil: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de début
                  </label>
                  <input
                    type="date"
                    className={inputBase}
                    value={form.dateDebut}
                    onChange={(e) => updateForm({ dateDebut: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de fin prévue
                  </label>
                  <input
                    type="date"
                    className={inputBase}
                    value={form.dateFinPrevue}
                    onChange={(e) =>
                      updateForm({ dateFinPrevue: e.target.value })
                    }
                  />
                </div>
              </div>

              <label className="flex items-start gap-2 text-sm bg-gray-50 border border-gray-200 rounded-lg p-3">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={form.remunerationProvenanceSuperieure}
                  onChange={(e) =>
                    updateForm({
                      remunerationProvenanceSuperieure: e.target.checked,
                    })
                  }
                />
                <span>
                  La rémunération de provenance est supérieure : l'agent la
                  conserve (art. 67 al. 3)
                </span>
              </label>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Motif / observations
                </label>
                <textarea
                  className={inputBase}
                  rows={2}
                  value={form.motif}
                  onChange={(e) => updateForm({ motif: e.target.value })}
                />
              </div>

              <div className="flex gap-3">
                <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs bg-green-100 text-green-800">
                  <FaCheckCircle /> Avancement maintenu
                </span>
                <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs bg-green-100 text-green-800">
                  <FaCheckCircle /> Retraite maintenue
                </span>
              </div>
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