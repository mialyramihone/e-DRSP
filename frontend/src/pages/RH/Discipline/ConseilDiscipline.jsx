import React, { useState, useEffect } from "react";
import {
  FaBalanceScale,
  FaPlus,
  FaTimes,
  FaExclamationTriangle,
} from "react-icons/fa";
import ComboboxAgent from "../components/ComboboxAgent";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

const STATUTS = ["Saisi", "Instruction en cours", "Avis rendu"];
const AVIS = ["Favorable à la sanction", "Défavorable à la sanction"];

const emptyForm = {
  agent: null,
  dateSaisine: "",
  rapporteur: "",
  statut: "Saisi",
  avis: "",
  sanctionProposee: "",
  motivationRequise: false,
};

const SEUIL_ALERTE_JOURS = 60;

function joursEcoules(date) {
  if (!date) return null;
  const diff = Date.now() - new Date(date).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export default function ConseilDiscipline() {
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
      const res = await fetch("/api/discipline/conseil");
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

  async function handleSave() {
    if (!form.agent || !form.dateSaisine || !form.rapporteur) return;
    try {
      const res = await fetch("/api/discipline/conseil", {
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
            <FaBalanceScale className="text-green-700" />
            Conseil de Discipline
          </h1>
          <p className="text-sm text-gray-500">
            Loi n°2003-011, art. 39, 53, 57 — instruction des dossiers
            disciplinaires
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
              <th className="text-left px-4 py-3">Date de saisine</th>
              <th className="text-left px-4 py-3">Rapporteur</th>
              <th className="text-left px-4 py-3">Statut</th>
              <th className="text-left px-4 py-3">Avis</th>
              <th className="text-left px-4 py-3">Délai</th>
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
            {!loading && dossiers.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  Aucun dossier en cours
                </td>
              </tr>
            )}
            {dossiers.map((d) => {
              const jours = joursEcoules(d.dateSaisine);
              const enRetard =
                d.statut !== "Avis rendu" && jours !== null && jours > SEUIL_ALERTE_JOURS;
              return (
                <tr key={d.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    {d.agent?.nom} {d.agent?.prenom}
                  </td>
                  <td className="px-4 py-3">{d.dateSaisine}</td>
                  <td className="px-4 py-3">{d.rapporteur}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                      {d.statut}
                    </span>
                  </td>
                  <td className="px-4 py-3">{d.avis || "—"}</td>
                  <td className="px-4 py-3">
                    {enRetard ? (
                      <span className="flex items-center gap-1 text-amber-700 text-xs">
                        <FaExclamationTriangle /> {jours} j — rapporteur à
                        relancer (art. 57)
                      </span>
                    ) : (
                      jours !== null && `${jours} j`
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
                Nouveau dossier disciplinaire
              </h2>
              <button onClick={requestClose} className="text-gray-400 hover:text-gray-600">
                <FaTimes />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Agent mis en cause
                </label>
                <ComboboxAgent
                  onSelect={(agent) => updateForm({ agent })}
                  value={form.agent}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date de saisine
                </label>
                <input
                  type="date"
                  className={inputBase}
                  value={form.dateSaisine}
                  onChange={(e) => updateForm({ dateSaisine: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Rapporteur désigné
                </label>
                <input
                  className={inputBase}
                  value={form.rapporteur}
                  onChange={(e) => updateForm({ rapporteur: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Statut
                </label>
                <select
                  className={inputBase}
                  value={form.statut}
                  onChange={(e) => updateForm({ statut: e.target.value })}
                >
                  {STATUTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              {form.statut === "Avis rendu" && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Avis du Conseil
                    </label>
                    <select
                      className={inputBase}
                      value={form.avis}
                      onChange={(e) => updateForm({ avis: e.target.value })}
                    >
                      <option value="">-- Sélectionner --</option>
                      {AVIS.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Sanction proposée
                    </label>
                    <input
                      className={inputBase}
                      value={form.sanctionProposee}
                      onChange={(e) =>
                        updateForm({ sanctionProposee: e.target.value })
                      }
                    />
                  </div>
                  <label className="flex items-start gap-2 text-sm bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={form.motivationRequise}
                      onChange={(e) =>
                        updateForm({ motivationRequise: e.target.checked })
                      }
                    />
                    <span>
                      La décision finale ne suivra pas cet avis — une
                      motivation écrite est obligatoire (art. 39, al. 3)
                    </span>
                  </label>
                </>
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