import React, { useState, useEffect } from "react";
import {
  FaPauseCircle,
  FaPlus,
  FaTimes,
  FaTimesCircle,
  FaUndo,
} from "react-icons/fa";
import ComboboxAgent from "../components/ComboboxAgent";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

  const EFFETS = { maintientAvancement: false, maintientRetraite: false };

const emptyForm = {
  agent: null,
  motif: "",
  dateDebut: "",
  dateFinPrevue: "",
};

export default function Disponibilite() {
  const [dispos, setDispos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchDispos();
  }, []);

  async function fetchDispos() {
    setLoading(true);
    try {
      const res = await fetch("/api/positions/disponibilites");
      setDispos(await res.json());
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
    if (!form.agent || !form.dateDebut || !form.motif) return;
    try {
      const res = await fetch("/api/positions/disponibilites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          positionReglementaire: "disponibilite",
          ...EFFETS,
        }),
      });
      const created = await res.json();
      setDispos((prev) => [created, ...prev]);
      confirmClose();
    } catch (e) {
      console.error("Erreur d'enregistrement", e);
    }
  }

  async function handleReintegrer(id) {
    if (
      !window.confirm(
        "Confirmer la réintégration ? Sous réserve d'aptitude à reprendre le service, d'une vacance d'emploi et d'un poste budgétaire (art. 71)."
      )
    )
      return;
    try {
      const res = await fetch(
        `/api/positions/disponibilites/${id}/reintegrer`,
        { method: "PATCH" }
      );
      const updated = await res.json();
      setDispos((prev) => prev.map((d) => (d.id === id ? updated : d)));
    } catch (e) {
      console.error("Erreur de réintégration", e);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
            <FaPauseCircle className="text-green-700" />
            Disponibilité
          </h1>
          <p className="text-sm text-gray-500">
            Loi n°2003-011, art. 69, 71 — position réglementaire
          </p>
        </div>
        <button
          onClick={openModal}
          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl shadow"
        >
          <FaPlus /> Nouvelle disponibilité
        </button>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-900">
        En disponibilité, l'agent cesse de bénéficier de ses droits à
        l'avancement et à la retraite dans son corps d'appartenance (art. 69).
        Ces effets sont fixés par la loi et ne sont pas modifiables agent par
        agent.
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Motif</th>
              <th className="text-left px-4 py-3">Début</th>
              <th className="text-left px-4 py-3">Fin prévue</th>
              <th className="text-left px-4 py-3">Effets</th>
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
            {!loading && dispos.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-400">
                  Aucune disponibilité en cours
                </td>
              </tr>
            )}
            {dispos.map((d) => (
              <tr key={d.id} className="border-t border-gray-100">
                <td className="px-4 py-3">
                  {d.agent?.nom} {d.agent?.prenom}
                </td>
                <td className="px-4 py-3 max-w-xs truncate">{d.motif}</td>
                <td className="px-4 py-3">{d.dateDebut}</td>
                <td className="px-4 py-3">{d.dateFinPrevue || "—"}</td>
                <td className="px-4 py-3">
                  <span className="flex items-center gap-1 text-xs text-gray-500">
                    <FaTimesCircle className="text-gray-400" /> Avancement et
                    retraite suspendus
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      d.statut === "Réintégré"
                        ? "bg-gray-100 text-gray-600"
                        : "bg-amber-100 text-amber-800"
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
                Nouvelle disponibilité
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
                  Motif
                </label>
                <textarea
                  className={inputBase}
                  rows={2}
                  value={form.motif}
                  onChange={(e) => updateForm({ motif: e.target.value })}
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

              <div className="flex gap-3">
                <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs bg-gray-100 text-gray-600">
                  <FaTimesCircle /> Avancement suspendu
                </span>
                <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs bg-gray-100 text-gray-600">
                  <FaTimesCircle /> Retraite suspendue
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