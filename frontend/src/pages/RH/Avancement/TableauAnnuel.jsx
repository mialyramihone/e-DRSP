import React, { useState, useEffect } from "react";
import {
  FaListOl,
  FaPlus,
  FaTimes,
  FaCheckCircle,
  FaClock,
} from "react-icons/fa";
import ComboboxAgent from "../components/ComboboxAgent";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

// Réf. art. 48 : l'avancement de l'échelon le plus élevé d'une classe à
// l'échelon de début de la classe supérieure a lieu au profit des agents
// inscrits, au mérite, au tableau annuel d'avancement (après avis CAP).
// L'inscription a lieu uniformément au bout de trois ans d'ancienneté
// dans l'échelon le plus élevé de la classe en cours.
const DUREE_ANCIENNETE_ANS = 3;

const emptyForm = {
  agent: null,
  classeActuelle: "",
  dateAncienneteEchelon: "",
  avisCAP: "",
  merite: "",
};

export default function TableauAnnuel() {
  const [inscriptions, setInscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchInscriptions();
  }, []);

  async function fetchInscriptions() {
    setLoading(true);
    try {
      const res = await fetch("/api/avancement/tableau-annuel");
      setInscriptions(await res.json());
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
    if (!form.agent || !form.classeActuelle || !form.dateAncienneteEchelon) return;
    try {
      const res = await fetch("/api/avancement/tableau-annuel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const created = await res.json();
      setInscriptions((prev) => [created, ...prev]);
      confirmClose();
    } catch (e) {
      console.error("Erreur d'enregistrement", e);
    }
  }

  async function handleValiderAvis(id) {
    try {
      const res = await fetch(`/api/avancement/tableau-annuel/${id}/valider`, {
        method: "PATCH",
      });
      const updated = await res.json();
      setInscriptions((prev) => prev.map((i) => (i.id === id ? updated : i)));
    } catch (e) {
      console.error("Erreur de validation", e);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
            <FaListOl className="text-green-700" />
            Tableau annuel d'avancement
          </h1>
          <p className="text-sm text-gray-500">
            Loi n°2003-011, art. 48 — inscription au mérite après 3 ans
            d'ancienneté, avis CAP
          </p>
        </div>
        <button
          onClick={openModal}
          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl shadow"
        >
          <FaPlus /> Nouvelle inscription
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Classe actuelle</th>
              <th className="text-left px-4 py-3">Ancienneté échelon</th>
              <th className="text-left px-4 py-3">Avis CAP</th>
              <th className="text-left px-4 py-3">Statut</th>
              <th className="px-4 py-3"></th>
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
            {!loading && inscriptions.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  Aucune inscription enregistrée
                </td>
              </tr>
            )}
            {inscriptions.map((i) => (
              <tr key={i.id} className="border-t border-gray-100">
                <td className="px-4 py-3">
                  {i.agent?.nom} {i.agent?.prenom}
                </td>
                <td className="px-4 py-3">{i.classeActuelle}</td>
                <td className="px-4 py-3">{i.dateAncienneteEchelon}</td>
                <td className="px-4 py-3 max-w-xs truncate">{i.avisCAP || "—"}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      i.statut === "Avis rendu"
                        ? "bg-green-100 text-green-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {i.statut || "Inscrit"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {i.statut !== "Avis rendu" && (
                    <button
                      onClick={() => handleValiderAvis(i.id)}
                      className="flex items-center gap-1 text-green-700 hover:text-green-900 text-xs justify-end"
                    >
                      <FaClock /> Enregistrer l'avis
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
                Nouvelle inscription au tableau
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
                  Classe actuelle
                </label>
                <select
                  className={inputBase}
                  value={form.classeActuelle}
                  onChange={(e) =>
                    updateForm({ classeActuelle: e.target.value })
                  }
                >
                  <option value="">-- Sélectionner --</option>
                  <option value="Deuxième classe">Deuxième classe</option>
                  <option value="Première classe">Première classe</option>
                  <option value="Principalat">Principalat</option>
                  <option value="Classe exceptionnelle">
                    Classe exceptionnelle
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date d'atteinte de l'échelon le plus élevé de cette classe
                </label>
                <input
                  type="date"
                  className={inputBase}
                  value={form.dateAncienneteEchelon}
                  onChange={(e) =>
                    updateForm({ dateAncienneteEchelon: e.target.value })
                  }
                />
                <p className="text-xs text-gray-500 mt-1">
                  Inscription possible uniformément après {DUREE_ANCIENNETE_ANS}{" "}
                  ans d'ancienneté à ce niveau (art. 48)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Éléments de mérite (facultatif)
                </label>
                <textarea
                  className={inputBase}
                  rows={2}
                  value={form.merite}
                  onChange={(e) => updateForm({ merite: e.target.value })}
                />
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