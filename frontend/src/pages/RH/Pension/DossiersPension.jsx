import React, { useState, useEffect } from "react";
import { FaFileContract, FaPlus, FaTimes } from "react-icons/fa";
import ComboboxAgent from "../components/ComboboxAgent";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

// Réf. art. 75 : la demande précise le régime invoqué par l'agent. Chaque
// régime a des conditions propres qui doivent être vérifiées avant
// transmission pour arrêté (cf. PrevisionRetraite.jsx pour la simulation
// d'éligibilité).
const REGIMES = [
  { valeur: "anciennete", label: "Retraite d'ancienneté (25 ans de services)" },
  { valeur: "proportionnelle", label: "Retraite proportionnelle (15 ans de services)" },
  { valeur: "compensateur", label: "Retraite entre 45 et 55 ans (traitement compensateur)" },
  { valeur: "office", label: "Mise à la retraite d'office (limite d'âge, 60 ans)" },
];

const emptyForm = {
  agent: null,
  regime: "anciennete",
  dateDemande: "",
  anneesServiceEffectif: "",
  motif: "",
};

export default function DossiersPension() {
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchDossiers();
  }, []);

  async function fetchDossiers() {
    setLoading(true);
    try {
      const res = await fetch("/api/pension/dossiers");
      setDossiers(await res.json());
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

  const conditionNonRespectee =
    (form.regime === "anciennete" &&
      form.anneesServiceEffectif &&
      Number(form.anneesServiceEffectif) < 25) ||
    (form.regime === "proportionnelle" &&
      form.anneesServiceEffectif &&
      Number(form.anneesServiceEffectif) < 15);

  async function handleSave() {
    if (!form.agent || !form.dateDemande) return;
    if (conditionNonRespectee) {
      alert(
        "Le nombre d'années de services effectifs ne remplit pas la condition légale pour ce régime (art. 75)."
      );
      return;
    }
    try {
      const res = await fetch("/api/pension/dossiers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const created = await res.json();
      setDossiers((prev) => [created, ...prev]);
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
            <FaFileContract className="text-green-700" />
            Dossiers de pension
          </h1>
          <p className="text-sm text-gray-500">
            Loi n°2003-011, art. 75 — demandes de mise à la retraite
          </p>
        </div>
        <button
          onClick={openModal}
          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl shadow"
        >
          <FaPlus /> Nouveau dossier
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Régime</th>
              <th className="text-left px-4 py-3">Date de la demande</th>
              <th className="text-left px-4 py-3">Ancienneté déclarée</th>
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
            {!loading && dossiers.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                  Aucun dossier de pension enregistré
                </td>
              </tr>
            )}
            {dossiers.map((d) => (
              <tr key={d.id} className="border-t border-gray-100">
                <td className="px-4 py-3">
                  {d.agent?.nom} {d.agent?.prenom}
                </td>
                <td className="px-4 py-3">
                  {REGIMES.find((r) => r.valeur === d.regime)?.label || d.regime}
                </td>
                <td className="px-4 py-3">{d.dateDemande}</td>
                <td className="px-4 py-3">{d.anneesServiceEffectif} ans</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      d.statut === "Admis"
                        ? "bg-green-100 text-green-800"
                        : d.statut === "Rejeté"
                        ? "bg-red-100 text-red-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {d.statut || "En instruction"}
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
                Nouveau dossier de pension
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
                  Régime invoqué
                </label>
                <select
                  className={inputBase}
                  value={form.regime}
                  onChange={(e) => updateForm({ regime: e.target.value })}
                >
                  {REGIMES.map((r) => (
                    <option key={r.valeur} value={r.valeur}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de la demande
                  </label>
                  <input
                    type="date"
                    className={inputBase}
                    value={form.dateDemande}
                    onChange={(e) => updateForm({ dateDemande: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Années de services effectifs
                  </label>
                  <input
                    type="number"
                    className={inputBase}
                    value={form.anneesServiceEffectif}
                    onChange={(e) =>
                      updateForm({ anneesServiceEffectif: e.target.value })
                    }
                  />
                </div>
              </div>

              {conditionNonRespectee && (
                <p className="text-xs text-red-600">
                  Ce nombre d'années ne remplit pas la condition minimale du
                  régime sélectionné (art. 75).
                </p>
              )}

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