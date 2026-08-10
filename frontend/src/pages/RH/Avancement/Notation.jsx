import React, { useState, useEffect } from "react";
import {
  FaStarHalfAlt,
  FaPlus,
  FaTimes,
  FaExclamationTriangle,
} from "react-icons/fa";
import ComboboxAgent from "../components/ComboboxAgent";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

// Réf. art. 42 : note chiffrée annuelle + appréciation générale, attribuée
// par le supérieur hiérarchique direct et le Ministre, après avis des
// autorités intermédiaires.
// Réf. art. 43 : la note définitive est communiquée à l'agent, qui peut
// saisir la CAP en cas de contestation.
// Réf. art. 44 : en cas de carence ou refus de notation, l'agent est noté
// d'office par le Ministre chargé de la Fonction Publique, après avis CAP.
const emptyForm = {
  agent: null,
  annee: new Date().getFullYear(),
  noteChiffree: "",
  appreciation: "",
  noteurDirect: "",
  notationOffice: false, // art. 44
};

export default function Notation() {
  const [notations, setNotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchNotations();
  }, []);

  async function fetchNotations() {
    setLoading(true);
    try {
      const res = await fetch("/api/avancement/notations");
      setNotations(await res.json());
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
    if (!form.agent || !form.noteChiffree || !form.appreciation) return;
    if (!form.notationOffice && !form.noteurDirect) {
      alert(
        "Le supérieur hiérarchique direct doit être renseigné, sauf en cas de notation d'office (art. 44)."
      );
      return;
    }
    try {
      const res = await fetch("/api/avancement/notations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const created = await res.json();
      setNotations((prev) => [created, ...prev]);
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
            <FaStarHalfAlt className="text-green-700" />
            Notation annuelle
          </h1>
          <p className="text-sm text-gray-500">
            Loi n°2003-011, art. 42-44 — note chiffrée et appréciation
            générale
          </p>
        </div>
        <button
          onClick={openModal}
          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl shadow"
        >
          <FaPlus /> Nouvelle notation
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Année</th>
              <th className="text-left px-4 py-3">Note</th>
              <th className="text-left px-4 py-3">Appréciation</th>
              <th className="text-left px-4 py-3">Notateur</th>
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
            {!loading && notations.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                  Aucune notation enregistrée
                </td>
              </tr>
            )}
            {notations.map((n) => (
              <tr key={n.id} className="border-t border-gray-100">
                <td className="px-4 py-3">
                  {n.agent?.nom} {n.agent?.prenom}
                </td>
                <td className="px-4 py-3">{n.annee}</td>
                <td className="px-4 py-3 font-medium">{n.noteChiffree}</td>
                <td className="px-4 py-3 max-w-xs truncate">{n.appreciation}</td>
                <td className="px-4 py-3">
                  {n.notationOffice ? (
                    <span className="flex items-center gap-1 text-amber-700 text-xs">
                      <FaExclamationTriangle /> Notation d'office (art. 44)
                    </span>
                  ) : (
                    n.noteurDirect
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
                Nouvelle notation
              </h2>
              <button onClick={requestClose} className="text-gray-400 hover:text-gray-600">
                <FaTimes />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Agent
                </label>
                <ComboboxAgent
                  onSelect={(agent) => updateForm({ agent })}
                  value={form.agent}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Année
                  </label>
                  <input
                    type="number"
                    className={inputBase}
                    value={form.annee}
                    onChange={(e) =>
                      updateForm({ annee: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Note chiffrée (/20)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    className={inputBase}
                    value={form.noteChiffree}
                    onChange={(e) =>
                      updateForm({ noteChiffree: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Appréciation générale
                </label>
                <textarea
                  className={inputBase}
                  rows={3}
                  value={form.appreciation}
                  onChange={(e) => updateForm({ appreciation: e.target.value })}
                />
              </div>

              <label className="flex items-start gap-2 text-sm bg-amber-50 border border-amber-200 rounded-lg p-3">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={form.notationOffice}
                  onChange={(e) =>
                    updateForm({ notationOffice: e.target.checked, noteurDirect: "" })
                  }
                />
                <span>
                  Notation d'office par le Ministre chargé de la Fonction
                  Publique — carence ou refus de notation constaté (art. 44)
                </span>
              </label>

              {!form.notationOffice && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Supérieur hiérarchique direct (notateur)
                  </label>
                  <input
                    className={inputBase}
                    value={form.noteurDirect}
                    onChange={(e) =>
                      updateForm({ noteurDirect: e.target.value })
                    }
                  />
                </div>
              )}

              <p className="text-xs text-gray-500">
                La note définitive sera communiquée à l'agent, qui pourra
                saisir la CAP en cas de contestation (art. 43).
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