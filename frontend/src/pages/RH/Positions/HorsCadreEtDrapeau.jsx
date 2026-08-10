import React, { useState, useEffect } from "react";
import {
  FaFlagCheckered,
  FaShieldAlt,
  FaPlus,
  FaTimes,
  FaCheckCircle,
  FaTimesCircle,
  FaUndo,
} from "react-icons/fa";
import ComboboxAgent from "../components/ComboboxAgent";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";


const EFFETS_PAR_TYPE = {
  hors_cadre: { maintientAvancement: true, maintientRetraite: false },
  sous_le_drapeau: { maintientAvancement: false, maintientRetraite: false },
};

const emptyForm = {
  agent: null,
  type: "hors_cadre", 
  organismeAccueil: "", 
  dateDebut: "",
  dateFinPrevue: "",
  motif: "",
};

export default function HorsCadreEtDrapeau() {
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchPositions();
  }, []);

  async function fetchPositions() {
    setLoading(true);
    try {
      const res = await fetch("/api/positions/hors-cadre-et-drapeau");
      setPositions(await res.json());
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
    if (!form.agent || !form.dateDebut) return;
    if (form.type === "hors_cadre" && !form.organismeAccueil) return;
    try {
      const res = await fetch("/api/positions/hors-cadre-et-drapeau", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          positionReglementaire: form.type,
          ...EFFETS_PAR_TYPE[form.type],
        }),
      });
      const created = await res.json();
      setPositions((prev) => [created, ...prev]);
      confirmClose();
    } catch (e) {
      console.error("Erreur d'enregistrement", e);
    }
  }

  async function handleReintegrer(id) {
    if (
      !window.confirm(
        "Confirmer la réintégration ? Sous réserve d'aptitude, de vacance d'emploi et de poste budgétaire (art. 71)."
      )
    )
      return;
    try {
      const res = await fetch(
        `/api/positions/hors-cadre-et-drapeau/${id}/reintegrer`,
        { method: "PATCH" }
      );
      const updated = await res.json();
      setPositions((prev) => prev.map((p) => (p.id === id ? updated : p)));
    } catch (e) {
      console.error("Erreur de réintégration", e);
    }
  }

  const effets = EFFETS_PAR_TYPE[form.type];

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
            <FaFlagCheckered className="text-green-700" />
            Hors cadre &amp; sous le drapeau
          </h1>
          <p className="text-sm text-gray-500">
            Loi n°2003-011, art. 68, 70, 71 — positions réglementaires
          </p>
        </div>
        <button
          onClick={openModal}
          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl shadow"
        >
          <FaPlus /> Nouvelle position
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Position</th>
              <th className="text-left px-4 py-3">Organisme / contexte</th>
              <th className="text-left px-4 py-3">Début</th>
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
            {!loading && positions.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-400">
                  Aucune position en cours
                </td>
              </tr>
            )}
            {positions.map((p) => {
              const e = EFFETS_PAR_TYPE[p.type];
              return (
                <tr key={p.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    {p.agent?.nom} {p.agent?.prenom}
                  </td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-1">
                      {p.type === "hors_cadre" ? (
                        <FaFlagCheckered className="text-green-700" />
                      ) : (
                        <FaShieldAlt className="text-green-700" />
                      )}
                      {p.type === "hors_cadre" ? "Hors cadre" : "Sous le drapeau"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {p.type === "hors_cadre" ? p.organismeAccueil : "Service national"}
                  </td>
                  <td className="px-4 py-3">{p.dateDebut}</td>
                  <td className="px-4 py-3 text-xs text-gray-500 space-y-0.5">
                    <div className="flex items-center gap-1">
                      {e.maintientAvancement ? (
                        <FaCheckCircle className="text-green-600" />
                      ) : (
                        <FaTimesCircle className="text-gray-400" />
                      )}
                      Avancement
                    </div>
                    <div className="flex items-center gap-1">
                      {e.maintientRetraite ? (
                        <FaCheckCircle className="text-green-600" />
                      ) : (
                        <FaTimesCircle className="text-gray-400" />
                      )}
                      Retraite
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        p.statut === "Réintégré"
                          ? "bg-gray-100 text-gray-600"
                          : "bg-green-100 text-green-800"
                      }`}
                    >
                      {p.statut || "En cours"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {p.statut !== "Réintégré" && (
                      <button
                        onClick={() => handleReintegrer(p.id)}
                        className="flex items-center gap-1 text-green-700 hover:text-green-900 text-xs"
                      >
                        <FaUndo /> Réintégrer
                      </button>
                    )}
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
                Nouvelle position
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

              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    checked={form.type === "hors_cadre"}
                    onChange={() => updateForm({ type: "hors_cadre" })}
                  />
                  Hors cadre (art. 68)
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    checked={form.type === "sous_le_drapeau"}
                    onChange={() => updateForm({ type: "sous_le_drapeau" })}
                  />
                  Sous le drapeau (art. 70)
                </label>
              </div>

              {form.type === "hors_cadre" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Organisme public d'accueil
                  </label>
                  <input
                    className={inputBase}
                    value={form.organismeAccueil}
                    onChange={(e) =>
                      updateForm({ organismeAccueil: e.target.value })
                    }
                  />
                </div>
              )}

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
                <span
                  className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs ${
                    effets.maintientAvancement
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {effets.maintientAvancement ? <FaCheckCircle /> : <FaTimesCircle />}
                  Avancement {effets.maintientAvancement ? "maintenu" : "suspendu"}
                </span>
                <span
                  className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs ${
                    effets.maintientRetraite
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {effets.maintientRetraite ? <FaCheckCircle /> : <FaTimesCircle />}
                  Retraite {effets.maintientRetraite ? "maintenue" : "suspendue"}
                </span>
              </div>
              {form.type === "sous_le_drapeau" && (
                <p className="text-xs text-gray-500">
                  L'agent ne perçoit que la solde militaire pendant cette
                  période (art. 70).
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