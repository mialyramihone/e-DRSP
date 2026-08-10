import React, { useState, useEffect } from "react";
import {
  FaUserSlash,
  FaPlus,
  FaTimes,
  FaExclamationTriangle,
  FaCheckCircle,
} from "react-icons/fa";
import ComboboxAgent from "../components/ComboboxAgent";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

const DELAI_LEGAL_MOIS = 6;

const emptyForm = {
  agent: null,
  dateSuspension: "",
  motif: "",
  demandeTraductionConseil: false, 
  incarceration: false, 
  statut: "Suspendu", 
};

function ajouterMois(dateStr, mois) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + mois);
  return d;
}

function joursRestants(dateLimite) {
  if (!dateLimite) return null;
  return Math.ceil((dateLimite.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export default function Suspensions() {
  const [suspensions, setSuspensions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchSuspensions();
  }, []);

  async function fetchSuspensions() {
    setLoading(true);
    try {
      const res = await fetch("/api/discipline/suspensions");
      setSuspensions(await res.json());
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
    if (!form.agent || !form.dateSuspension || !form.motif) return;
    if (!form.demandeTraductionConseil) {
      alert(
        "La suspension doit être accompagnée d'une demande de traduction devant le Conseil de Discipline (art. 54)."
      );
      return;
    }
    try {
      const res = await fetch("/api/discipline/suspensions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const created = await res.json();
      setSuspensions((prev) => [created, ...prev]);
      confirmClose();
    } catch (e) {
      console.error("Erreur d'enregistrement", e);
    }
  }

  async function handleReintegrer(id) {
    try {
      const res = await fetch(`/api/discipline/suspensions/${id}/reintegrer`, {
        method: "PATCH",
      });
      const updated = await res.json();
      setSuspensions((prev) => prev.map((s) => (s.id === id ? updated : s)));
    } catch (e) {
      console.error("Erreur de réintégration", e);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
            <FaUserSlash className="text-green-700" />
            Suspensions provisoires
          </h1>
          <p className="text-sm text-gray-500">
            Loi n°2003-011, art. 54-55 — faute grave incompatible avec les
            intérêts du service
          </p>
        </div>
        <button
          onClick={openModal}
          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl shadow"
        >
          <FaPlus /> Nouvelle suspension
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent</th>
              <th className="text-left px-4 py-3">Date suspension</th>
              <th className="text-left px-4 py-3">Date limite (6 mois)</th>
              <th className="text-left px-4 py-3">Statut</th>
              <th className="px-4 py-3"></th>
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
            {!loading && suspensions.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                  Aucune suspension en cours
                </td>
              </tr>
            )}
            {suspensions.map((s) => {
              const dateLimite = s.incarceration
                ? null
                : ajouterMois(s.dateSuspension, DELAI_LEGAL_MOIS);
              const restants = dateLimite ? joursRestants(dateLimite) : null;
              const depasse =
                s.statut === "Suspendu" && restants !== null && restants <= 0;
              return (
                <tr key={s.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">
                    {s.agent?.nom} {s.agent?.prenom}
                  </td>
                  <td className="px-4 py-3">{s.dateSuspension}</td>
                  <td className="px-4 py-3">
                    {s.incarceration
                      ? "Suspendu (incarcération, art. 55)"
                      : dateLimite?.toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        s.statut === "Suspendu"
                          ? "bg-amber-100 text-amber-800"
                          : s.statut === "Réintégré"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {s.statut}
                    </span>
                    {depasse && (
                      <div className="flex items-center gap-1 text-red-600 text-xs mt-1">
                        <FaExclamationTriangle /> Délai de 6 mois dépassé —
                        réintégration due (art. 55)
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {s.statut === "Suspendu" && (
                      <button
                        onClick={() => handleReintegrer(s.id)}
                        className="flex items-center gap-1 text-green-700 hover:text-green-900 text-xs"
                      >
                        <FaCheckCircle /> Réintégrer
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
                Nouvelle suspension provisoire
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
                  Date de suspension
                </label>
                <input
                  type="date"
                  className={inputBase}
                  value={form.dateSuspension}
                  onChange={(e) =>
                    updateForm({ dateSuspension: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Motif (faute grave)
                </label>
                <textarea
                  className={inputBase}
                  rows={3}
                  value={form.motif}
                  onChange={(e) => updateForm({ motif: e.target.value })}
                />
              </div>

              <label className="flex items-start gap-2 text-sm bg-amber-50 border border-amber-200 rounded-lg p-3">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={form.demandeTraductionConseil}
                  onChange={(e) =>
                    updateForm({ demandeTraductionConseil: e.target.checked })
                  }
                />
                <span>
                  Demande de traduction devant le Conseil de Discipline jointe
                  (obligatoire, art. 54 al. 2)
                </span>
              </label>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.incarceration}
                  onChange={(e) =>
                    updateForm({ incarceration: e.target.checked })
                  }
                />
                Agent incarcéré (suspend le délai de 6 mois, art. 55)
              </label>

              <p className="text-xs text-gray-500">
                Rappel : l'agent suspendu est privé de rémunération à
                l'exception des avantages sociaux (art. 55). S'il n'est pas
                révoqué à l'issue de la procédure, il est rétabli dans tous
                ses droits avec rappel de solde.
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