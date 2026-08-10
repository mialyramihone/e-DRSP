import React, { useState, useEffect } from "react";
import { FaUserClock, FaPlus, FaTimes, FaExclamationTriangle } from "react-icons/fa";
import ComboboxAgent from "../components/ComboboxAgent";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

const DUREE_STAGE_MOIS = 12;

const emptyForm = {
  agent: null,
  dateDebutStage: "",
  superieurHierarchique: "",
  origineRecrutement: "concours_direct",
  nombreRedoublements: 0,
};

function dateFinStage(dateDebut, nbRedoublements) {
  if (!dateDebut) return null;
  const d = new Date(dateDebut);
  d.setMonth(d.getMonth() + DUREE_STAGE_MOIS * (1 + nbRedoublements));
  return d;
}

export default function AgentsStagiaires() {
  const [stagiaires, setStagiaires] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchStagiaires();
  }, []);

  async function fetchStagiaires() {
    setLoading(true);
    try {
      const res = await fetch("/api/titularisation/stagiaires");
      setStagiaires(await res.json());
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
    if (!form.agent || !form.dateDebutStage || !form.superieurHierarchique) return;
    try {
      const res = await fetch("/api/titularisation/stagiaires", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const created = await res.json();
      setStagiaires((prev) => [created, ...prev]);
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
            <FaUserClock className="text-green-700" />
            Agents stagiaires
          </h1>
          <p className="text-sm text-gray-500">
            Loi n°2003-011, art. 22 — stage probatoire d'un an
          </p>
        </div>
        <button
          onClick={openModal}
          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl shadow"
        >
          <FaPlus /> Nouveau stagiaire
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Début de stage</th>
              <th className="text-left px-4 py-3">Fin prévue</th>
              <th className="text-left px-4 py-3">Supérieur hiérarchique</th>
              <th className="text-left px-4 py-3">Redoublements</th>
              <th className="text-left px-4 py-3">Statut</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  Chargement...
                </td>
              </tr>
            )}
            {!loading && stagiaires.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  Aucun agent stagiaire enregistré
                </td>
              </tr>
            )}
            {stagiaires.map((s) => {
              const fin = dateFinStage(s.dateDebutStage, s.nombreRedoublements);
              return (
                <tr key={s.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    {s.agent?.nom} {s.agent?.prenom}
                  </td>
                  <td className="px-4 py-3">{s.dateDebutStage}</td>
                  <td className="px-4 py-3">{fin?.toLocaleDateString("fr-FR")}</td>
                  <td className="px-4 py-3">{s.superieurHierarchique}</td>
                  <td className="px-4 py-3">
                    {s.nombreRedoublements > 0 ? (
                      <span className="flex items-center gap-1 text-amber-700">
                        <FaExclamationTriangle /> {s.nombreRedoublements}
                      </span>
                    ) : (
                      "0"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        s.statut === "Titularisé"
                          ? "bg-green-100 text-green-800"
                          : s.statut === "Licencié"
                          ? "bg-red-100 text-red-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {s.statut || "En stage"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-xl">
              <h2 className="text-lg font-semibold text-green-800">
                Nouvel agent stagiaire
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mode de recrutement
                </label>
                <select
                  className={inputBase}
                  value={form.origineRecrutement}
                  onChange={(e) =>
                    updateForm({ origineRecrutement: e.target.value })
                  }
                >
                  <option value="concours_direct">Concours direct</option>
                  <option value="concours_professionnel">
                    Concours professionnel
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date de début de stage
                </label>
                <input
                  type="date"
                  className={inputBase}
                  value={form.dateDebutStage}
                  onChange={(e) =>
                    updateForm({ dateDebutStage: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Supérieur hiérarchique direct
                </label>
                <input
                  className={inputBase}
                  value={form.superieurHierarchique}
                  onChange={(e) =>
                    updateForm({ superieurHierarchique: e.target.value })
                  }
                />
              </div>

              {form.dateDebutStage && (
                <p className="text-xs text-gray-500">
                  Fin de stage prévue :{" "}
                  {dateFinStage(
                    form.dateDebutStage,
                    form.nombreRedoublements
                  )?.toLocaleDateString("fr-FR")}{" "}
                  (durée fixée uniformément à un an, art. 22)
                </p>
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