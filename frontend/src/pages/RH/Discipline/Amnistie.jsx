import React, { useState, useEffect } from "react";
import { FaScroll, FaPlus, FaTimes, FaInfoCircle } from "react-icons/fa";
import ComboboxAgent from "../components/ComboboxAgent";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

const TYPES_AMNISTIE = ["Amnistie pénale", "Amnistie disciplinaire"];

const emptyForm = {
  agent: null,
  type: "Amnistie pénale",
  sanctionConcernee: "",
  dateDecret: "",
  referenceDecret: "",
  publicationJO: false,
};

export default function Amnistie() {
  const [amnisties, setAmnisties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchAmnisties();
  }, []);

  async function fetchAmnisties() {
    setLoading(true);
    try {
      const res = await fetch("/api/discipline/amnisties");
      setAmnisties(await res.json());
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
    if (!form.agent || !form.sanctionConcernee || !form.dateDecret) return;
    try {
      const res = await fetch("/api/discipline/amnisties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const created = await res.json();
      setAmnisties((prev) => [created, ...prev]);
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
            <FaScroll className="text-green-700" />
            Amnistie
          </h1>
          <p className="text-sm text-gray-500">
            Loi n°2003-011, art. 58-59 — remise des sanctions disciplinaires
          </p>
        </div>
        <button
          onClick={openModal}
          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl shadow"
        >
          <FaPlus /> Nouvelle amnistie
        </button>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-2 text-sm text-blue-900">
        <FaInfoCircle className="mt-0.5 shrink-0" />
        <p>
          L'amnistie entraîne la remise de la sanction mais jamais de rappel
          de solde (art. 58). L'amnistie disciplinaire requiert un décret pris
          après avis du Conseil de Discipline.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Type</th>
              <th className="text-left px-4 py-3">Sanction concernée</th>
              <th className="text-left px-4 py-3">Date du décret</th>
              <th className="text-left px-4 py-3">Publication JO</th>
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
            {!loading && amnisties.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                  Aucune amnistie enregistrée
                </td>
              </tr>
            )}
            {amnisties.map((a) => (
              <tr key={a.id} className="border-t border-gray-100">
                <td className="px-4 py-3">
                  {a.agent?.nom} {a.agent?.prenom}
                </td>
                <td className="px-4 py-3">{a.type}</td>
                <td className="px-4 py-3">{a.sanctionConcernee}</td>
                <td className="px-4 py-3">{a.dateDecret}</td>
                <td className="px-4 py-3">
                  {a.publicationJO ? (
                    <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                      Publiée
                    </span>
                  ) : (
                    <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-600">
                      Non publiée
                    </span>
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
                Nouvelle amnistie
              </h2>
              <button onClick={requestClose} className="text-gray-400 hover:text-gray-600">
                <FaTimes />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Agent bénéficiaire
                </label>
                <ComboboxAgent
                  onSelect={(agent) => updateForm({ agent })}
                  value={form.agent}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type d'amnistie
                </label>
                <select
                  className={inputBase}
                  value={form.type}
                  onChange={(e) => updateForm({ type: e.target.value })}
                >
                  {TYPES_AMNISTIE.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sanction concernée
                </label>
                <input
                  className={inputBase}
                  placeholder="Ex : Blâme du 12/03/2025"
                  value={form.sanctionConcernee}
                  onChange={(e) =>
                    updateForm({ sanctionConcernee: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date du décret
                </label>
                <input
                  type="date"
                  className={inputBase}
                  value={form.dateDecret}
                  onChange={(e) => updateForm({ dateDecret: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Référence du décret
                </label>
                <input
                  className={inputBase}
                  value={form.referenceDecret}
                  onChange={(e) =>
                    updateForm({ referenceDecret: e.target.value })
                  }
                />
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.publicationJO}
                  onChange={(e) =>
                    updateForm({ publicationJO: e.target.checked })
                  }
                />
                Publiée au Journal Officiel (art. 59)
              </label>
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