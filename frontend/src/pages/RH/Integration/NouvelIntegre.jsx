import React, { useState, useEffect } from "react";
import { FaUserPlus, FaPlus, FaTimes } from "react-icons/fa";

const inputBase =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600";

// Réf. art. 18, dernier alinéa : l'intégration des agents non encadrés
// dépend de la disponibilité de poste budgétaire et du besoin du
// département employeur. Contrairement aux autres modules, l'agent n'est
// pas encore un fonctionnaire (pas de ComboboxAgent) : on saisit son état
// civil directement, en tant qu'"agent non encadré".
const emptyForm = {
  nom: "",
  prenom: "",
  cin: "",
  dateNaissance: "",
  posteActuel: "",
  departementEmployeur: "",
  ancienneteAnnees: "",
  posteBudgetaireDisponible: false,
  referencePoste: "",
  justificationBesoin: "",
};

export default function NouvelIntegre() {
  const [candidats, setCandidats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchCandidats();
  }, []);

  async function fetchCandidats() {
    setLoading(true);
    try {
      const res = await fetch("/api/integration/candidats");
      setCandidats(await res.json());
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
    if (!form.nom || !form.prenom || !form.departementEmployeur) return;
    if (!form.posteBudgetaireDisponible) {
      alert(
        "L'intégration dépend de la disponibilité d'un poste budgétaire (art. 18)."
      );
      return;
    }
    try {
      const res = await fetch("/api/integration/candidats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const created = await res.json();
      setCandidats((prev) => [created, ...prev]);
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
            <FaUserPlus className="text-green-700" />
            Nouvel intégré
          </h1>
          <p className="text-sm text-gray-500">
            Loi n°2003-011, art. 18 — intégration des agents non encadrés
          </p>
        </div>
        <button
          onClick={openModal}
          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl shadow"
        >
          <FaPlus /> Nouvelle déclaration
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-green-50 text-green-800">
            <tr>
              <th className="text-left px-4 py-3">Agent non encadré</th>
              <th className="text-left px-4 py-3">Poste actuel</th>
              <th className="text-left px-4 py-3">Département</th>
              <th className="text-left px-4 py-3">Ancienneté</th>
              <th className="text-left px-4 py-3">Poste budgétaire</th>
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
            {!loading && candidats.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  Aucune déclaration enregistrée
                </td>
              </tr>
            )}
            {candidats.map((c) => (
              <tr key={c.id} className="border-t border-gray-100">
                <td className="px-4 py-3">
                  {c.nom} {c.prenom}
                </td>
                <td className="px-4 py-3">{c.posteActuel}</td>
                <td className="px-4 py-3">{c.departementEmployeur}</td>
                <td className="px-4 py-3">{c.ancienneteAnnees} ans</td>
                <td className="px-4 py-3">
                  {c.posteBudgetaireDisponible ? (
                    <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                      Disponible
                    </span>
                  ) : (
                    <span className="px-2 py-1 rounded-full text-xs bg-red-100 text-red-800">
                      Indisponible
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 rounded-full text-xs bg-amber-100 text-amber-800">
                    {c.statut || "Déclaré"}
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
                Nouvelle déclaration d'intégration
              </h2>
              <button onClick={requestClose} className="text-gray-400 hover:text-gray-600">
                <FaTimes />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom
                  </label>
                  <input
                    className={inputBase}
                    value={form.nom}
                    onChange={(e) => updateForm({ nom: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Prénom
                  </label>
                  <input
                    className={inputBase}
                    value={form.prenom}
                    onChange={(e) => updateForm({ prenom: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    CIN
                  </label>
                  <input
                    className={inputBase}
                    value={form.cin}
                    onChange={(e) => updateForm({ cin: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de naissance
                  </label>
                  <input
                    type="date"
                    className={inputBase}
                    value={form.dateNaissance}
                    onChange={(e) =>
                      updateForm({ dateNaissance: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Poste actuel (agent non encadré)
                </label>
                <input
                  className={inputBase}
                  value={form.posteActuel}
                  onChange={(e) => updateForm({ posteActuel: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Département employeur
                  </label>
                  <input
                    className={inputBase}
                    value={form.departementEmployeur}
                    onChange={(e) =>
                      updateForm({ departementEmployeur: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ancienneté (années)
                  </label>
                  <input
                    type="number"
                    className={inputBase}
                    value={form.ancienneteAnnees}
                    onChange={(e) =>
                      updateForm({ ancienneteAnnees: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 space-y-3">
                <label className="flex items-center gap-2 text-sm text-amber-900">
                  <input
                    type="checkbox"
                    checked={form.posteBudgetaireDisponible}
                    onChange={(e) =>
                      updateForm({
                        posteBudgetaireDisponible: e.target.checked,
                      })
                    }
                  />
                  Poste budgétaire disponible (condition légale, art. 18)
                </label>
                {form.posteBudgetaireDisponible && (
                  <input
                    className={inputBase}
                    placeholder="Référence du poste budgétaire"
                    value={form.referencePoste}
                    onChange={(e) =>
                      updateForm({ referencePoste: e.target.value })
                    }
                  />
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Justification du besoin du département employeur
                </label>
                <textarea
                  className={inputBase}
                  rows={3}
                  value={form.justificationBesoin}
                  onChange={(e) =>
                    updateForm({ justificationBesoin: e.target.value })
                  }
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